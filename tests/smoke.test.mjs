import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, mkdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { chromium } from '@playwright/test';

const remote=process.env.WAYMARK_TEST_PREVIEW;
if(remote && (!/^https:\/\/waymark\.[a-z0-9-]+\.workers\.dev$/.test(remote) || !process.env.WAYMARK_TEST_FIXTURE_PATH)) throw new Error('Live tests are only for the isolated preview with an explicit fixture path.');
const pass=remote? (await readFile(process.env.WAYMARK_TEST_FIXTURE_PATH,'utf8')).trim() : 'fixture-password-not-for-any-real-account';
const salt='00000000000000000000000000000000';
const verifier=`${salt}.${createHash('sha256').update(`${salt}:${pass}`).digest('hex')}`;
const command=join(process.cwd(),'node_modules','.bin','wrangler');
const env={...process.env,WRANGLER_SEND_METRICS:'false',CI:'true'};
let dir, proc, base, browser, logs='';
const fixture={title:'Fixture private link',url:'https://example.org/private-path',description:'Private description only',group:'Fixture-only group',tags:['SecretFixtureTag'],visibility:'private',pinned:true};
async function req(path, {method='GET',body,cookie,origin=base,headers:extra={}}={}){
  const headers={...extra};if(method!=='GET')headers.Origin=origin;if(body!==undefined)headers['Content-Type']='application/json';if(cookie)headers.Cookie=cookie;
  return fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
}
async function login() {
  const r=await req('/api/login',{method:'POST',body:{password:pass}});
  assert.equal(r.status,200,await r.clone().text());
  const header=r.headers.get('set-cookie');
  for(const term of ['__Host-waymark=','Max-Age=43200','HttpOnly','Secure','SameSite=Strict','Path=/']) assert.ok(header.includes(term));
  return header.split(';')[0];
}
async function unlisted(response){
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  const text=await response.text();
  const json=JSON.parse(text);
  assert.equal(json.authenticated,false);
  assert.ok(json.bookmarks.every(x=>x.visibility==='public'));
  for(const value of Object.values({...fixture,tags:fixture.tags[0]}).filter(x=>typeof x==='string'&&x!=='private'))assert.ok(!text.includes(value),`unexpected data: ${value}`);
  return json;
}
before(async()=>{
  if(remote){base=remote;browser=await chromium.launch();return;}
  dir=await mkdtemp(join(tmpdir(),'waymark-tests-'));
  const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const {port}=socket.address();await new Promise(r=>socket.close(r));
  base=`http://127.0.0.1:${port}`;
  const migration=spawnSync(command,['d1','migrations','apply','DB','--local','--persist-to',dir],{env,encoding:'utf8'});
  assert.equal(migration.status,0,migration.stdout+migration.stderr);
  proc=spawn(command,['dev','--local','--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--persist-to',dir,'--var',`ADMIN_VERIFIER:${verifier}`,'--var','PASSWORD_LOGIN_DISABLED:true'],{env,detached:true});
  for(const stream of [proc.stdout,proc.stderr])stream.on('data',chunk=>{logs=(logs+chunk).slice(-5000);});
  for(let i=0;i<120;i++){
    try{const r=await req('/api/bookmarks');if(r.ok){browser=await chromium.launch();return;}}catch(e){if(e.message!=='fetch failed')throw e;}
    await new Promise(r=>setTimeout(r,100));
  }
  throw new Error(logs);
});
after(async()=>{
  await browser?.close();
  if(proc?.pid)try{process.kill(-proc.pid,'SIGTERM');}catch{}
  if(dir)await rm(dir,{force:true,recursive:true});
});
test('public service ships only real public seed links, no credential or private fixture in static responses',async()=>{
  const json=await unlisted(await req('/api/bookmarks'));
  assert.equal(json.bookmarks.length,7);
  if(!remote){assert.equal(json.passwordEnabled,true);assert.equal(json.ssoAvailable,false);assert.equal(json.ssoLabel,'SSO 登录');}
  for(const path of ['/','/app.js','/style.css','/icon.svg','/orbit.svg']){
    const r=await req(path);assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);
    const text=await r.text();assert.ok(!text.includes(pass));assert.ok(!text.includes(verifier));assert.ok(!text.includes(fixture.title));
  }
});
test('only owner sees private titles, URLs, groups, tags and descriptions; CSRF and validation reject bad writes',async()=>{
  assert.equal((await req('/api/bookmarks',{method:'POST',body:fixture})).status,401);
  assert.equal((await req('/api/login',{method:'POST',body:{password:'wrong'}})).status,401);
  const cookie=await login();
  assert.equal((await req('/api/bookmarks',{method:'POST',body:fixture,cookie,origin:'https://example.com'})).status,403);
  assert.equal((await req('/api/bookmarks',{method:'POST',body:{...fixture,url:'javascript:alert(1)'},cookie})).status,422);
  assert.equal((await req('/api/bookmarks',{method:'POST',body:{...fixture,url:'https://name:pw@example.org'},cookie})).status,422);
  const created=await req('/api/bookmarks',{method:'POST',body:fixture,cookie});assert.equal(created.status,201,await created.clone().text());
  const {id}=await created.json();
  await unlisted(await req('/api/bookmarks'));
  await unlisted(await req('/api/bookmarks',{cookie:'__Host-waymark='+'a'.repeat(64)}));
  assert.equal((await req(`/api/bookmarks/${id}`,{method:'DELETE'})).status,401);
  const owner=await req('/api/bookmarks',{cookie}); assert.equal(owner.headers.get('cache-control'),'private, no-store');
  assert.deepEqual((await owner.json()).bookmarks.find(x=>x.id===id),{id,...fixture,note:'',alternates:[],size:'normal'});
  const update=await req(`/api/bookmarks/${id}`,{cookie,method:'PUT',body:{...fixture,title:'Edited API fixture',tags:['tag','TAG']}});assert.equal(update.status,200);
  const after=(await (await req('/api/bookmarks',{cookie})).json()).bookmarks.find(x=>x.id===id); assert.equal(after.title,'Edited API fixture');assert.deepEqual(after.tags,['tag']);
  assert.equal((await req(`/api/bookmarks/${id}`,{cookie,method:'DELETE'})).status,200);
  assert.equal((await req(`/api/bookmarks/${id}`,{cookie,method:'DELETE'})).status,404);
  const logout=await req('/api/logout',{method:'POST',cookie});assert.equal(logout.status,200);assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
  await unlisted(await req('/api/bookmarks',{cookie}));
});
async function chooseFilter(page,name){
  await page.locator('#palette-open').click();
  if(typeof name==='string'&&name.startsWith('# '))await page.locator('#palette-sections').getByRole('button',{name:'标签',exact:true}).click();
  await page.locator('#filter-options').getByRole('button',{name}).click({timeout:6000});
}
test('Chromium desktop: keyboard search, grouping, tags, owner login, private default, and persistent add/edit/delete',async()=>{
  const page=await browser.newPage({viewport:{width:1440,height:980},colorScheme:'light'});
  const issues=[];page.on('pageerror',e=>issues.push(e.message));page.on('console',m=>{if(m.type()==='error')issues.push(m.text());});
  await page.goto(base);await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
  assert.equal(await page.getByRole('link',{name:'WayMark 项目仓库',exact:true}).getAttribute('href'),'https://github.com/donma033x/WayMark');
  await page.keyboard.press('/');assert.ok(await page.locator('#filter-query').evaluate(el=>el===document.activeElement));
  await page.locator('#filter-query').fill('mdn 前端');assert.equal(await page.locator('.palette-book').count(),1);
  await page.keyboard.press('Escape');
  await chooseFilter(page,/开发/);assert.equal(await page.locator('.card').count(),3);
  await chooseFilter(page,'# 文档');assert.equal(await page.locator('.card').count(),2);
  await chooseFilter(page,/全部书签/);
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-desktop.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'登录',exact:true}).click();
  await page.getByLabel('管理密码').fill(pass);
  await page.getByRole('dialog').getByRole('button',{name:'登录',exact:true}).click();
  await page.getByRole('button',{name:/添加书签/}).click();
  const form=page.getByRole('dialog');
  assert.equal(await form.getByRole('combobox',{name:/可见范围/}).inputValue(),'private');
  await form.getByRole('textbox',{name:'名称',exact:true}).fill('验收用 · 内部手册');
  await form.getByRole('textbox',{name:'网址',exact:true}).fill('https://example.org/team-handbook');
  await form.getByLabel('简介').fill('仅供本地验收使用，不是正式书签。');
  await form.getByLabel('分组').fill('个人资料');
  await form.getByLabel('标签').fill('验收，机密验收标签');
  await form.getByLabel('置顶').check();
  await form.getByRole('button',{name:'保存书签'}).click();
  await page.getByRole('link',{name:'验收用 · 内部手册',exact:true}).waitFor();
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-private-preview.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'编辑 验收用 · 内部手册'}).click();
  await form.getByRole('textbox',{name:'名称',exact:true}).fill('验收用 · 修改后手册');
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-editor.png'),animations:'disabled'});
  await form.getByRole('button',{name:'保存书签'}).click();
  await page.getByRole('link',{name:'验收用 · 修改后手册',exact:true}).waitFor();
  const guest=await browser.newPage();await guest.goto(base);try{await guest.getByRole('link',{name:'GitHub',exact:true}).waitFor({timeout:10000});}catch(e){throw new Error(`Guest failed to render: ${await guest.locator('body').innerText()}`,{cause:e});}
  for(const target of ['验收用','个人资料','机密验收标签']) assert.ok(!(await guest.locator('body').innerText()).includes(target));
  await guest.close();
  await page.reload();await page.getByRole('link',{name:'验收用 · 修改后手册',exact:true}).waitFor();
  await page.getByRole('button',{name:'退出登录',exact:true}).click();await page.getByRole('button',{name:'登录',exact:true}).waitFor();
  assert.equal(await page.getByText('验收用 · 修改后手册').count(),0);
  await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByLabel('管理密码').fill(pass);await page.getByRole('dialog').getByRole('button',{name:'登录',exact:true}).click();
  await page.getByRole('button',{name:'编辑 验收用 · 修改后手册'}).click();page.once('dialog',d=>d.accept());await form.getByRole('button',{name:'删除'}).click();
  await page.getByText('已删除书签。').waitFor();assert.equal(await page.getByText('验收用 · 修改后手册').count(),0);
  assert.deepEqual(issues,[]);await page.close();
});
test('Chromium mobile: no horizontal overflow, readable cards, filter and dark mode',async()=>{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'light'});
  await page.goto(base);await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
  assert.equal(await page.locator('.card').count(),7);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-mobile.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:/工具/}).click();assert.equal(await page.locator('.card').count(),2);
  await page.getByRole('button',{name:'外观设置'}).click();
  await page.getByRole('dialog').getByText('深色',{exact:true}).click();
  await page.getByRole('dialog').getByRole('button',{name:'关闭'}).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.reload();await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-mobile-dark.png'),fullPage:true,animations:'disabled'});
  await page.close();
  const narrow=await browser.newPage({viewport:{width:320,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'light'});
  await narrow.goto(base);await narrow.getByRole('link',{name:'GitHub',exact:true}).waitFor();
  assert.ok(await narrow.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  if(process.env.WAYMARK_SHOTS)await narrow.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-mobile-320.png'),fullPage:true,animations:'disabled'});
  await narrow.close();
});
test('Cloudflare login throttling activates after repeated failures and does not affect public reads',{skip:!!remote},async()=>{
  for(let i=0;i<15;i++){
    const r=await req('/api/login',{method:'POST',body:{password:'wrong'},headers:{'CF-Connecting-IP':'192.0.2.14'}});
    if(r.status===429){assert.match(r.headers.get('retry-after'),/60/);return void await unlisted(await req('/api/bookmarks'));}
    assert.equal(r.status,401);
  }
  assert.fail('No rate limiting');
});
if(process.env.WAYMARK_SHOTS)await mkdir(process.env.WAYMARK_SHOTS,{recursive:true});

