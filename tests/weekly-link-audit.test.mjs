import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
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
