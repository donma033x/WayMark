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