test('Waymark backup API defaults to public-only, owner backup includes protected fields, and imports preview/validate/dedupe atomically',async()=>{
  const cookie=await login();
  const ownerSecret='QA-only private note distinct';const altURL='http://nas.qatest.invalid/hidden';
  const publicRich={...fixture,title:'QA public card with owner fields',url:'https://example.org/qa-rich-export',visibility:'public',size:'featured',note:ownerSecret,alternates:[{mode:'home',label:'Home QA secret name',url:altURL}]};
  const denied=await req('/api/export');assert.equal(denied.status,401);
  const created=await req('/api/bookmarks',{cookie,method:'POST',body:publicRich});assert.equal(created.status,201,await created.clone().text());const {id}=await created.json();
  const withOwner=await req('/api/bookmarks',{cookie});const found=(await withOwner.json()).bookmarks.find(x=>x.id===id);assert.equal(found.note,ownerSecret);assert.equal(found.alternates[0].url,altURL);assert.equal(found.size,'featured');
  const guest=await req('/api/bookmarks');const guestData=await guest.json();const guestRow=guestData.bookmarks.find(x=>x.id===id);
  assert.ok(guestRow);for(const key of ['note','alternates','display_order'])assert.ok(!Object.hasOwn(guestRow,key));
  const exp=await req('/api/export',{cookie});assert.equal(exp.status,200);assert.match(exp.headers.get('content-disposition'),/waymark-public.json/);
  const publicText=await exp.text();assert.ok(publicText.includes(publicRich.title));for(const marker of [ownerSecret,altURL,'Home QA secret name','"note"','"alternates"'])assert.ok(!publicText.includes(marker));
  const full=await req('/api/export?scope=owner',{cookie});const exportData=await full.json();assert.equal(exportData.scope,'owner');assert.equal(exportData.version,1);assert.equal(exportData.bookmarks.find(x=>x.url===publicRich.url).note,ownerSecret);
  assert.equal((await req('/api/import/preview',{method:'POST',body:{}})).status,401);
  const imported={...publicRich,title:'QA imported once',url:'https://example.org/qa-imported-once',group:'QA import new group',tags:['qa-only-import']};
  const second={...imported,title:'QA imported twice',url:'https://example.org/qa-imported-twice'};
  const wrap=bookmarks=>({data:{format:'waymark-bookmarks',version:1,bookmarks},preservePublic:false});
  const wrong=wrap([imported,{...imported,url:'javascript:alert(1)'}]);
  const invalid=await (await req('/api/import/preview',{cookie,method:'POST',body:wrong})).json();assert.equal(invalid.invalid.length,1);assert.equal(invalid.accepted,1);
  assert.equal((await req('/api/import/commit',{cookie,method:'POST',body:{...wrong,stamp:invalid.stamp}})).status,422);
  const body=wrap([imported,second,imported,publicRich]); const preview=await (await req('/api/import/preview',{cookie,method:'POST',body})).json();
  assert.equal(preview.accepted,2);assert.deepEqual(preview.duplicates,[3,4]);assert.ok(preview.items.every(x=>x.visibility==='private'));
  assert.equal((await req('/api/import/commit',{cookie,method:'POST',body:{...body,stamp:'wrong'}})).status,409);
  const apply=await req('/api/import/commit',{cookie,method:'POST',body:{...body,stamp:preview.stamp}});assert.equal(apply.status,200,await apply.clone().text());assert.equal((await apply.json()).added,2);
  assert.equal((await req('/api/import/commit',{cookie,method:'POST',body:{...body,stamp:preview.stamp}})).status,409);
  const after=(await (await req('/api/bookmarks',{cookie})).json()).bookmarks.filter(x=>x.group==='QA import new group');
  assert.equal(after.length,2);assert.ok(after.every(x=>x.visibility==='private'));
  const anonExport=await (await req('/api/export',{cookie})).text();assert.ok(!anonExport.includes('QA import new group'));
  for(const target of [id,...after.map(x=>x.id)])assert.equal((await req(`/api/bookmarks/${target}`,{method:'DELETE',cookie})).status,200);
  await req('/api/logout',{method:'POST',cookie});
});

