import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const out=process.env.WAYMARK_WALKTHROUGH;
const pause=(page,ms=650)=>out?page.waitForTimeout(ms):Promise.resolve();
const fixture=[
  ['Atlas 地图','https://atlas.example/maps','徒步路线和等高线。','地图','地图,户外'],
  ['城市步行路线','https://route.example/walk','把城市按街区慢慢走一遍。','地图','地图,路线'],
  ['天气地图','https://weather.example/radar','看看降雨从哪里过来。','地图','天气'],
  ['色彩笔记','https://color.example/palette','收藏配色与灵感。','设计','设计,工具'],
  ['图标手册','https://icons.example/guide','一组适合界面的图标。','设计','设计,笔记'],
  ['阅读工具箱','https://reading.example/home','长文、电子书和阅读工具。','阅读','工具'],
];
test('merged usage: direct browsing, unified navigation, real share, and transactional inbox conversion',async()=>{
  const password='fixture-waymark-usage',salt='12121212121212121212121212121212';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-usage'}}]}));
  const browser=await chromium.launch();
  if(out)await mkdir(out,{recursive:true});
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare('DELETE FROM bookmarks').run();
    await db.batch(fixture.map(([title,url,desc,group,tags],i)=>db.prepare("INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,display_order,created_at,updated_at) VALUES(?,?,?,?,?,?,'public',?,1,1)").bind(`seed-walk-${i}`,title,url,desc,group,JSON.stringify(tags.split(',')),i)));
    const base=(await mf.ready).origin;
    const shareUrl='https://articles.example/urban-walking', shareTitle='城市步行指南';
    for(const mobile of [true,false]){
      const mode=mobile?'mobile':'desktop', viewport=mobile?{width:390,height:840}:{width:1120,height:830};
      const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference',...(out?{recordVideo:{dir:join(out,'raw'),size:viewport}}:{})});
      await context.addInitScript(()=>{
        try{localStorage.setItem('waymark-theme-pack','dawn');localStorage.setItem('waymark-theme','dark');}catch{}
      });
      await context.route('https://atlas.example/maps',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><title>Atlas 地图</title><h1>Atlas 地图</h1>'}));
      await context.route(base+'/demo-phone-share',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:`<!doctype html><html lang="zh-CN"><meta name="viewport" content="width=device-width,initial-scale=1"><title>分享演示 · 城市步行指南</title><style>*{box-sizing:border-box}body{margin:0;background:#191816;color:#f1ede9;font:16px system-ui}main{max-width:560px;margin:12vh auto;padding:24px}span{color:#e4a382;letter-spacing:.12em;font-size:11px}h1{font-size:32px}p{color:#cfc4bd}form{padding:17px;background:#292623;border:1px solid #4b423b;border-radius:16px;margin-top:30px}button{display:block;background:#f0e8e3;color:#231e1b;border:0;border-radius:10px;min-height:48px;padding:0 16px;font:700 15px system-ui;margin-top:10px}</style><main><span>分享来源 · 演示网页</span><h1>${shareTitle}</h1><p>从一篇文章开始，随手存下来，回头再整理。</p><form action="${base}/share-target" method="post"><input name="url" type="hidden" value="${shareUrl}"><input name="title" type="hidden" value="${shareTitle}"><span>模拟手机分享菜单</span><button type="submit">分享到路标</button></form></main></html>`}));
      const page=await context.newPage();page.setDefaultTimeout(5000);
      page.on('pageerror',error=>console.log('Page error:',error.message));
      const step=async caption=>{
        if(!out)return;
        await page.evaluate(caption=>{
          document.querySelector('#walkthrough-caption')?.remove();const tag=document.createElement('div');tag.id='walkthrough-caption';tag.setAttribute('popover','manual');tag.setAttribute('aria-hidden','true');tag.textContent=caption;
          tag.style.cssText='position:fixed;inset:auto auto 9px 9px;margin:0;width:max-content;max-width:calc(100vw - 18px);z-index:99999;background:#181614eb;color:#fff2e7;padding:7px 11px;border:1px solid #b87552;border-radius:8px;font:700 12px system-ui;pointer-events:none;box-shadow:0 5px 20px #0008';
          document.body.append(tag);try{tag.showPopover();}catch{};
        },caption);
      };
      const open=()=>mobile?page.locator('#palette-open').click():page.keyboard.press('Control+k');
      const search=page.locator('#filter-query'), book=page.locator('#filter-options a.palette-book'), summary=page.locator('#catalog-path');
      await page.goto(base);await page.locator('#palette-open:enabled').waitFor();await page.getByRole('link',{name:'Atlas 地图'}).waitFor();
      assert.equal(await page.locator('#owner-nav').isHidden(),true);assert.equal(await page.getByRole('searchbox').count(),0);
      await page.locator('#login-toggle').click();await page.getByLabel('管理密码').fill(password);await page.locator('#password-submit').click();await page.locator('#owner-nav').waitFor();
      await page.evaluate(()=>scrollTo(0,0));await step('01  打开目录，可直接浏览分组和书签');await pause(page,950);
      if(!mobile){await page.locator('.card').first().hover();await pause(page,330);await page.mouse.down();await pause(page,180);await page.mouse.move(2,2);await page.mouse.up();}
      await open();await search.waitFor();await step(mobile?'02  一个入口，能搜书签、分组和标签':'02  Ctrl+K 打开统一搜索');await search.fill('等高线');await book.getByText('Atlas 地图',{exact:true}).waitFor();await pause(page,1100);
      const popupEvent=page.waitForEvent('popup');await book.first().click();const popup=await popupEvent;await popup.waitForLoadState('domcontentloaded');assert.equal(popup.url(),'https://atlas.example/maps');await popup.close();
      await open();await search.fill('地图');await page.locator('#filter-options').getByRole('button',{name:/^地图/}).waitFor();await step('03  选分组或标签，目录会保留当前位置');await pause(page,850);
      await page.locator('#filter-options').getByRole('button',{name:/^地图/}).click();assert.match(await summary.textContent(),/地图/);assert.equal(await page.locator('.card').count(),3);await pause(page,580);
      await open();await search.fill('路线');await page.locator('#filter-options').getByRole('button',{name:'# 路线',exact:true}).click();assert.match(await summary.textContent(),/# 路线/);assert.equal(await page.locator('.card').count(),1);await pause(page,1050);
      await page.goto(base+'/demo-phone-share');await step('04  从外部页面分享，先进入私密「稍后读」');await pause(page,950);await page.getByRole('button',{name:'分享到路标'}).click();
      await page.locator('#share-confirm').getByText('加入稍后读').waitFor();await step('04  从外部页面分享，先进入私密「稍后读」');await pause(page,850);await page.locator('#share-confirm').click();await page.getByText('已加入稍后读。').waitFor();assert.equal(await page.locator('#catalog').isVisible(),true);await pause(page,750);
      await page.locator('#inbox-tab').click();const save=page.getByRole('button',{name:`存为书签：${shareTitle}`});await save.waitFor();await step('05  在稍后读里把链接整理成书签');await pause(page,850);
      await save.click();const editor=page.locator('#edit-dialog');await editor.waitFor();assert.equal(await editor.locator('[name=title]').inputValue(),shareTitle);assert.equal(await editor.locator('[name=url]').inputValue(),shareUrl);
      await editor.getByRole('button',{name:'关闭'}).click();await save.waitFor();assert.ok(await db.prepare('SELECT 1 FROM read_later WHERE url=?').bind(shareUrl).first());
      await save.click();await step('05  名称、网址已填好；默认私密');await editor.locator('[name=group]').fill('地图');await editor.locator('[name=tags]').fill('路线');await pause(page,1100);
      await editor.getByRole('button',{name:'保存书签'}).click();await page.getByText('已存为书签，并从稍后读移除。').waitFor();assert.equal(await db.prepare('SELECT 1 FROM read_later WHERE url=?').bind(shareUrl).first(),null);
      assert.equal((await db.prepare('SELECT visibility FROM bookmarks WHERE url=?').bind(shareUrl).first()).visibility,'private');await step('05  保存成功才从稍后读移出');await pause(page,1150);
      await page.locator('#catalog-tab').click();await open();await search.fill('路线');await page.locator('#filter-options').getByRole('button',{name:'# 路线',exact:true}).click();await page.getByRole('link',{name:shareTitle,exact:true}).waitFor();await step('06  在目录验证新书签，清除筛选回到全部');await pause(page,1200);
      await page.locator('#catalog-clear').click();assert.equal(await summary.textContent(),'全部书签');assert.equal(await page.locator('.card').count(),7);await pause(page,1150);
      if(out){const video=page.video();await context.close();await video.saveAs(join(out,`${mode}.webm`));}else await context.close();
      await db.prepare('DELETE FROM bookmarks WHERE url=?').bind(shareUrl).run();
    }
  }finally{await browser.close();await mf.dispose();}
});
