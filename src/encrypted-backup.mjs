export const BACKUP_CRON='*/5 * * * *';
const LEASE_SECONDS=240;
// 1970-01-03 02:20 UTC was a Saturday. A missed boundary retries on the next tick.
export const backupWeek=stamp=>Math.floor((stamp-181200)/604800);
const now=()=>Math.floor(Date.now()/1000);
const FORMAT='waymark-backup-v1', SEALED='waymark-backup-v2';
const AAD=new TextEncoder().encode(SEALED);
const DOMAIN=new TextEncoder().encode('WayMark X25519 backup key');
const MAX_SNAPSHOT=3*1024*1024;
export const backupFields={
  bookmarks:'id title url description group_name tags_json visibility pinned created_at updated_at private_note alternate_json card_size display_order check_enabled'.split(' '),
  group_grants:'provider group_name kind value'.split(' '),
  read_later:'id url title created_at'.split(' '),
  runtime_settings:'id revision oidc_generation overrides'.split(' ')
};
const maxRows={bookmarks:1000,group_grants:2000,read_later:200,runtime_settings:1};
const ordered={bookmarks:'id',group_grants:'provider,group_name,kind,value',read_later:'id',runtime_settings:'id'};
function base64(bytes){
  let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text);
}
function decode(text){return Uint8Array.from(atob(text),x=>x.charCodeAt(0));}
async function readSnapshot(db,stamp,lease){
  const entries=Object.entries(backupFields);
  const result=await db.batch([
    db.prepare('SELECT name FROM d1_migrations ORDER BY name'),
    ...entries.map(([table,cols])=>db.prepare(`SELECT ${cols.join(',')} FROM ${table} ORDER BY ${ordered[table]} LIMIT ${maxRows[table]+1}`)),
    ...(lease?[db.prepare('SELECT pending_token,heartbeat_week,instance_id FROM backup_pending WHERE id=1 AND lease_token=?').bind(lease)]:[])
  ]);
  const state=lease?result.at(-1).results[0]:null;
  if(lease&&!state)return null;
  const tables={};
  for(const [i,[key]] of entries.entries()){
    tables[key]=result[i+1].results;if(tables[key].length>maxRows[key])throw Error('WayMark backup data exceeds supported limits');
  }
  const snapshot={format:FORMAT,createdAt:new Date(stamp*1000).toISOString(),migrations:result[0].results.map(x=>x.name),tables};
  return {snapshot,state};
}
export async function durableSnapshot(db,stamp){return (await readSnapshot(db,stamp)).snapshot;}
export async function encryptBackup(snapshot,spki){
  const bytes=new TextEncoder().encode(JSON.stringify(snapshot));
  if(bytes.byteLength>MAX_SNAPSHOT)throw Error('WayMark backup exceeds supported size');
  const params={name:'X25519'};
  const publicKey=await crypto.subtle.importKey('spki',decode(spki),params,false,[]);
  const ephemeral=await crypto.subtle.generateKey(params,false,['deriveBits']);
  const salt=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
  const secret=new Uint8Array(await crypto.subtle.deriveBits({name:'X25519',public:publicKey},ephemeral.privateKey,256));
  try{
    const material=await crypto.subtle.importKey('raw',secret,'HKDF',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:DOMAIN},material,{name:'AES-GCM',length:256},false,['encrypt']);
    const [gzip,exchange]=await Promise.all([
      new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(),
      crypto.subtle.exportKey('spki',ephemeral.publicKey)
    ]);
    const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD},key,gzip);
    return {format:SEALED,ephemeral:base64(new Uint8Array(exchange)),salt:base64(salt),iv:base64(iv),ciphertext:base64(new Uint8Array(ciphertext))};
  }finally{secret.fill(0);}
}

