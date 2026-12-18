import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {durableSnapshot,pushScheduledBackup,isBackupTime} from '../src/encrypted-backup.mjs';
import {decryptBackup,restoreBackup} from '../scripts/restore-backup.mjs';

test('Daily backup checks private repo, writes ciphertext only, skips repeat, and restores into a new database',async()=>{
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',d1Databases:{DB:'backup-test'}}]}));
  const tmp=await mkdtemp(join(tmpdir(),'waymark-backup-'));
  const rsa=generateKeyPairSync('rsa',{modulusLength:3072});
  const pub=rsa.publicKey.export({type:'spki',format:'der'}).toString('base64');
  try{
    const db=await mf.getD1Database('DB');
    const sql=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';');
    await db.batch(sql.split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean).map(s=>db.prepare(s)));
    await db.batch([
      db.prepare("UPDATE bookmarks SET visibility='private',private_note='private backup fixture',display_order=347 WHERE id='seed-github'"),
      db.prepare('INSERT INTO group_grants VALUES(?,?,?,?)').bind('fixture-provider','开发','sub','fixture-user'),
      db.prepare('INSERT INTO read_later VALUES(?,?,?,?)').bind('fixture','https://demo.site/article','Test inbox article',100),
      db.prepare('UPDATE runtime_settings SET overrides=? WHERE id=1').bind(JSON.stringify({OIDC_CLIENT_SECRET:'fixture-client-secret'})),
      db.prepare('INSERT INTO sessions(digest,expires_at) VALUES(?,?)').bind('ephemeral-session-fixture',1234567)
    ]);
    const stamp=Date.parse('2026-12-18T02:17:00Z')/1000;
    assert.equal(isBackupTime(stamp),true);assert.equal(isBackupTime(stamp+3600),false);
    const env={DB:db,WAYMARK_BACKUP_REPO:'fixture/private-backup',WAYMARK_BACKUP_TOKEN:'fixture-test-value',WAYMARK_BACKUP_PUBLIC_KEY:pub};
    assert.deepEqual(await pushScheduledBackup({DB:db},stamp,()=>assert.fail('disabled job made a request')),{status:'disabled'});
    let stored, publicRepo=true, puts=0, events=[];
    const request=(input,o)=>{
      const url=new URL(input);events.push(url.href);
      assert.equal(url.origin,'https://api.github.com');assert.equal(o.redirect,'manual');
      if(url.pathname==='/repos/fixture/private-backup')return Response.json({full_name:'fixture/private-backup',private:!publicRepo,visibility:publicRepo?'public':'private'});
      assert.equal(url.pathname,'/repos/fixture/private-backup/contents/backups/2026-12-18.json');
      if(o.method==='PUT'){
        puts++;const data=JSON.parse(o.body);stored=Buffer.from(data.content,'base64').toString();
        assert.doesNotMatch(stored,/private backup fixture|fixture-client-secret|ephemeral-session-fixture|fixture-user/);
        return new Response(null,{status:201});
      }
      return new Response(null,{status:stored?200:404});
    };
    await assert.rejects(pushScheduledBackup(env,stamp,request),/private GitHub/);assert.equal(puts,0);assert.equal(events.length,1);
    publicRepo=false;
    assert.deepEqual(await pushScheduledBackup(env,stamp,request),{status:'written',date:'2026-12-18'});
    assert.deepEqual(await pushScheduledBackup(env,stamp,request),{status:'already'});assert.equal(puts,1);
    const envelope=JSON.parse(stored);assert.deepEqual(Object.keys(envelope),['format','key','iv','ciphertext']);
    const snapshot=decryptBackup(envelope,rsa.privateKey);
    assert.deepEqual(snapshot,await durableSnapshot(db,stamp));
    assert.ok(!Object.hasOwn(snapshot.tables,'sessions'));assert.ok(!Object.hasOwn(snapshot.tables,'favicon_cache'));
    const altered={...envelope};const bytes=Buffer.from(altered.ciphertext,'base64');bytes[0]^=1;altered.ciphertext=bytes.toString('base64');
    assert.throws(()=>decryptBackup(altered,rsa.privateKey));
    const out=join(tmp,'restore.sqlite');
    assert.deepEqual(await restoreBackup(snapshot,out),{bookmarks:7,group_grants:1,read_later:1,runtime_settings:1});
    await assert.rejects(restoreBackup(snapshot,out),/EEXIST/);
    const restored=new DatabaseSync(out,{readOnly:true});
    try{
      const book=restored.prepare("SELECT private_note,display_order,visibility FROM bookmarks WHERE id='seed-github'").get();
      assert.equal(book.private_note,'private backup fixture');assert.equal(book.display_order,347);assert.equal(book.visibility,'private');
      assert.equal(restored.prepare('SELECT count(*) AS n FROM sessions').get().n,0);
      assert.equal(restored.prepare('SELECT url FROM read_later').get().url,'https://demo.site/article');
      assert.equal(JSON.parse(restored.prepare('SELECT overrides FROM runtime_settings').get().overrides).OIDC_CLIENT_SECRET,'fixture-client-secret');
    }finally{restored.close();}
  }finally{await mf.dispose();await rm(tmp,{force:true,recursive:true});}
});