test('Browser covers keyboard ranking/open, mixed card sizes, private note + address choice, desktop drag, phone moves and JSON preview',async()=>{
  const page=await browser.newPage({viewport:{width:1366,height:980},colorScheme:'light',acceptDownloads:true});
  await page.route('https://github.com/',r=>r.fulfill({status:200,body:'Search open interception'}));
  await page.goto(base);await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
  await page.keyboard.press('/');await page.locator('#filter-query').fill('GitHub');
  assert.equal(await page.locator('.palette-book strong').textContent(),'GitHub');
  await page.keyboard.press('ArrowDown');assert.ok(await page.locator('.palette-book').evaluate(n=>n===document.activeElement));
  const popupPromise=page.waitForEvent('popup');await page.keyboard.press('Enter');const popup=await popupPromise;await popup.close();
  assert.equal(await page.locator('#filter-dialog').isHidden(),true);
  await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByLabel('管理密码').fill(pass);await page.getByRole('dialog').getByRole('button',{name:'登录',exact:true}).click();
  const cookie=await login();
  const data={...fixture,visibility:'public',title:'QA New Editor Card',url:'https://example.org/qa-editor',group:'QA private test group',note:'QA only note on public card',size:'featured',alternates:[{mode:'vpn',label:'QA VPN',url:'http://vault.qa.invalid/vpn'}],pinned:false};
  const altCompact={...data,visibility:'private',title:'QA Compact',url:'https://example.org/qa-compact',size:'compact',alternates:[],note:''};
  const c=await req('/api/bookmarks',{cookie,method:'POST',body:data}), other=await req('/api/bookmarks',{cookie,method:'POST',body:altCompact});
  assert.equal(c.status,201,await c.clone().text());assert.equal(other.status,201,await other.clone().text());const one=(await c.json()).id,two=(await other.json()).id;
  await page.reload();await page.getByText('QA only note on public card').waitFor();
  assert.equal(await page.locator(`[data-id="${one}"]`).getAttribute('data-size'),'featured');assert.equal(await page.locator(`[data-id="${two}"]`).getAttribute('data-size'),'compact');
  await page.getByRole('button',{name:'选择 QA New Editor Card 的地址'}).click();
  assert.equal(await page.getByRole('link',{name:/QA VPN/}).getAttribute('href'),data.alternates[0].url);
  await page.getByRole('dialog').getByRole('button',{name:'关闭'}).click();
  await page.getByRole('button',{name:'管理',exact:true}).click();await page.locator('#address-choice').selectOption('vpn');
  await page.getByRole('dialog').getByRole('button',{name:'关闭'}).click();
  assert.equal(await page.getByRole('link',{name:data.title,exact:true}).getAttribute('href'),data.alternates[0].url);
  await page.reload();await page.getByText('QA only note on public card').waitFor();assert.equal(await page.getByRole('link',{name:data.title,exact:true}).getAttribute('href'),data.url);
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-v2-cards.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'管理',exact:true}).click();await page.getByRole('button',{name:'开始排序'}).click();
  const before=await page.getByRole('heading',{name:'阅读',exact:true}).count();assert.equal(before,1);
  await page.locator(`[data-id="${one}"]`).dragTo(page.getByRole('heading',{name:'阅读',exact:true}));await page.getByText('顺序已保存。').waitFor();
  let list=(await (await req('/api/bookmarks',{cookie})).json()).bookmarks;assert.equal(list.find(x=>x.id===one).group,'阅读');assert.equal(list.find(x=>x.id===one).visibility,'public');
  await page.setViewportSize({width:320,height:740});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(x=>({element:x.tagName,class:x.className,right:Math.round(x.getBoundingClientRect().right)})))));
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'移动 QA Compact',exact:true}).click();const dialog=page.getByRole('dialog');await dialog.getByLabel('移到分组').fill('阅读');
  await dialog.getByRole('button',{name:'移动到分组'}).click();await page.getByText('书签已移动。').waitFor();
  list=(await (await req('/api/bookmarks',{cookie})).json()).bookmarks;assert.equal(list.find(x=>x.id===two).group,'阅读');assert.equal(list.find(x=>x.id===two).visibility,'private');
  await page.getByRole('button',{name:'移动 QA Compact',exact:true}).click();await dialog.getByRole('button',{name:'上移',exact:true}).click();await page.getByText('顺序已保存。').waitFor();
  list=(await (await req('/api/bookmarks',{cookie})).json()).bookmarks;assert.ok(list.findIndex(x=>x.id===two)<list.findIndex(x=>x.id===one));
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-v2-mobile-sort.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'结束排序'}).click();await page.getByRole('button',{name:'管理',exact:true}).click();
  const downloads=page.waitForEvent('download');await dialog.getByRole('button',{name:'导出公开书签'}).click();assert.equal((await downloads).suggestedFilename(),'waymark-public.json');
  const uploaded={format:'waymark-bookmarks',version:1,bookmarks:[{...data,title:'导入预览测试',url:'https://example.org/qa-ui-import'}]};
  await page.locator('#import-file').setInputFiles({name:'preview.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(uploaded))});
  await dialog.getByRole('button',{name:'预览导入'}).click();await dialog.getByText('导入预览测试').waitFor();
  assert.match(await page.locator('#import-summary').innerText(),/私密/);
  if(process.env.WAYMARK_SHOTS){await page.setViewportSize({width:1366,height:980});await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-v2-import.png'),animations:'disabled'});}
  await dialog.getByRole('button',{name:'确认导入'}).click();await page.getByText('已导入 1 条书签。').waitFor();
  const imported=(await (await req('/api/bookmarks',{cookie})).json()).bookmarks.find(x=>x.title==='导入预览测试');assert.ok(imported);assert.equal(imported.visibility,'private');
  const guest=await browser.newPage();await guest.goto(base);await guest.getByRole('link',{name:data.title,exact:true}).waitFor();assert.equal(await guest.getByText('QA only note on public card').count(),0);assert.equal(await guest.getByText('QA Compact').count(),0);assert.equal(await guest.getByRole('link',{name:data.title,exact:true}).getAttribute('href'),data.url);await guest.close();
  for(const id of [one,two,imported.id])assert.equal((await req(`/api/bookmarks/${id}`,{cookie,method:'DELETE'})).status,200);
  await req('/api/logout',{method:'POST',cookie});await page.close();
});

test('Theme packs: original default, Dawn switch, separate saved color mode, and both layouts fit 1280/390/320',async()=>{
  const issues=[];
  for(const width of [1280,390,320]){
    const page=await browser.newPage({viewport:{width,height:width>=720?920:844},colorScheme:'light',isMobile:width<720,hasTouch:width<720,deviceScaleFactor:1});
    page.on('pageerror',e=>issues.push(e.message));
    await page.goto(base);await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
    const html=page.locator('html');
    assert.equal(await html.getAttribute('data-theme-pack'),'forest');
    assert.equal(await html.getAttribute('data-theme'),'auto');
    assert.equal(await page.locator('body').evaluate(b=>getComputedStyle(b).backgroundColor),'rgb(245, 246, 240)');
    assert.equal(await page.getByRole('link',{name:'WayMark 项目仓库',exact:true}).getAttribute('href'),'https://github.com/donma033x/WayMark');
    await page.locator('.footer-profile img').evaluate(img=>img.decode());
    assert.equal((await page.locator('footer').innerText()).includes('Don'),false);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,`waymark-theme-forest-${width}.png`),fullPage:true,animations:'disabled'});
    await page.getByRole('button',{name:'外观设置'}).click();const dialog=page.getByRole('dialog');
    if(width===1280){await dialog.getByRole('radio',{name:/松林/}).focus();await page.keyboard.press('ArrowRight');}else await dialog.getByText('曙光',{exact:true}).click();
    assert.equal(await html.getAttribute('data-theme-pack'),'dawn');
    await page.waitForFunction(()=>getComputedStyle(document.body).backgroundColor==='rgb(246, 246, 245)');
    assert.equal(await page.locator('.hero img:visible').count(),1);
    assert.equal(await page.locator('.hero h1').innerText(),'路标 · WAYMARK\n在旷野中·安静守望');
    if(process.env.WAYMARK_SHOTS&&width===390)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-theme-switcher-390.png'),animations:'disabled'});
    await dialog.getByRole('button',{name:'关闭'}).click();await page.reload();await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
    assert.equal(await html.getAttribute('data-theme-pack'),'dawn');assert.equal(await page.locator('.hero-mark img:visible').getAttribute('src'),'/hero-mark-light.png');
    await page.locator('.hero-mark img:visible').evaluate(img=>img.decode());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    assert.equal(await page.locator('.card').count(),7);
    assert.equal(await page.getByRole('link',{name:'WayMark 项目仓库',exact:true}).getAttribute('href'),'https://github.com/donma033x/WayMark');
    await page.locator('.footer-profile img').evaluate(img=>img.decode());
    assert.equal((await page.locator('footer').innerText()).includes('Don'),false);
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,`waymark-theme-dawn-${width}.png`),fullPage:true,animations:'disabled'});
    if(width===390){
      await page.getByRole('button',{name:'外观设置'}).click();await dialog.getByText('深色',{exact:true}).click();await dialog.getByRole('button',{name:'关闭'}).click();
      await page.reload();await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
      assert.equal(await html.getAttribute('data-theme'),'dark');assert.equal(await html.getAttribute('data-theme-pack'),'dawn');
      assert.equal(await page.locator('body').evaluate(b=>getComputedStyle(b).backgroundColor),'rgb(21, 21, 20)');
      if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-theme-dawn-dark-390.png'),fullPage:true,animations:'disabled'});
      await page.getByRole('button',{name:'外观设置'}).click();await dialog.getByText('松林',{exact:true}).click();await dialog.getByRole('button',{name:'关闭'}).click();
      assert.equal(await html.getAttribute('data-theme-pack'),'forest');assert.equal(await html.getAttribute('data-theme'),'dark');
    }
    await page.close();
  }
  assert.deepEqual(issues,[]);
});

