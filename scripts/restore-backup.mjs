// Offline restore. Never supply the private key to GitHub or to the Worker.
import {createDecipheriv,constants,privateDecrypt,createPrivateKey,createPublicKey,diffieHellman,hkdfSync} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {open,readFile,readdir,unlink} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {backupFields} from '../src/encrypted-backup.mjs';
import {x25519PrivateFromOpenSSH} from './backup-ssh-key.mjs';
const FORMAT='waymark-backup-v1', SEALED='waymark-backup-v2';
function materialFor(envelope,key){
  if(envelope.format===FORMAT)return privateDecrypt({key,oaepHash:'sha256',padding:constants.RSA_PKCS1_OAEP_PADDING},Buffer.from(envelope.key,'base64'));
  const salt=Buffer.from(envelope.salt,'base64');
  if(salt.length!==32)throw Error('Invalid backup salt');
  const publicKey=createPublicKey({key:Buffer.from(envelope.ephemeral,'base64'),format:'der',type:'spki'});
  const privateKey=Buffer.isBuffer(key)?(key.includes('BEGIN OPENSSH PRIVATE KEY')?x25519PrivateFromOpenSSH(key):createPrivateKey(key)):key;
  if(publicKey.asymmetricKeyType!=='x25519'||privateKey.asymmetricKeyType!=='x25519')throw Error('An OpenSSH Ed25519 recovery key is required');
  const secret=diffieHellman({privateKey,publicKey});
  try{return Buffer.from(hkdfSync('sha256',secret,salt,'WayMark X25519 backup key',32));}finally{secret.fill(0);}
}
const migrationDir=new URL('../migrations/',import.meta.url);
export function decryptBackup(envelope,keyFile){
  if(![FORMAT,SEALED].includes(envelope?.format)||typeof envelope.ciphertext!=='string'||envelope.ciphertext.length>5*1024*1024)throw Error('Unsupported or oversized WayMark backup');
  const material=materialFor(envelope,keyFile);
  try{
    const iv=Buffer.from(envelope.iv,'base64'), ct=Buffer.from(envelope.ciphertext,'base64');
    if(iv.length!==12||ct.length<17||material.length!==32)throw Error('Invalid backup envelope');
    const decipher=createDecipheriv('aes-256-gcm',material,iv);decipher.setAAD(Buffer.from(envelope.format));decipher.setAuthTag(ct.subarray(-16));
    const gz=Buffer.concat([decipher.update(ct.subarray(0,-16)),decipher.final()]);
    const snapshot=JSON.parse(gunzipSync(gz,{maxOutputLength:3*1024*1024}).toString('utf8'));
    if(snapshot?.format!==FORMAT||!Array.isArray(snapshot.migrations)||!snapshot.tables)throw Error('Invalid backup contents');
    return snapshot;
  }finally{material.fill(0);}
}
export async function restoreBackup(snapshot,path){
  const migrations=(await readdir(migrationDir)).filter(n=>/^\d{4}_[a-z\d_]+\.sql$/.test(n)).sort();
  if(!snapshot.migrations.length||!snapshot.migrations.every((n,i)=>n===migrations[i]))throw Error('Use a WayMark checkout containing all snapshot migrations');
  const f=await open(path,'wx',0o600);await f.close();
  let db;
  try{
    db=new DatabaseSync(path);
    db.exec('PRAGMA foreign_keys=ON;BEGIN IMMEDIATE');
    db.exec('CREATE TABLE d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE,applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)');
    for(const name of snapshot.migrations){db.exec(await readFile(new URL(name,migrationDir),'utf8'));db.prepare('INSERT INTO d1_migrations(name) VALUES(?)').run(name);}
    for(const [table,cols] of Object.entries(backupFields)){
      const rows=snapshot.tables[table];if(!Array.isArray(rows))throw Error(`Missing restore table: ${table}`);
      db.exec(`DELETE FROM ${table}`);
      const insert=db.prepare(`INSERT INTO ${table}(${cols.join(',')}) VALUES(${cols.map(()=>'?').join(',')})`);
      for(const row of rows){if(!cols.every(k=>typeof row[k]==='string'||Number.isSafeInteger(row[k])))throw Error(`Invalid restore row: ${table}`);insert.run(...cols.map(k=>row[k]));}
    }
    db.exec('COMMIT');
    if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Restored SQLite integrity check failed');
    return Object.fromEntries(Object.keys(backupFields).map(t=>[t,db.prepare(`SELECT count(*) AS n FROM ${t}`).get().n]));
  }catch(err){db?.close();db=null;await unlink(path);throw err;}finally{db?.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [input,key,out]=process.argv.slice(2);
  if(!input||!key||!out)throw Error('Usage: node scripts/restore-backup.mjs BACKUP.json PRIVATE-KEY.pem NEW.sqlite');
  const restored=await restoreBackup(decryptBackup(JSON.parse(await readFile(input,'utf8')),await readFile(key)),out);
  console.log('Restored rows:',restored);
}
