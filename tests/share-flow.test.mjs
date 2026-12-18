import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {sharedDraft} from '../public/shared-link.js';

test('Shared inputs accept Android-style text links, reject credentials, and enforce HTTP(S)',()=>{
  assert.equal(sharedDraft({text:'Read this https://demo.site/page。'}).url,'https://demo.site/page');
  assert.equal(sharedDraft({url:'https://demo.site/a?x=1&y=2',title:'Reference'}).title,'Reference');
  assert.equal(sharedDraft({url:'https://user:pass@demo.site'}),null);
  assert.equal(sharedDraft({url:'file:///document.html'}),null);
});
test('Mobile POST share stages a draft; user confirms once and password login completes it; extension bookmark stays private',async()=>{
  const password='fixture-secret-password-for-share',salt='22222222222222222222222222222222';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-share-flow'}}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    const count=async()=>(await db.prepare('SELECT count(*) AS n FROM read_later').first()).n;
    const base=(await mf.ready).origin;
    const manifest=await (await mf.dispatchFetch(base+'/manifest.webmanifest')).json();assert.equal(manifest.share_target.method,'POST');assert.equal(manifest.share_target.action,'/share-target');
    const phone=await browser.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true});
    await phone.goto(base);await phone.getByRole('link',{name:'GitHub',exact:true}).waitFor();
    const article='https://demo.site/private-article?part=two';
    await phone.evaluate(({action,article})=>{
      const form=document.createElement('form');form.method='POST';form.action=action;document.body.append(form);
      for(const [name,value] of [['title','From Android'],['text',`See ${article}`]]){const field=document.createElement('input');field.name=name;field.value=value;form.append(field);}
      form.submit();
    },{action:manifest.share_target.action,article});
    await phone.getByRole('dialog',{name:'保存分享链接'}).waitFor();assert.equal(await count(),0);
    assert.equal(phone.url(),base+'/');assert.equal(await phone.locator('#share-url').textContent(),article);
    if(process.env.WAYMARK_SHOTS)await phone.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-share-phone.png')});
    await phone.getByRole('button',{name:'登录后保存'}).click();await phone.getByLabel('管理密码').fill(password);await phone.locator('#password-submit').click();
    await phone.getByText('已加入稍后读。').waitFor();assert.equal(await count(),1);
    await phone.locator('#inbox-tab').click();
    await phone.locator('#inbox-items').getByRole('link',{name:'From Android',exact:true}).waitFor();
    const fragment=new URLSearchParams({'waymark-share':'https://demo.site/second',title:'Second page',save:'bookmark'});
    await phone.goto(base+'/?from=extension#'+fragment);await phone.getByRole('dialog',{name:'保存分享链接'}).waitFor();
    await phone.getByRole('button',{name:'继续添加书签'}).click();
    assert.equal(await phone.locator('#edit-form [name=visibility]').inputValue(),'private');assert.equal(await phone.locator('#edit-form [name=url]').inputValue(),'https://demo.site/second');
    await phone.locator('#edit-form [name=group]').fill('Share fixture');await phone.getByRole('button',{name:'保存书签'}).click();await phone.getByText('已添加书签。').waitFor();
    assert.equal((await db.prepare("SELECT visibility FROM bookmarks WHERE title='Second page'").first()).visibility,'private');
    const posted=await mf.dispatchFetch(base+'/share-target',{method:'POST',body:new URLSearchParams({url:'https://demo.site/not-saved'})});assert.equal(posted.status,200);assert.equal(await count(),1);
    const guest=await (await mf.dispatchFetch(base+'/api/bookmarks')).json();assert.ok(!guest.bookmarks.some(b=>b.title==='Second page'));
  }finally{await browser.close();await mf.dispose();}
});
