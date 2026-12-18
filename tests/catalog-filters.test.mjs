import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

test('Unified catalog navigation handles large and small libraries with no overflow',async()=>{
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',d1Databases:{DB:'waymark-filter-test'}}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare('DELETE FROM bookmarks').run();
    const groups=['00 · 常用','01 · 开发','02 · 设计','03 · 阅读','04 · 数据','05 · 文档','06 · 资料','07 · 在线工具','08 · 字体','09 · 地图','10 · 社区','11 · 语言','12 · 图标','13 · 自动化','14 · 监测','15 · 课程','16 · 文件','17 · 项目','18 · 摄影','19 · 我的收藏'];
    const tags=['效率','地图','工具','教程','参考','文档','设计','开源','云服务','图表','图标','历史','配色','社区','协作','摄影','字体','速查','个人','笔记','数据库','素材','检索','英文','归档','部署','网页','图片','无障碍','灵感'];
    const titles=['Atlas Maps','Canvas Board','Read Later Guide','Icon Archive','Cloud Console','Field Notes','Tiny Charts','Draft Studio'];
    const desc=['快速查找街道和路线。','给灵感留一块空白画布。','','跨平台的图标合集。'];
    const insert=(i,group,labels)=>db.prepare("INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,display_order,created_at,updated_at) VALUES(?,?,?,?,?,?,'public',?,1,1)").bind(`seed-filter-${i}`,titles[i%titles.length],`https://demo.example/waymark/${i}`,desc[i%desc.length],group,JSON.stringify(labels),i);
    await db.batch([...Array.from({length:6},(_,i)=>insert(i,groups[0],[tags[i*2],tags[i*2+1]])),...groups.slice(1).map((name,i)=>insert(i+6,name,[tags[11+i]]))]);
    const base=(await mf.ready).origin;
    for(const [width,theme] of [[390,'dawn'],[390,'forest'],[1280,'dawn'],[1280,'forest']]){
      const page=await browser.newPage({viewport:{width,height:820},isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce'});
      await page.addInitScript(theme=>{localStorage.setItem('waymark-theme-pack',theme);localStorage.setItem('waymark-theme',theme==='dawn'?'dark':'light');},theme);
      await page.goto(base);await page.locator('#palette-open:enabled').waitFor();
      const trail=page.locator('#catalog-summary'), clear=page.locator('#catalog-clear');
      assert.equal(await trail.isHidden(),true);assert.equal(await clear.isHidden(),true);
      const shot=async name=>{if(process.env.WAYMARK_FILTER_TRAIL_SHOTS&&theme==='dawn')await page.screenshot({path:`${process.env.WAYMARK_FILTER_TRAIL_SHOTS}/${width}-${name}.png`,animations:'disabled'});};
      await shot('default');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.locator('#palette-open').click();
      const bookTab=page.locator('#palette-sections').getByRole('button',{name:'书签',exact:true});
      const bookLinks=page.locator('#filter-options .palette-book');
      assert.equal(await bookLinks.count(),0);
      await bookTab.click();assert.equal(await bookLinks.count(),20);assert.equal(await bookLinks.first().getAttribute('href'),'https://demo.example/waymark/0');
      if(process.env.WAYMARK_BOOK_TAB_SHOT&&width===390&&theme==='dawn')await page.screenshot({path:process.env.WAYMARK_BOOK_TAB_SHOT,animations:'disabled'});
      await page.locator('#filter-query').fill('demo.example/waymark/24');assert.equal(await bookLinks.count(),1);
      assert.equal(await page.locator('#filter-options .palette-results').count(),1);
      await page.locator('#filter-query').fill('跨平台');assert.ok(await bookLinks.count()>0);
      await page.locator('#filter-query').fill('');assert.equal(await bookLinks.count(),20);
      await page.locator('#palette-sections button').filter({hasText:'分组'}).click();
      assert.equal(await page.locator('.filter-option:visible').count(),21);
      await page.locator('#filter-query').fill('我的收藏');await page.locator('#filter-query').press('ArrowDown');await page.keyboard.press('Enter');
      assert.match(await page.locator('#catalog-path').textContent(),/我的收藏/);
      assert.equal(await trail.isVisible(),true);assert.equal(await clear.isVisible(),true);await shot('filtered');
      assert.equal(await page.locator('.card').count(),1);
      await page.locator('#palette-open').click();await bookTab.click();assert.equal(await bookLinks.count(),1);await page.keyboard.press('Escape');
      assert.equal(await page.locator('.card').first().evaluate(node=>node.getAnimations().length),0);
      await clear.click();assert.equal(await trail.isHidden(),true);await page.locator('#palette-open').click();await page.locator('#palette-sections button').filter({hasText:'标签'}).click();
      assert.equal(await page.locator('.filter-option:visible').count(),31);
      await page.locator('#filter-options').getByRole('button',{name:'# 灵感',exact:true}).click();assert.equal(await trail.isVisible(),true);assert.match(await trail.textContent(),/# 灵感/);await clear.click();assert.equal(await trail.isHidden(),true);
      await page.locator('#palette-open').click();await page.locator('#filter-options').getByRole('button',{name:/^公开书签/}).click();assert.equal(await clear.isVisible(),true);assert.match(await trail.textContent(),/公开书签/);await clear.click();assert.equal(await trail.isHidden(),true);
      await page.locator('#palette-open').click();await page.locator('#filter-query').fill('跨平台');await page.getByRole('button',{name:/在目录中查看/}).click();assert.equal(await clear.isVisible(),true);assert.match(await trail.textContent(),/搜索：跨平台/);await clear.click();assert.equal(await trail.isHidden(),true);
      await page.locator('#palette-open').click();await page.keyboard.press('Escape');assert.equal(await page.locator('#palette-open').getAttribute('aria-expanded'),'false');
      await page.close();
    }
    await db.prepare('DELETE FROM bookmarks WHERE group_name<>?').bind(groups[0]).run();
    const page=await browser.newPage({viewport:{width:320,height:740},isMobile:true,hasTouch:true});
    await page.goto(base);await page.locator('#palette-open').click();await page.locator('#palette-sections button').filter({hasText:'分组'}).click();
    assert.equal(await page.locator('.filter-option:visible').count(),2);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.close();
  }finally{await browser.close();await mf.dispose();}
});
