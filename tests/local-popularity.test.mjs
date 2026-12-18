import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {countsKey,readPopularity,countOpen,popularWithinGroup} from '../public/local-popularity.js';

test('Pinned slots, stable ties and unavailable storage preserve catalog order',()=>{
  const order=[{id:'a'},{id:'p',pinned:true},{id:'b'},{id:'c'}];
  const fake=new Map(), storage={getItem:k=>fake.get(k),setItem:(k,v)=>fake.set(k,v)};
  assert.equal(countOpen(storage,'c'),true);assert.equal(countOpen(storage,'c'),true);
  assert.equal(countOpen(storage,'p'),true);
  assert.deepEqual(popularWithinGroup(order,readPopularity(storage).counts).map(x=>x.id),['c','p','a','b']);
  assert.equal(countOpen(undefined,'b'),false);
  assert.deepEqual(popularWithinGroup(order,readPopularity(undefined).counts),order);
});

test('Browser-local frequency reorders normal groups, not search or manual order',async()=>{
  const password='local-popularity-test-password',salt='88888888888888888888888888888888';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-local-popularity'}}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare('DELETE FROM bookmarks').run();
    const rows=[['seed-a','Atlas','Guide',1,1],['seed-b','Field','Guide',0,2],['seed-c','Field notes','Guide',0,3],['seed-d','Observer','Reading',0,4]];
    await db.batch(rows.map(([id,title,group,pin,order])=>db.prepare(`INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,pinned,display_order,created_at,updated_at) VALUES(?,?,?,'',?,'[]','public',?,?,1,1)`).bind(id,title,'https://demo.example/'+id,group,pin,order)));
    const base=(await mf.ready).origin;
    const first=await browser.newContext({viewport:{width:800,height:860},reducedMotion:'reduce'});
    const second=await browser.newContext();
    const third=await browser.newContext();
    await third.addInitScript(()=>{const f=Storage.prototype.getItem;Storage.prototype.getItem=function(k){if(k.startsWith('waymark-local-'))throw Error('blocked');return f.call(this,k);};});
    await first.route('https://demo.example/**',route=>route.fulfill({body:'This is a bookmark fixture.'}));
    await third.route('https://demo.example/**',route=>route.fulfill({body:'This is a bookmark fixture.'}));
    const page=await first.newPage(),other=await second.newPage(),blocked=await third.newPage();
    const getIDs=p=>p.locator('.card').evaluateAll(cards=>cards.map(v=>v.dataset.id));
    const start=async p=>{await p.goto(base);await p.locator('#palette-open:enabled').waitFor();};
    const visit=async(p,anchor,opts)=>{const nav=p.waitForEvent('popup',{timeout:4000});await anchor.click(opts);await (await nav).close();};
    await start(page);await start(other);await start(blocked);
    const original=['seed-a','seed-b','seed-c','seed-d'],sorted=['seed-a','seed-c','seed-b','seed-d'];
    assert.deepEqual(await getIDs(page),original);
    const writes=[];page.on('request',req=>{if(req.url().startsWith(base+'/api/')&&req.method()!=='GET')writes.push(req.url());});
    await page.getByRole('link',{name:'Field notes',exact:true}).dispatchEvent('auxclick',{button:1});
    await page.waitForFunction(()=>document.querySelectorAll('.card')[1]?.dataset.id==='seed-c');
    await page.locator('#palette-open').click();await page.locator('#filter-query').fill('Field notes');
    await visit(page,page.locator('.palette-book'));
    assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),countsKey),[['seed-c',2]]);
    await page.reload();await page.locator('#palette-open:enabled').waitFor();
    assert.deepEqual(await getIDs(page),sorted);assert.deepEqual(await getIDs(other),original);
    await visit(blocked,blocked.getByRole('link',{name:'Field notes',exact:true}));
    assert.deepEqual(await getIDs(blocked),original);
    await page.locator('#palette-open').click();await page.locator('#filter-query').fill('Field');
    await page.getByRole('button',{name:/在目录中查看/}).click();
    assert.deepEqual(await getIDs(page),['seed-b','seed-c']);await page.locator('#catalog-clear').click();
    assert.deepEqual(writes,[]);
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:process.env.WAYMARK_SHOTS+'/local-popularity-catalog.png'});
    await page.getByRole('button',{name:'登录',exact:true}).click();await page.locator('#login-form input[name="password"]').fill(password);await page.locator('#password-submit').click();
    await page.locator('#tools-toggle').click();await page.locator('#start-order').click();assert.deepEqual(await getIDs(page),original);
    await page.locator('#order-done').click();assert.deepEqual(await getIDs(page),sorted);
    await page.locator('#theme').click();const toggle=page.locator('#local-popularity');
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:process.env.WAYMARK_SHOTS+'/local-popularity-settings.png'});
    await toggle.uncheck();assert.deepEqual(await getIDs(page),original);
    await toggle.check();assert.deepEqual(await getIDs(page),sorted);
    await page.locator('#local-popularity-reset').click();assert.deepEqual(await getIDs(page),original);
  }finally{await browser.close();await mf.dispose();}
});