const encryptedFile='waymark-latest.json', metadataFile='waymark-status.json';
export async function pushScheduledBackup(env,stamp,request=fetch){
  const gist=env.WAYMARK_BACKUP_GIST_ID,owner=env.WAYMARK_BACKUP_GIST_OWNER,token=env.WAYMARK_BACKUP_TOKEN,spki=env.WAYMARK_BACKUP_PUBLIC_KEY;
  if(!gist&&!owner&&!token&&!spki)return {status:'disabled'};
  if(typeof gist!=='string'||!/^([a-f0-9]{20,40})$/i.test(gist)||typeof owner!=='string'||!/^[-a-z\d]{1,39}$/i.test(owner)||!token||!spki)throw Error('WayMark backup configuration incomplete');
  const lease=crypto.randomUUID(), time=now(),db=env.DB,week=backupWeek(stamp);
  const claim=await db.prepare(`UPDATE backup_pending SET lease_token=?,lease_until=?
    WHERE id=1 AND (pending_token IS NOT NULL OR heartbeat_week<?) AND (lease_until IS NULL OR lease_until<=?) RETURNING id`).bind(lease,time+LEASE_SECONDS,week,time).first();
  if(!claim)return {status:'skipped'};
  let published=false, pending=null, heartbeat=null;
  try{
    const current=await readSnapshot(db,stamp,lease);
    if(!current)return {status:'skipped'};
    const {snapshot,state}=current;
    pending=state.pending_token;
    heartbeat=state.heartbeat_week<week?week:null;
    if(!pending&&heartbeat===null)return {status:'skipped'};
    const material=new TextEncoder().encode(JSON.stringify([state.instance_id,pending,heartbeat]));
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',material));
    const marker=Array.from(digest.slice(0,16),v=>v.toString(16).padStart(2,'0')).join('');
    const api=new URL(`https://api.github.com/gists/${gist}`);
    const headers={accept:'application/vnd.github+json',authorization:`Bearer ${token}`,'user-agent':'WayMark encrypted backup','x-github-api-version':'2022-11-28'};
    const r=await request(api,{headers,redirect:'manual',signal:AbortSignal.timeout(5000)});
    if(!r.ok){await r.body?.cancel();throw Error('Cannot verify the configured GitHub Gist');}
    const info=await r.json();
    if(info.id!==gist||info.owner?.login?.toLowerCase()!==owner.toLowerCase()||info.public!==false)throw Error('WayMark backups require the configured owner’s secret Gist');
    if(info.files?.[encryptedFile]&&info.files?.[metadataFile]?.content){
      try{
        const metadata=JSON.parse(info.files[metadataFile].content);
        if(metadata.format===SEALED&&metadata.marker===marker){published=true;return {status:'already'};}
      }catch{}
    }
    const encrypted=await encryptBackup(snapshot,spki),date=snapshot.createdAt.slice(0,10);
    // Opaque marker provides idempotence if GitHub applied a PATCH whose response was lost.
    // It contains no information about what or how many records changed.
    const body=JSON.stringify({files:{
      [encryptedFile]:{content:JSON.stringify(encrypted)+'\n'},
      [metadataFile]:{content:JSON.stringify({format:SEALED,date,marker})+'\n'}
    }});
    if(!await db.prepare('SELECT 1 FROM backup_pending WHERE id=1 AND lease_token=? AND lease_until>?').bind(lease,now()).first())return {status:'skipped'};
    const write=await request(api,{method:'PATCH',headers:{...headers,'content-type':'application/json'},redirect:'manual',signal:AbortSignal.timeout(9000),body});
    if(write.status!==200){await write.body?.cancel();throw Error('GitHub did not accept the encrypted WayMark Gist backup');}
    published=true;await write.body?.cancel();
    return {status:'written',date};
  }finally{
    // A concurrent durable edit replaces the marker and remains pending for the next tick.
    await db.prepare(`UPDATE backup_pending SET lease_token=NULL,lease_until=NULL,
      pending_token=CASE WHEN pending_token=? THEN NULL ELSE pending_token END,
      changed_at=CASE WHEN pending_token=? THEN NULL ELSE changed_at END,
      heartbeat_week=MAX(heartbeat_week,COALESCE(?,heartbeat_week))
      WHERE id=1 AND lease_token=?`).bind(published?pending:null,published?pending:null,published?heartbeat:null,lease).run();
  }
}
