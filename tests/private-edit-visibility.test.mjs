import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
test('Editing a stored private bookmark does not publish it without explicit confirmation',async()=>{
  const password='fixture-private-edit', salt='14141414141414141414141414141414';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const scriptPath=process.env.WAYMARK_VISIBILITY_FIXTURE_BUILD||'dist/waymark-single-file.js';
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath,compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-private-edit'}}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB'), title='Fixture private design reference';
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare("INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,display_order,pinned,created_at,updated_at) VALUES(?,?,?,'','开发','[]','private',100,0,1,1)").bind('seed-privatevis',title,'https://example.invalid/private-design').run();
    const row=()=>db.prepare("SELECT visibility,tags_json FROM bookmarks WHERE id='seed-privatevis'").first();
    const base=(await mf.ready).origin;
    for(const width of [390,1280]){
      const page=await browser.newPage({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});page.setDefaultTimeout(6000);
      let confirmations=0;page.on('dialog',async d=>{confirmations++;await d.dismiss();});
      await page.goto(base);await page.locator('#login-toggle').click();await page.getByLabel('管理密码').fill(password);await page.locator('#password-submit').click();
      const edit=page.getByRole('button',{name:`编辑 ${title}`,exact:true});await edit.click();
      const selector=page.locator('#edit-form [name=visibility]');assert.equal(await selector.inputValue(),'private');
      const updatedTag=`设计${width}`;await page.locator('#edit-form [name=tags]').fill(updatedTag);
      const [saved]=await Promise.all([page.waitForResponse(r=>r.request().method()==='PUT'&&r.url().endsWith('/seed-privatevis')),page.getByRole('button',{name:'保存书签'}).click()]);
      assert.equal(saved.status(),200);assert.equal(saved.request().postDataJSON().visibility,'private');assert.equal(confirmations,0);
      assert.deepEqual(await row(),{visibility:'private',tags_json:JSON.stringify([updatedTag])});
      const guest=await (await mf.dispatchFetch(base+'/api/bookmarks')).json();assert.ok(!guest.bookmarks.some(b=>b.id==='seed-privatevis'));
      await edit.click();await selector.selectOption('public');await page.getByRole('button',{name:'保存书签'}).click();
      assert.equal(confirmations,1);assert.equal((await row()).visibility,'private');await page.close();
    }
  }finally{await browser.close();await mf.dispose();}
});