async function useCatalogFallback(page){
  await page.route(base+'/',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace(/<div id="results" class="results" aria-busy="false">[\s\S]*?<\/script><\/div>/,'<div id="results" class="results" aria-busy="true"></div>');
    await route.fulfill({response,body});
  },{times:1});
}

test('Motion: loading skeleton, press and focus feedback in both themes, and OS/site reduced-motion',async()=>{
  for(const [width,pack] of [[1100,'forest'],[1100,'dawn'],[390,'forest'],[390,'dawn']]){
    const page=await browser.newPage({viewport:{width,height:760},colorScheme:'light',reducedMotion:'no-preference',isMobile:width<700,hasTouch:width<700});
    let unblock;const barrier=new Promise(r=>{unblock=r;});
    await useCatalogFallback(page);
    await page.route('**/api/bookmarks',async r=>{await barrier;await r.continue();},{times:1});
    if(pack==='dawn')await page.addInitScript(()=>localStorage.setItem('waymark-theme-pack','dawn'));
    await page.goto(base,{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#results').getAttribute('aria-busy'),'true');
    const loader=page.locator('.skeleton-card').first();await loader.waitFor();
    assert.match(await loader.evaluate(x=>getComputedStyle(x,'::after').animationName),/waymark-skeleton-sweep/);
    if(process.env.WAYMARK_SHOTS&&width===390&&pack==='dawn'){
      await page.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector('.skeletons')).opacity)>0.9);
      await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-motion-live-skeleton.png')});
    }
    unblock();await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();assert.equal(await page.locator('#results').getAttribute('aria-busy'),'false');assert.equal(await page.locator('.skeleton-card').count(),0);
    await page.locator('#palette-open').click();await page.locator('#filter-query').focus();
    assert.equal(await page.locator('#filter-query').evaluate(el=>el===document.activeElement),true);
    if(process.env.WAYMARK_SHOTS&&width===390&&pack==='dawn')await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-motion-live-focus.png')});
    await page.keyboard.press('Escape');
    if(width===1100){
      const card=page.locator('.card').first();await card.hover();
      await page.waitForFunction(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.card')).transform).m42<-3);
    }
    await page.locator('#palette-open').click();
    await page.waitForFunction(()=>document.querySelector('#palette-open').getAnimations().some(a=>a.effect.getKeyframes().some(k=>k.scale==='1.035')));
    await page.locator('#palette-sections').getByRole('button',{name:'标签',exact:true}).click();
    await page.locator('#filter-options').getByRole('button',{name:'# 文档',exact:true}).click({timeout:6000});
    assert.match(await page.locator('#catalog-path').textContent(),/# 文档/);
    const outer=page.locator('html');await page.getByRole('button',{name:'外观设置'}).click();const dialog=page.getByRole('dialog');
    await dialog.getByText('深色',{exact:true}).click();assert.match(await outer.getAttribute('class'),/motion-theme/);
    await dialog.getByLabel('减少动画').check();assert.equal(await outer.getAttribute('data-motion'),'reduce');
    await dialog.getByRole('button',{name:'关闭'}).click();await page.reload();await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
    assert.equal(await outer.getAttribute('data-motion'),'reduce');await chooseFilter(page,'# 文档');
    assert.equal(await page.locator('#palette-open').evaluate(el=>el.getAnimations().length),0);
    assert.equal(await page.locator('.card').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
    await page.close();
  }
  const reduced=await browser.newPage({viewport:{width:390,height:760},reducedMotion:'reduce',colorScheme:'light'});
  await useCatalogFallback(reduced);
  let unblockReduced;const stop=new Promise(r=>{unblockReduced=r;});await reduced.route('**/api/bookmarks',async r=>{await stop;await r.continue();},{times:1});await reduced.goto(base,{waitUntil:'domcontentloaded'});
  await reduced.locator('.skeleton-card').first().waitFor();assert.equal(await reduced.locator('.skeleton-card').first().evaluate(el=>getComputedStyle(el,'::after').animationName),'none');unblockReduced();
  await reduced.getByRole('link',{name:'GitHub',exact:true}).waitFor();await chooseFilter(reduced,'# 文档');
  assert.equal(await reduced.locator('#palette-open').evaluate(el=>el.getAnimations().length),0);
  await reduced.getByRole('button',{name:'外观设置'}).click();await reduced.getByRole('dialog').getByText('曙光',{exact:true}).click();assert.ok(!(await reduced.locator('html').getAttribute('class')||'').includes('motion-theme'));await reduced.close();
});

test('Optional proof video: render the actual interactions on the running Worker', {skip:!process.env.WAYMARK_MOTION_VIDEO}, async()=>{
  const path=process.env.WAYMARK_MOTION_VIDEO;await mkdir(path,{recursive:true});
  const ctx=await browser.newContext({viewport:{width:960,height:690},colorScheme:'light',reducedMotion:'no-preference',recordVideo:{dir:path,size:{width:960,height:690}}});
  const page=await ctx.newPage();
  await useCatalogFallback(page);
  await page.route('**/api/bookmarks',async r=>{await new Promise(resolve=>setTimeout(resolve,850));await r.continue();},{times:1});
  await page.goto(base,{waitUntil:'domcontentloaded'});await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();await page.waitForTimeout(300);
  await page.locator('#palette-open').click();await page.locator('#filter-query').focus();await page.waitForTimeout(500);await page.keyboard.press('Escape');
  await page.locator('.card').first().hover();await page.waitForTimeout(620);
  await chooseFilter(page,'# 文档');await page.waitForTimeout(520);
  await page.getByRole('button',{name:'外观设置'}).click();await page.waitForTimeout(320);
  await page.getByRole('dialog').getByText('曙光',{exact:true}).click();await page.waitForTimeout(650);
  await page.getByRole('dialog').getByText('深色',{exact:true}).click();await page.waitForTimeout(670);
  await page.getByRole('dialog').getByRole('button',{name:'关闭'}).click();await page.waitForTimeout(400);
  await page.locator('.card').last().hover();await page.waitForTimeout(670);
  const video=page.video();await ctx.close();await video.saveAs(join(path,'waymark-motion-proof.webm'));
});

async function browserSessionCookie(page){
  const session=(await page.context().cookies()).find(x=>x.name==='__Host-waymark');
  assert.ok(session);return `${session.name}=${session.value}`;
}

test('mobile: add-to-home-screen guidance, manifest and safe Chrome/Edge HTML import',async t=>{
  if(remote)return t.skip('Only local feature fixture');
  const css=await req('/manifest.webmanifest');assert.equal(css.status,200);assert.match(css.headers.get('content-type'),/manifest|json/);
  const manifest=await css.json();assert.equal(manifest.start_url,'/');assert.equal(manifest.display,'standalone');
  for(const icon of manifest.icons){const r=await req(icon.src);assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/image\/png/);assert.deepEqual(Array.from(new Uint8Array(await r.arrayBuffer()).slice(0,4)),[137,80,78,71]);}
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await page.goto(base);await page.getByRole('button',{name:'添加到主屏幕'}).click();await page.getByText(/iPhone 或 iPad/).waitFor();
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'pwa-mobile.png')});
  await page.locator('#install-dialog .close').click();
  await page.locator('#login-toggle').click();await page.locator('#login-form [name=password]').fill(pass);await page.locator('#password-submit').click();
  await page.getByRole('button',{name:'管理',exact:true}).click();
  const network=page.locator('#address-choice');assert.equal(await network.inputValue(),'auto');
  await page.locator('#browser-group').fill('浏览器导入测试');
  let requested=false;page.on('request',r=>{if(r.url().includes('never-loaded'))requested=true;});
  const source=`<!DOCTYPE NETSCAPE-Bookmark-file-1><DL><DT><H3>Folder</H3><DL><DT><A HREF="https://example.org/browser-import?a=1&amp;b=2">Imported &amp; safe<img src="https://never-loaded.example/"></A><DT><A HREF="https://example.org/browser-import?a=1&amp;b=2">Duplicate</A><DT><A HREF="javascript:void(0)">Ignore</A></DL></DL>`;
  await page.locator('#browser-file').setInputFiles({name:'bookmarks.html',mimeType:'text/html',buffer:Buffer.from(source)});
  await page.locator('#browser-preview').click();await page.getByText(/可导入 1 条 · 跳过重复 1 条 · 跳过非网页链接 1 条/).waitFor();
  assert.equal(requested,false);
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'browser-import-mobile.png')});
  await page.locator('#browser-commit').click();await page.getByText('已导入 1 条书签。').waitFor();
  const cookie=await browserSessionCookie(page);
  const owner=(await (await req('/api/bookmarks',{cookie})).json()).bookmarks;
  const item=owner.find(x=>x.title==='Imported & safe');assert.equal(item.group,'浏览器导入测试');assert.equal(item.visibility,'private');
  assert.ok(!(await (await req('/api/bookmarks')).text()).includes('browser-import'));
  await req(`/api/bookmarks/${item.id}`,{cookie,method:'DELETE'});await page.close();
});

