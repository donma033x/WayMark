import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {chromium} from '@playwright/test';
import {runLinkAudit,linkAuditReport} from '../src/weekly-link-audit.mjs';

test('Weekly audit covers public/private, is bounded, skips internal hosts, and is owner-only',async()=>{
  const password='weekly-audit-fixture-password',salt='33333333333333333333333333333333';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-audit'}}]}));
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare('DELETE FROM bookmarks').run();
    const items=[['seed-a','https://demo.site/ok','public'],['seed-b','https://demo.site/odd','public'],['seed-c','https://demo.site/gone?secret=omit#hash','private'],['seed-d','https://demo.site/gone?another=omit','private'],['seed-e','http://device.local/','private']];
    for(let i=0;i<10;i++)items.push([`01234567-1234-1234-1234-${String(i).padStart(12,'0')}`,`https://demo.site/healthy/${i}`,'public']);
    await db.batch(items.map(([id,url,vis])=>db.prepare(`INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,created_at,updated_at) VALUES(?,?,?,'','Fixtures','[]',?,1,1)`).bind(id,id,url,vis)));
    const events=[];const request=async(url,options)=>{
      const u=new URL(url);events.push({url:u.href,method:options.method});
      if(u.hostname==='cloudflare-dns.com')return Response.json({Status:0,Answer:u.searchParams.get('type')==='A'?[{type:1,data:'93.184.216.34'}]:[]});
      assert.equal(options.redirect,'manual');assert.equal(u.search,'');assert.equal(u.hash,'');
      if(u.pathname==='/odd'&&options.method==='HEAD')return new Response(null,{status:405});
      if(u.pathname==='/odd'){assert.equal(options.headers.range,'bytes=0-0');return new Response('x',{status:206});}
      return new Response(null,{status:u.pathname==='/gone'?404:200});
    };
    const stamp=Math.floor(Date.now()/1000);
    await runLinkAudit(db,stamp,request);
    assert.equal((await linkAuditReport(db,stamp)).counts.pending,7);
    assert.ok(events.length<=32);
    await runLinkAudit(db,stamp+3600,request);
    const report=await linkAuditReport(db,stamp+3600);
    assert.deepEqual(report.counts,{up:12,down:2,unknown:0,unsupported:1,pending:0});
    assert.ok(report.issues.every(i=>i.visibility==='private'));
    assert.equal(events.filter(e=>e.url==='https://demo.site/gone').length,1);
    assert.ok(!events.some(e=>e.url.includes('device.local')));
    const before=events.length;await runLinkAudit(db,stamp+7200,request);assert.equal(events.length,before);
    const origin=(await mf.ready).origin;
    assert.equal((await mf.dispatchFetch(origin+'/api/admin/link-audit')).status,401);
    const login=await mf.dispatchFetch(origin+'/api/login',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({password})});
    const cookie=login.headers.get('set-cookie').split(';')[0];
    const own=await mf.dispatchFetch(origin+'/api/admin/link-audit',{headers:{cookie}});assert.equal(own.status,200);assert.equal((await own.json()).issues.length,2);
    const guest=await (await mf.dispatchFetch(origin+'/api/bookmarks')).json();assert.ok(!guest.bookmarks.some(b=>b.visibility==='private'||b.status));
  }finally{await mf.dispose();}
});


test('Wayback only checks eligible public dead links and renders the verified capture', async()=>{
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',d1Databases:{DB:'waymark-wayback'}}]}));
  let browser;
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.prepare('DELETE FROM bookmarks').run();
    const links=[['seed-a','Archived guide','/gone#top','public'],['seed-b','No capture','/none','public'],['seed-c','Private draft','/private','private'],['seed-d','Query page','/q?secret=abc#top','public'],['seed-e','Live article','/ok','public'],['seed-f','Unsafe result','/bad','public']];
    await db.batch(links.map(([id,title,path,vis])=>db.prepare(`INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,created_at,updated_at) VALUES(?,?,?,'Archive lookup fixture','Wayback','[]',?,1,1)`).bind(id,title,'https://demo.site'+path,vis)));
    const stamp=Math.floor(Date.now()/1000), lookedUp=[];
    const request=async(raw,options)=>{
      const url=new URL(raw);assert.equal(options.redirect,'manual');
      if(url.hostname==='cloudflare-dns.com')return Response.json({Status:0,Answer:url.searchParams.get('type')==='A'?[{type:1,data:'93.184.216.34'}]:[]});
      if(url.hostname==='archive.org'){
        const target=url.searchParams.get('url');lookedUp.push(target);assert.equal(options.credentials,'omit');assert.equal(url.pathname,'/wayback/available');
        if(target.endsWith('/none'))return Response.json({archived_snapshots:{}});
        const capture=target.endsWith('/bad')?'https://invalid.site/web/20240123091245/http://demo.site/bad':'http://web.archive.org/web/20240123091245/http://demo.site/gone';
        return Response.json({archived_snapshots:{closest:{url:capture,timestamp:'20240123091245',status:'200',available:true}}});
      }
      return new Response(null,{status:url.pathname==='/ok'?200:404});
    };
    await runLinkAudit(db,stamp,request);
    assert.deepEqual(lookedUp.sort(),['https://demo.site/bad','https://demo.site/gone','https://demo.site/none']);
    const origin=(await mf.ready).origin, capture='https://web.archive.org/web/20240123091245/http://demo.site/gone';
    const book=async()=>((await (await mf.dispatchFetch(origin+'/api/bookmarks')).json()).bookmarks);
    assert.deepEqual((await book()).filter(b=>b.archive).map(({id,archive})=>[id,archive]),[['seed-a',capture]]);
    assert.match(await (await mf.dispatchFetch(origin+'/')).text(),/class="marker archive-link"[^>]+>查看存档/);
    if(process.env.WAYMARK_SHOTS){
      browser=await chromium.launch();
      const page=await browser.newPage({viewport:{width:390,height:850}});
      await page.route('https://web.archive.org/**',r=>r.fulfill({body:'Archive fixture'}));
      await page.goto(origin);await page.waitForFunction(()=>document.documentElement.dataset.catalogMotion==='palette');
      await page.screenshot({path:process.env.WAYMARK_SHOTS+'/wayback-card-mobile.png'});
      const popup=page.waitForEvent('popup');await page.getByRole('link',{name:'查看存档'}).click();
      assert.equal((await popup).url(),capture);
    }
    await db.prepare("UPDATE bookmarks SET visibility='private' WHERE id='seed-a'").run();
    assert.ok(!(await book()).some(b=>b.archive));
    await db.prepare("UPDATE bookmarks SET visibility='public' WHERE id='seed-a'").run();
    assert.ok(!(await book()).some(b=>b.archive));
  }finally{await browser?.close();await mf.dispose();}
});
