import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

test('Tags and status stay at a consistent card baseline with or without descriptions',async()=>{
  const password='card-footer-fixture-password',salt='55555555555555555555555555555555';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-card-footer'}}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare('DELETE FROM bookmarks').run();
    const descriptions=['用于测试卡片排版的长注释，窄屏下显示两行文字。','', '一行注释。','','',''];
    for(let i=0;i<descriptions.length;i++){
      const id=['seed-alpha','seed-beta','seed-gamma','seed-delta','seed-epsilon','seed-zeta'][i],url=`https://card.demo.site/${i}`;
      await db.batch([
        db.prepare(`INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,display_order,check_enabled,created_at,updated_at) VALUES(?,?,?,?,?,?,'public',?,1,1,1)`).bind(id,`示例 ${i+1}`,url,descriptions[i],'布局示例','["设计"]',i),
        db.prepare("INSERT INTO bookmark_health(bookmark_id,target,status,checked_at) VALUES(?,?,'up',?)").bind(id,url,Math.floor(Date.now()/1000))
      ]);
    }
    const base=(await mf.ready).origin;
    const assertLayout=async page=>{
      await page.locator('.card-tail .service-mark').first().waitFor();
      const cards=await page.locator('.card').evaluateAll(nodes=>nodes.map(card=>{
        const {top,bottom,height}=card.getBoundingClientRect();
        const tail=card.querySelector('.card-tail').getBoundingClientRect();
        const desc=card.querySelector('.card-description');
        return {top,bottom,height,tailTop:tail.top,tailBottom:tail.bottom,descHeight:desc?.getBoundingClientRect().height,hidden:desc?.getAttribute('aria-hidden'),tailInset:bottom-tail.bottom};
      }));
      assert.equal(cards.length,6);
      assert.ok(cards.slice(1).every((card, i)=>Math.abs(card.descHeight-cards[0].descHeight)<=1),JSON.stringify(cards));
      assert.equal(cards[1].hidden,'true');
      for(const card of cards){
        assert.ok(Math.abs(card.tailInset-cards[0].tailInset)<=1,JSON.stringify(cards));
        for(const other of cards.filter(other=>Math.abs(card.top-other.top)<1))assert.ok(Math.abs(other.tailTop-card.tailTop)<=1,JSON.stringify(cards));
      }
      assert.ok(cards.every(c=>Math.abs(c.height-cards[0].height)<=1),JSON.stringify(cards));
    };
    for(const width of [1280,390])for(const theme of ['forest','dawn']){
      const page=await browser.newPage({viewport:{width,height:910},isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce'});
      await page.addInitScript(theme=>{localStorage.setItem('waymark-theme-pack',theme);localStorage.setItem('waymark-theme',theme==='dawn'?'dark':'light');},theme);
      await page.goto(base);await page.getByRole('button',{name:'登录',exact:true}).click();
      await page.getByLabel('管理密码').fill(password);await page.locator('#password-submit').click();
      await page.getByRole('button',{name:'编辑 示例 2'}).waitFor();
      assert.equal(await page.locator('html').getAttribute('data-theme-pack'),theme);
      await page.mouse.move(1,1);await assertLayout(page);
      await page.locator('#catalog').evaluate(el=>el.scrollIntoView({block:'center'}));
      if(process.env.WAYMARK_SHOTS)await page.locator('.group-block').screenshot({path:join(process.env.WAYMARK_SHOTS,`card-footer-${theme}-${width}.png`),animations:'disabled'});
      await page.close();
    }
    const serverOnly=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:910},isMobile:true,hasTouch:true});
    await serverOnly.goto(base);await assertLayout(serverOnly);await serverOnly.close();
  }finally{await browser.close();await mf.dispose();}
});