test('read-later is independent and private, survives reload, and deletes in one tap on mobile',async t=>{
  if(remote)return t.skip('Only local feature fixture');
  assert.equal((await req('/api/read-later')).status,401);
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await page.goto(base);await page.locator('#login-toggle').click();await page.locator('#login-form [name=password]').fill(pass);await page.locator('#password-submit').click();
  await page.locator('#inbox-tab').click();
  await page.getByRole('textbox',{name:'稍后读网址'}).fill('https://qa-inbox.example/test');await page.getByRole('button',{name:'加入稍后读'}).click();
  await page.getByRole('link',{name:'qa-inbox.example'}).waitFor();
  assert.ok(await page.locator('#catalog').isHidden());
  if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'read-later-mobile.png')});
  const cookie=await browserSessionCookie(page);
  assert.equal((await req('/api/read-later',{method:'POST',cookie,origin:'https://foreign.invalid',body:{url:'https://qa-inbox.example/test'}})).status,403);
  assert.equal((await req('/api/read-later',{method:'POST',cookie,body:{url:'javascript:void(0)'}})).status,422);
  assert.equal((await (await req('/api/read-later',{method:'POST',cookie,body:{url:'https://qa-inbox.example/test'}})).json()).already,true);
  assert.ok(!(await (await req('/api/export?scope=owner',{cookie})).text()).includes('qa-inbox.example'));
  await page.reload();await page.locator('#inbox-tab').click();await page.getByRole('button',{name:'移除 qa-inbox.example'}).click();await page.getByText('暂时没有稍后读链接。').waitFor();
  assert.deepEqual((await (await req('/api/read-later',{cookie})).json()).items,[]);
  await page.close();
});

