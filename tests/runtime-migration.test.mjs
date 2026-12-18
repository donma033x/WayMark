import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';

const migrations=new URL('../migrations/',import.meta.url);
const sql=name=>readFile(new URL(name,migrations),'utf8');
test('upgrading a pre-settings database preserves bookmarks, sessions, and existing SSO verification until a page OIDC change',async()=>{
  const db=new DatabaseSync(':memory:');
  try{
    const names=(await readdir(migrations)).sort();
    for(const name of names.filter(n=>n<'0006'))db.exec(await sql(name));
    db.exec("UPDATE bookmarks SET title='Preserve existing data' WHERE id=(SELECT min(id) FROM bookmarks); INSERT INTO sessions VALUES ('existing-session',2000000000); INSERT INTO oidc_verified_origins VALUES ('old-marker',1800000000); INSERT INTO oidc_transactions VALUES ('old-state','verifier','nonce','https://example.test',2000000000)");
    db.exec(await sql('0006_runtime_settings.sql'));
    const row=db.prepare('SELECT * FROM runtime_settings').get();
    assert.equal(row.revision,0);assert.equal(row.oidc_generation,0);assert.equal(row.overrides,'{}');
    const exists=(table,column,value)=>!!db.prepare(`SELECT 1 FROM ${table} WHERE ${column}=?`).get(value);
    assert.ok(exists('bookmarks','title','Preserve existing data'));
    assert.ok(exists('sessions','digest','existing-session'));
    assert.ok(exists('oidc_verified_origins','configuration_digest','old-marker'));
    assert.ok(exists('oidc_transactions','state_digest','old-state'));
    db.exec('UPDATE runtime_settings SET revision=1');
    assert.ok(exists('oidc_verified_origins','configuration_digest','old-marker'));
    db.exec('UPDATE runtime_settings SET revision=2,oidc_generation=1');
    assert.ok(!exists('oidc_verified_origins','configuration_digest','old-marker'));
    assert.ok(!exists('oidc_transactions','state_digest','old-state'));
    assert.ok(exists('sessions','digest','existing-session'));
  }finally{db.close();}
});

test('additive feature migrations preserve populated bookmarks, settings, old sessions and SSO verification',async()=>{
  const db=new DatabaseSync(':memory:');
  try{
    const names=(await readdir(migrations)).sort();
    for(const name of names.filter(n=>n<'0007'))db.exec(await sql(name));
    db.exec(`UPDATE bookmarks SET private_note='Fixture note',visibility='private' WHERE id='seed-github';
      UPDATE runtime_settings SET revision=2,oidc_generation=3,overrides='{"OIDC_LABEL":"Fixture SSO"}';
      INSERT INTO sessions VALUES ('previous-session',2000000000);
      INSERT INTO oidc_verified_origins VALUES ('existing-origin',1800000000);`);
    const changes=['bookmarks','runtime_settings','sessions','oidc_verified_origins'];
    const before=changes.map(table=>db.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all());
    const groupOrder=order=>db.prepare(`SELECT id FROM bookmarks ORDER BY group_name COLLATE NOCASE, ${order}, title COLLATE NOCASE, id`).all();
    const priorOrder=groupOrder('pinned DESC, display_order');
    for(const name of names.filter(n=>n>='0007'))db.exec(await sql(name));
    assert.deepEqual(groupOrder('display_order'),priorOrder);
    for(const [i,table] of changes.entries()){
      const rows=db.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all();assert.equal(rows.length,before[i].length);
      before[i].forEach((old,j)=>assert.ok(Object.entries(old).every(([key,value])=>(table==='bookmarks'&&key==='display_order')||rows[j][key]===value)));
    }
    assert.equal(db.prepare('SELECT count(*) AS n FROM bookmarks WHERE check_enabled=1').get().n,0);
    assert.equal(db.prepare('SELECT count(*) AS n FROM read_later').get().n,0);
    assert.equal(db.prepare('SELECT count(*) AS n FROM group_grants').get().n,0);
  }finally{db.close();}
});
