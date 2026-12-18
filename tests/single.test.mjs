import { after,before,test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn,spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp,rm,readFile,writeFile } from 'node:fs/promises';
import { join,relative } from 'node:path';
import { createHash } from 'node:crypto';
import { chromium } from '@playwright/test';
const external=process.env.WAYMARK_SINGLE_PREVIEW;
if(external&&!/^https:\/\/waymark\.[a-z0-9-]+\.workers\.dev$/.test(external))throw new Error('Use a dedicated temporary Worker preview');
const fixture=external?(await readFile(process.env.WAYMARK_SINGLE_FIXTURE_FILE,'utf8')).trim():'fixture-only-dashboard-testing-password';
const salt='1234567890abcdef1234567890abcdef';
const verifier=salt+'.'+createHash('sha256').update(`${salt}:${fixture}`).digest('hex');
let base, temp, proc, browser;
const executable=join(process.cwd(),'node_modules','.bin','wrangler');
const env={...process.env,WRANGLER_SEND_METRICS:'false',CI:'true'};
before(async()=>{
  if(external){base=external;browser=await chromium.launch();return;}
  temp=await mkdtemp(join(process.cwd(),'.waymark-single-test-'));
  const config={name:'waymark',main:relative(temp,join(process.cwd(),'dist/waymark-single-file.js')),compatibility_date:'2026-12-18',d1_databases:[{binding:'DB',database_name:'waymark',database_id:'11111111-1111-1111-1111-111111111111',migrations_dir:relative(temp,join(process.cwd(),'migrations'))}]};
  const path=join(temp,'wrangler.json');await writeFile(path,JSON.stringify(config));
  const apply=spawnSync(executable,['d1','execute','DB','--local','--persist-to',temp,'--config',path,'--file',join(process.cwd(),'dist/waymark-d1.sql')],{env,encoding:'utf8'});
  assert.equal(apply.status,0,apply.stderr+apply.stdout);
  const versions=spawnSync(executable,['d1','migrations','list','DB','--local','--persist-to',temp,'--config',path],{env,encoding:'utf8'});
  assert.equal(versions.status,0);assert.match(versions.stdout,/No migrations to apply/);
  const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));base=`http://127.0.0.1:${port}`;
  let logs='';proc=spawn(executable,['dev','--local','--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--persist-to',temp,'--config',path,'--var',`ADMIN_VERIFIER:${verifier}`,'--var','PASSWORD_URL_LOGIN_ENABLED:true'],{env,detached:true});
  for(const stream of [proc.stdout,proc.stderr])stream.on('data',chunk=>{logs=(logs+chunk).slice(-4096);});
  for(let i=0;i<120;i++){try{if((await fetch(base+'/api/bookmarks')).ok){browser=await chromium.launch();return;}}catch{}await new Promise(r=>setTimeout(r,100));}
  throw new Error(logs);
});
after(async()=>{await browser?.close();if(proc)try{process.kill(-proc.pid,'SIGTERM');}catch{};if(temp)await rm(temp,{recursive:true,force:true});});
function post(path,body,headers={}){return fetch(base+path,{method:'POST',headers:{origin:base,'content-type':'application/json',...headers},body:JSON.stringify(body)});}
test('Standalone Worker uses only D1: embedded UI, assets, two themes, guest privacy and admin create/delete',async()=>{
  const api=await fetch(base+'/api/bookmarks');assert.equal(api.status,200);const guest=await api.json();assert.equal(guest.passwordEnabled,true);assert.equal(guest.bookmarks.length,7);assert.ok(guest.bookmarks.every(x=>x.visibility==='public'&&!Object.hasOwn(x,'note')));
  const share=await (await fetch(base+'/?ref=synthetic')).text();
  assert.ok(share.includes(`property="og:url" content="${base}/"`));
  assert.ok(share.includes(`property="og:image" content="${base}/social-card.png"`));
  assert.ok(share.includes(`name="twitter:image" content="${base}/social-card.png"`));
  const cover=await fetch(base+'/social-card.png');assert.equal(cover.headers.get('content-type'),'image/png');
  const coverBytes=Buffer.from(await cover.arrayBuffer());assert.equal(coverBytes.readUInt32BE(16),1200);assert.equal(coverBytes.readUInt32BE(20),630);
  const script=await fetch(base+'/themes/registry.js');assert.match(script.headers.get('content-type'),/javascript/);const etag=script.headers.get('etag');assert.equal((await fetch(base+'/themes/registry.js',{headers:{'If-None-Match':etag}})).status,304);
  assert.equal((await post('/api/bookmarks',{})).status,401);
  const page=await browser.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true,colorScheme:'light'});await page.goto(base);await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme-pack'),'forest');await page.getByRole('button',{name:'外观设置'}).click();await page.getByRole('dialog').getByText('曙光',{exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'关闭'}).click();assert.equal(await page.locator('html').getAttribute('data-theme-pack'),'dawn');await page.locator('.hero-mark img:visible').evaluate(img=>img.decode());
  await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByLabel('管理密码').fill(fixture);await page.getByRole('dialog').getByRole('button',{name:'登录',exact:true}).click();await page.getByRole('button',{name:/添加书签/}).waitFor();
  const response=await post('/api/login',{password:fixture});assert.equal(response.status,200);const cookie=response.headers.get('set-cookie').split(';')[0];
  const added=await post('/api/bookmarks',{title:'Synthetic single-file check',url:'https://example.invalid/check',group:'Synthetic group',tags:['Synthetic private tag'],visibility:'private',pinned:false},{cookie});assert.equal(added.status,201,await added.clone().text());const {id}=await added.json();
  const own=await(await fetch(base+'/api/bookmarks',{headers:{cookie}})).json();assert.ok(own.bookmarks.some(x=>x.id===id));
  const anon=await(await fetch(base+'/api/bookmarks')).text();assert.ok(!anon.includes('Synthetic single-file check')&&!anon.includes('Synthetic group')&&!anon.includes('Synthetic private tag'));
  const removed=await fetch(base+'/api/bookmarks/'+id,{method:'DELETE',headers:{origin:base,cookie}});assert.equal(removed.status,200);
  assert.equal((await post('/api/logout',{}, {cookie})).status,200);await page.getByRole('button',{name:'退出登录',exact:true}).click();await page.getByRole('button',{name:'登录',exact:true}).waitFor();await page.close();
});
test('The browser password helper computes a compatible verifier without sending the password',async()=>{
  const page=await browser.newPage();const writes=[];page.on('request',r=>{if(r.method()!=='GET'&&r.method()!=='HEAD')writes.push(r.url());});
  await page.goto(base+'/prepare-admin');await page.getByRole('heading',{name:'设置管理密码'}).waitFor();if(process.env.WAYMARK_SINGLE_SHOT)await page.screenshot({path:process.env.WAYMARK_SINGLE_SHOT,animations:'disabled'});const field=page.getByLabel('路标管理密码');await field.fill('tiny');await page.getByRole('button',{name:'生成校验值'}).click();await page.getByRole('alert').waitFor();
  await field.fill(fixture);await page.getByRole('button',{name:'生成校验值'}).click();await page.getByLabel('校验值').waitFor();
  const result=await page.getByLabel('校验值').inputValue();assert.match(result,/^[a-f0-9]{32}\.[a-f0-9]{64}$/);const [generatedSalt,hash]=result.split('.');assert.equal(hash,createHash('sha256').update(`${generatedSalt}:${fixture}`).digest('hex'));assert.equal(await field.inputValue(),'');assert.deepEqual(writes,[]);
  await page.close();
});
test('When no rate-limit binding is configured, D1 still throttles repeated login attempts',{skip:!!external},async()=>{
  const address={'CF-Connecting-IP':'192.0.2.212'};
  for(let i=0;i<14;i++){
    const r=await post('/api/login',{password:'invalid'},address);
    if(r.status===429){assert.equal((await fetch(base+'/api/bookmarks')).status,200);return;}
    assert.equal(r.status,401);
  }
  assert.fail('D1 fallback rate limiter did not block repeated login attempts');
});

test('Standalone Worker scrubs the default URL password and opens an admin session',{skip:!!external},async()=>{
  const page=await browser.newPage();
  try{
    const response=await page.goto(base+'/?'+new URLSearchParams({key:fixture}));
    assert.equal(response.headers()['cache-control'],'private, no-store');
    assert.equal(response.headers()['referrer-policy'],'no-referrer');
    await page.getByRole('button',{name:'添加书签'}).waitFor();
    assert.equal(page.url(),base+'/');
  }finally{await page.close();}
});