test('browser import accepts localized Firefox, Safari and GBK IE exports and rejects non-HTML backups',async t=>{
  if(remote)return t.skip('Only local feature fixture');
  const page=await browser.newPage({viewport:{width:1360,height:900}});
  await page.goto(base);await page.locator('#login-toggle').click();await page.locator('#login-form [name=password]').fill(pass);await page.locator('#password-submit').click();
  await page.getByRole('button',{name:'管理',exact:true}).click();await page.locator('#browser-group').fill('跨浏览器导入测试');
  for(const [file,counts,title] of [['firefox-bookmarks.html','可导入 3 条 · 跳过重复 0 条 · 跳过非网页链接 3 条','菜单里的网页'],['safari-bookmarks.html','可导入 1 条 · 跳过重复 0 条 · 跳过非网页链接 1 条','收藏 & 阅读'],['ie-bookmarks-gbk.html','可导入 1 条 · 跳过重复 0 条 · 跳过非网页链接 1 条','旧版收藏']]){
    await page.locator('#browser-file').setInputFiles(join('tests','fixtures',file));await page.locator('#browser-preview').click();
    await page.locator('#browser-summary').getByText(new RegExp(counts)).waitFor();await page.locator('#browser-summary').getByText(title,{exact:false}).waitFor();
  }
  await page.locator('#browser-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from('{"children":[]}')});
  await page.locator('#browser-preview').click();await page.getByText(/未找到书签/).waitFor();assert.ok(await page.locator('#browser-commit').isHidden());await page.close();
});
