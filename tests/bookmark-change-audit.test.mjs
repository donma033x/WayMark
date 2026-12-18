import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

function statements(sql){return sql.replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';').split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean);}
test('Additive bookmark audit records transactional before/after changes without publishing private history',async()=>{
  const password='fixture-audit-pass',salt='29292929292929292929292929292929';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-bookmark-changes'}}]}));
  try{
    const db=await mf.getD1Database('DB'), [old,migration]= (await readFile('dist/waymark-d1.sql','utf8')).split('-- 0011_bookmark_change_audit.sql');
    await db.batch(statements(old).map(s=>db.prepare(s)));
    const before=(await db.prepare('SELECT * FROM bookmarks ORDER BY id').all()).results;
    await db.batch(statements(migration).map(s=>db.prepare(s)));
    assert.deepEqual((await db.prepare('SELECT * FROM bookmarks ORDER BY id').all()).results,before);
    assert.equal((await db.prepare('SELECT count(*) AS n FROM bookmark_change_audit').first()).n,0);
    const origin=(await mf.ready).origin;
    const login=await mf.dispatchFetch(origin+'/api/login',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({password})});assert.equal(login.status,200);
    const headers={origin,'content-type':'application/json',cookie:login.headers.get('set-cookie').split(';')[0]};
    const call=(path,method,body)=>mf.dispatchFetch(origin+path,{method,headers,body:body&&JSON.stringify(body)});
    const record={title:'Audit Fixture',url:'https://example.invalid/audit-private',description:'First description',group:'Local test group',tags:['a'],visibility:'private',pinned:false,note:'fixture-private-note-should-not-be-copied',alternates:[{mode:'home',label:'Test',url:'https://alternate.invalid/private-test'}]};
    const created=await call('/api/bookmarks','POST',record);assert.equal(created.status,201);const {id}=await created.json();
    const edit=await call('/api/bookmarks/'+id,'PUT',{...record,description:'Second description',tags:['a','b'],visibility:'public',note:'changed fixture note'});assert.equal(edit.status,200);
    await db.prepare('UPDATE bookmarks SET title=title WHERE id=?').bind(id).run();
    const deleted=await call('/api/bookmarks/'+id,'DELETE');assert.equal(deleted.status,200);
    const {results}=await db.prepare('SELECT * FROM bookmark_change_audit WHERE bookmark_id=? ORDER BY id').bind(id).all();
    assert.deepEqual(results.map(x=>x.operation),['insert','update','delete']);
    assert.ok(results.every(x=>Number.isFinite(Date.parse(x.changed_at))));
    const [added, changed, removed]=results.map(x=>JSON.parse(x.changes_json));
    assert.deepEqual(added.visibility,{before:null,after:'private'});
    assert.deepEqual(changed,{description:{before:'First description',after:'Second description'},tags_json:{before:['a'],after:['a','b']},visibility:{before:'private',after:'public'},private_note:{redacted:true}});
    assert.deepEqual(removed.title,{before:'Audit Fixture',after:null});assert.deepEqual(removed.alternate_json,{redacted:true});
    assert.doesNotMatch(JSON.stringify(results),/fixture-private-note|changed fixture note|alternate\.invalid/);
    const guest=await mf.dispatchFetch(origin+'/api/bookmarks');assert.ok(!(await guest.text()).includes('Audit Fixture'));
    assert.equal((await mf.dispatchFetch(origin+'/api/bookmark-change-audit')).status,404);
  }finally{await mf.dispose();}
});
