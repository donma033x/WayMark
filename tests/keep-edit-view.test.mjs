import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

test('Saving or canceling an edit preserves the active view, directory, tags, query and scroll on desktop and mobile',async()=>{
  const password='edit-view-fixture-password',salt='22222222222222222222222222222222';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-edit-view'}}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare('DELETE FROM bookmarks').run();
    const fixtures=Array.from({length:42},(_,i)=>({id:i===37?'seed-target':`01234567-1234-1234-1234-${String(i).padStart(12,'0')}`,title:`Fixture ${String(i+1).padStart(2,'0')}`,group:'Edit fixture'}));
    fixtures.push({id:'seed-last',title:'Fixture last',group:'Solo fixture'});
    await db.batch(fixtures.map((item,i)=>db.prepare('INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,display_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(item.id,item.title,`https://edit.demo.site/${i}`,'',item.group,'["QA"]','public',i,1,1)));
    const base=(await mf.ready).origin;
    const choose=async(page,name)=>{await page.locator('#palette-open').click();await page.locator('#filter-options').getByRole('button',{name}).click();};
    const search=async(page,value)=>{await page.locator('#palette-open').click();await page.getByRole('searchbox').fill(value);await page.getByRole('button',{name:/在目录中查看/}).click();};
    for(const width of [1280,390]){
      const page=await browser.newPage({viewport:{width,height:790},isMobile:width===390,hasTouch:width===390});
      await page.goto(base);await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByLabel('管理密码').fill(password);await page.locator('#password-submit').click();
      await page.getByRole('button',{name:'管理',exact:true}).waitFor();
      // Regression: editing in the all-bookmarks view used to navigate to the edited card's group and clear search/tag.
      if(width===390)await choose(page,/Edit fixture/);
      await choose(page,'# QA');
      await search(page,'Fixture');
      const book=page.locator('[data-id="seed-target"]');
      const edit=book.getByRole('button',{name:'编辑 Fixture 38'});
      await edit.evaluate(n=>n.scrollIntoView({block:'center'}));
      const y=await page.evaluate(()=>scrollY);assert.ok(y>300);
      await edit.click();
      await page.locator('#edit-form [name=description]').fill(`Saved at ${width}`);
      await page.getByRole('button',{name:'保存书签'}).click();await page.getByText('已保存修改。').waitFor();
      assert.match(await page.locator('#catalog-path').textContent(),/搜索：Fixture/);
      assert.match(await page.locator('#catalog-path').textContent(),/# QA/);
      assert.equal(await page.locator('#results-title').textContent(),width===390?'Edit fixture':'全部书签');
      assert.ok(Math.abs((await page.evaluate(()=>scrollY))-y)<=2);
      assert.equal(await book.getByText(`Saved at ${width}`).count(),1);
      if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,`waymark-edit-view-${width}.png`),animations:'disabled'});
      await edit.click();await page.locator('#edit-form [name=description]').fill('Canceled edit');
      if(width===390)await page.locator('#edit-dialog .close').click();else await page.keyboard.press('Escape');
      assert.equal(await page.locator('#edit-dialog').isVisible(),false);
      assert.match(await page.locator('#catalog-path').textContent(),/搜索：Fixture/);
      assert.ok(Math.abs((await page.evaluate(()=>scrollY))-y)<=2);
      assert.equal(await book.getByText(`Saved at ${width}`).count(),1);
      if(width===390){
        await choose(page,/Solo fixture/);
        await choose(page,'# QA');
        await search(page,'Fixture');
        await page.getByRole('button',{name:'编辑 Fixture last'}).click();
        await page.locator('#edit-form [name=group]').fill('Moved fixture');
        await page.getByRole('button',{name:'保存书签'}).click();
        await page.getByText('已保存修改。').waitFor();
        assert.equal(await page.locator('#results-title').textContent(),'Solo fixture');
        assert.match(await page.locator('#catalog-path').textContent(),/搜索：Fixture/);
        assert.match(await page.locator('#catalog-path').textContent(),/# QA/);
        await page.locator("#results .empty").waitFor();
        assert.equal(await page.locator('.card').count(),0);
      }
      await page.close();
    }
  }finally{await browser.close();await mf.dispose();}
});
