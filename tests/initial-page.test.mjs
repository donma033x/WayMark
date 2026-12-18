import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {initialPage} from '../src/initial-page.mjs';

const marker='Fixture </script><b>harmless & text</b>';
function data(html){
  const script=html.match(/<script type="application\/json" id="initial-catalog">(.*?)<\/script>/s);
  assert.ok(script,'missing boot catalog');return JSON.parse(script[1]);
}

test('Initial catalog is bounded and safely embeds text in HTML plus inert JSON',()=>{
  const entry={title:marker,id:'seed-one',url:'https://demo.site/?x=1&y=2',group:'<group>',tags:['<tag>'],description:'Both \"\' get escaped'};
  const page=initialPage({bookmarks:[entry]});
  assert.ok(page.includes('&lt;/script&gt;&lt;b&gt;harmless &amp; text'));
  assert.match(page,/x=1&amp;y=2/);assert.deepEqual(data(page).bookmarks,[entry]);
  const large=initialPage({bookmarks:Array.from({length:700},()=>({...entry,description:'x'.repeat(250)}))});
  assert.doesNotMatch(large,/initial-catalog/);assert.equal((large.match(/<article /g)||[]).length,36);
});

test('Guest HTML renders without JavaScript, hydrates without the startup API, and never contains owner data',async()=>{
  const password='fixture-password-only-startup-test',salt='00000000000000000000000000000000';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier,PASSWORD_URL_LOGIN_ENABLED:'true'},d1Databases:{DB:'waymark-initial-page'}}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare("UPDATE bookmarks SET title=?,private_note='owner-only note',alternate_json=? WHERE id='seed-github'").bind(marker,JSON.stringify([{mode:'home',label:'Home only',url:'https://private-alternate.demo.site/'}])).run();
    await db.prepare("UPDATE bookmarks SET visibility='private',title='owner-only title' WHERE id='seed-mdn'").run();
    const base=(await mf.ready).origin;
    const guest=async(headers={})=>{
      const res=await mf.dispatchFetch(base+'/',{headers});
      assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'private, no-store');
      assert.equal(res.headers.get('cdn-cache-control'),'no-store');assert.equal(res.headers.get('cloudflare-cdn-cache-control'),'no-store');
      assert.match(res.headers.get('vary'),/Cookie/i);assert.equal(res.headers.get('etag'),null);
      const text=await res.text();const parsed=data(text);
      assert.equal(parsed.authenticated,false);assert.ok(parsed.bookmarks.every(b=>b.visibility==='public'));
      assert.doesNotMatch(text,/owner-only|private-alternate\.demo\.site/);assert.match(text,/aria-busy="false"/);return parsed;
    };
    const anonymous=await guest();assert.deepEqual(anonymous,await (await mf.dispatchFetch(base+'/api/bookmarks')).json());
    const login=await mf.dispatchFetch(base+'/api/login',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({password})});
    assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
    const owner=await mf.dispatchFetch(base+'/',{headers:{cookie,'if-none-match':'*'}});assert.equal(owner.status,200);
    const ownerSource=await owner.text();
    assert.doesNotMatch(ownerSource,/owner-only|private-alternate\.demo\.site|initial-catalog/);assert.match(ownerSource,/aria-busy="false"/);
    const ownerData=await (await mf.dispatchFetch(base+'/api/bookmarks',{headers:{cookie}})).json();assert.equal(ownerData.authenticated,true);
    const privateNote=ownerData.bookmarks.find(b=>b.id==='seed-github');assert.equal(privateNote.note,'owner-only note');assert.equal(ownerData.bookmarks.find(b=>b.id==='seed-mdn').title,'owner-only title');
    assert.equal(owner.headers.get('cache-control'),'private, no-store');
    await guest({'if-none-match':'*'});
    assert.doesNotMatch(await (await mf.dispatchFetch(base+'/',{headers:{cookie:'__Host-waymark='+ '0'.repeat(64)}})).text(),/owner-only|private-alternate\.demo\.site|initial-catalog/);
    const landing=await mf.dispatchFetch(base+'/?key=placeholder-not-to-echo');const raw=await landing.text();
    assert.match(raw,/data-password-url-param="key"/);assert.doesNotMatch(raw,/initial-catalog|placeholder-not-to-echo/);
    const head=await mf.dispatchFetch(base+'/',{method:'HEAD',headers:{cookie}});assert.equal(await head.text(),'');assert.equal(head.headers.get('cache-control'),'private, no-store');
    const withoutJS=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:850}});
    await withoutJS.goto(base);const link=withoutJS.getByRole('link',{name:marker,exact:true});await link.waitFor();
    assert.equal(await link.locator('b').count(),0);assert.equal(await withoutJS.getByText('owner-only title').count(),0);
    if(process.env.WAYMARK_SHOTS)await withoutJS.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-first-paint-mobile.png'),animations:'disabled'});
    await withoutJS.close();
    const page=await browser.newPage({viewport:{width:1360,height:850}});
    let apiRequests=0;page.on('request',req=>{if(new URL(req.url()).pathname==='/api/bookmarks')apiRequests++;});
    await page.goto(base);await page.waitForFunction(()=>performance.getEntriesByName('waymark-catalog-ready').length>0);
    await page.getByRole('link',{name:marker,exact:true}).waitFor();assert.equal(apiRequests,0);
    assert.equal(await page.locator('#initial-catalog').count(),0);
    await page.locator('#palette-open').click();await page.getByRole('searchbox').fill('harmless');await page.getByRole('button',{name:/在目录中查看/}).click();assert.equal(await page.locator('.card').count(),1);
    assert.equal((await page.locator('.card h3 a').textContent()),marker);
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-hydrated-desktop.png'),animations:'disabled'});
    await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByLabel('管理密码').fill(password);await page.locator('#password-submit').click();
    await page.getByRole('button',{name:'管理',exact:true}).waitFor();
    await page.reload();await page.getByRole('link',{name:'owner-only title',exact:true}).waitFor();
  }finally{await browser.close();await mf.dispose();}
});
