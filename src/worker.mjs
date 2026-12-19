import {BACKUP_CRON,pushScheduledBackup} from './encrypted-backup.mjs';
import {archiveHref} from './wayback.mjs';
import {AUDIT_WEEK,LINK_AUDIT_CRON,runLinkAudit,linkAuditReport} from './weekly-link-audit.mjs';
import {sharedDraft} from '../public/shared-link.js';
import {initialPage} from './initial-page.mjs';
import {targetURL,updateIndicators,checkBookmarkNow,refreshBookmarkIcon,ICON_REFRESH_CRON,MAX_PROBES,STALE_AFTER} from './link-indicators.mjs';
import {claimsList,grantMatch} from './access.mjs';
import {allowLoginAttempt} from './login-limit.mjs';
import {handleOIDC,oidcSettings,oidcIdentityKey} from './oidc.mjs';
import {readSettings,effectiveEnv,describeSettings,changeSettings,saveSettings,oidcKeys,modes,queryName} from './runtime-settings.mjs';
const oidcGeneration=Symbol('oidcGeneration');
const encoder = new TextEncoder();
const SESSION = '__Host-waymark';
const MAX_AGE = 43200;
const VIEWER_AGE = 1800;
const providerKey=async config=>asHex(await sha(JSON.stringify([config.issuer,config.clientId])));
const viewerDigest=async (config,host,token)=>asHex(await sha(`viewer:${oidcIdentityKey(config)}:${config.generation}:${host}:${token}`));
const MAX_BOOKMARKS = 1000;
// Keep a complete exported backup small enough to import again, even with JSON escaping.
const MAX_CATALOG_BYTES = 450000;
const storedBytes="length(CAST(title||url||description||group_name||tags_json||visibility||card_size||private_note||alternate_json AS BLOB))";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const seedId = /^seed-[a-z]+$/;
const adminVerifier = /^[a-f\d]{32}\.[a-f\d]{64}$/;
const security = {
  'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
  'X-Frame-Options':'DENY', 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; manifest-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'Strict-Transport-Security':'max-age=31536000'
};
class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, message) => { throw new Problem(status, message); };
function json(data, status = 200, headers = {}) {
  return Response.json(data, {status, headers:{...security, 'Cache-Control':'private, no-store', ...headers}});
}
const asHex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const randomHex = n => asHex(crypto.getRandomValues(new Uint8Array(n)));
async function sha(value) { return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))); }
function equals(left, right) {
  let diff = left.length ^ right.length;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ (right[i] ?? 0);
  return diff === 0;
}
const epoch = () => Math.floor(Date.now()/1000);
const cookie = (secret, age) => `${SESSION}=${secret}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
const oidcConfigDigest=async config=>asHex(await sha(`configuration:${oidcIdentityKey(config)}:${config.origin}${config.generation?`:page:${config.generation}`:''}`));
const queryParam=(value,fallback)=>typeof value==='string'&&queryName.test(value)?value:fallback;
const passwordFormParam=env=>queryParam(env.PASSWORD_LOGIN_QUERY_PARAM,'login');
function passwordURLParam(env){
  const form=passwordFormParam(env);
  const fallback=form==='key'?'password':'key';
  const param=queryParam(env.PASSWORD_URL_LOGIN_QUERY_PARAM,fallback);
  return param===form||param==='sso'?fallback:param;
}
function loginLabel(env){
  const v=typeof env.OIDC_LABEL==='string'?env.OIDC_LABEL.trim():'';
  return v&&v.length<=48&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v)?v:'SSO 登录';
}
const requestedMode=env=>modes.includes(env.PASSWORD_LOGIN_MODE)?env.PASSWORD_LOGIN_MODE:env.PASSWORD_LOGIN_DISABLED==='true'?'off':'visible';
async function loginOptions(env,url){
  const sso=oidcSettings(env,url.origin,env[oidcGeneration]);
  const configured=adminVerifier.test(env.ADMIN_VERIFIER??'');
  const mode=requestedMode(env);
  let effective='visible';
  if(configured&&mode!=='visible'&&sso){
    const digest=await oidcConfigDigest(sso);
    if(await env.DB.prepare('SELECT 1 FROM oidc_verified_origins WHERE configuration_digest=?').bind(digest).first())effective=mode;
  }
  // The emergency URL controls new form sign-ins, not existing sessions.
  const passwordSession=configured&&effective!=='off';
  const password=passwordSession&&(effective==='visible'||url.searchParams.get(passwordFormParam(env))==='password');
  const passwordURL=passwordSession&&env.PASSWORD_URL_LOGIN_ENABLED==='true';
  return {sso,password,passwordSession,passwordURL,effectiveMode:effective,label:loginLabel(env)};
}
async function sessionDigest(request, env, options=null, optionsForRevocation=false) {
  const match = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-waymark=([sv]\.)?([a-f\d]{64})(?:;|$)/);
  if(!match)return null;
  const url=new URL(request.url);
  if(match[1]){
    const config=options?options.sso:oidcSettings(env,url.origin,env[oidcGeneration]);
    return !config?null:match[1]==='v.'?viewerDigest(config,url.host,match[2]):asHex(await sha(`oidc:${oidcIdentityKey(config)}:${url.host}:${match[2]}`));
  }
  if(!adminVerifier.test(env.ADMIN_VERIFIER ?? '')||(!optionsForRevocation&&!(options??await loginOptions(env,url)).passwordSession))return null;
  return asHex(await sha(`${env.ADMIN_VERIFIER}:${url.host}:${match[2]}`));
}
async function createSession(env,url,config=null,identity=null){
  if(identity){
    const token=randomHex(32);
    const digest=await viewerDigest(config,url.host,token), stamp=epoch();
    const groups=JSON.stringify(identity.groups);
    const result=await env.DB.prepare(`INSERT INTO sessions (digest,expires_at,viewer_sub,viewer_groups)
      SELECT ?,?,?,? WHERE (SELECT oidc_generation FROM runtime_settings WHERE id=1)=? AND EXISTS (SELECT 1 FROM group_grants WHERE ${grantMatch})`).bind(digest,stamp+VIEWER_AGE,identity.sub,groups,config.generation,await providerKey(config),identity.sub,groups).run();
    return result.meta.changes?cookie(`v.${token}`,VIEWER_AGE):null;
  }
  const token=randomHex(32), stamp=epoch();
  const digest=asHex(await sha(config?`oidc:${oidcIdentityKey(config)}:${url.host}:${token}`:`${env.ADMIN_VERIFIER}:${url.host}:${token}`));
  const statements=[env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(stamp)];
  if(config){
    const current='WHERE (SELECT oidc_generation FROM runtime_settings WHERE id=1)=?';
    statements.push(
      env.DB.prepare(`INSERT INTO sessions (digest,expires_at) SELECT ?,? ${current}`).bind(digest,stamp+MAX_AGE,config.generation),
      env.DB.prepare(`INSERT INTO oidc_verified_origins (configuration_digest,verified_at) SELECT ?,? ${current} ON CONFLICT(configuration_digest) DO UPDATE SET verified_at=excluded.verified_at`).bind(await oidcConfigDigest(config),stamp,config.generation)
    );
  }else statements.push(env.DB.prepare('INSERT INTO sessions (digest,expires_at) VALUES (?,?)').bind(digest,stamp+MAX_AGE));
  const [,created]=await env.DB.batch(statements);
  if(!created.meta.changes)throw new Error('SSO settings changed during sign-in');
  return cookie(config?`s.${token}`:token,MAX_AGE);
}
async function authenticated(request, env,options=null) {
  const digest = await sessionDigest(request, env, options);
  return !!digest && !!(await env.DB.prepare('SELECT 1 FROM sessions WHERE digest = ? AND expires_at > ? AND viewer_sub IS NULL').bind(digest, epoch()).first());
}
async function viewerSession(request,env,options){
  if(!options.sso||!/(?:^|;\s*)__Host-waymark=v\./.test(request.headers.get('Cookie')||''))return null;
  const digest=await sessionDigest(request,env,options);
  return digest&&env.DB.prepare('SELECT viewer_sub,viewer_groups FROM sessions WHERE digest=? AND expires_at>? AND viewer_sub IS NOT NULL').bind(digest,epoch()).first();
}
async function readJSON(req, max = 16000) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type') || '')) fail(415,'请使用 JSON。');
  if (Number(req.headers.get('content-length')) > max) fail(413, '提交内容太大。');
  const reader = req.body?.getReader();
  if (!reader) fail(400, '请求缺少内容。');
  let length = 0, text = '';
  const decode = new TextDecoder('utf-8', {fatal:true});
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      if ((length += value.byteLength) > max) { await reader.cancel(); fail(413, '提交内容太大。'); }
      text += decode.decode(value,{stream:true});
    }
    const obj = JSON.parse(text + decode.decode());
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error();
    return obj;
  } catch (err) { if (err instanceof Problem) throw err; fail(400, '请求格式不正确。'); }
}
function field(value, label, max, required=false) {
  if (typeof value !== 'string') fail(422, `${label}格式不正确。`);
  const clean = value.trim().normalize('NFC');
  if ((required && !clean) || clean.length > max || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(clean)) fail(422, `${label}无效，最多 ${max} 个字符。`);
  return clean;
}
function validate(body) {
  const title = field(body.title, '名称', 90, true);
  const description = field(body.description ?? '', '简介', 250);
  const group = field(body.group, '分组', 40, true);
  const normalizedURL = parseURL(body.url);
  if (!['public','private'].includes(body.visibility)) fail(422, '请选择公开或私密。');
  if (!Array.isArray(body.tags) || body.tags.length > 10) fail(422, '每条书签最多 10 个标签。');
  const tagMap = new Map();
  for (const input of body.tags) {
    const tag = field(input, '标签', 24, true);
    if (!tagMap.has(tag.toLowerCase())) tagMap.set(tag.toLowerCase(), tag);
  }
  if (typeof body.pinned !== 'boolean') fail(422, '置顶状态无效。');
  const size = body.size ?? 'normal';
  if (!['compact','normal','featured'].includes(size)) fail(422,'请选择有效的卡片尺寸。');
  if(body.note!==undefined && typeof body.note!=='string')fail(422,'私密备注格式无效。');
  const note = body.note?.trim().replace(/\r\n?/g, '\n') || '';
  if (note.length > 1200 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(note)) fail(422,'私密备注无效，最多 1200 个字符。');
  const variants = body.alternates ?? [];
  if (!Array.isArray(variants) || variants.length > 3) fail(422,'每张卡最多有 3 个备用网址。');
  const modes = new Set();
  const alternates = variants.map(a=>{
    if (!a || typeof a !== 'object' || !['home','vpn','other'].includes(a.mode) || modes.has(a.mode)) fail(422,'备用网址类型不能重复。');
    modes.add(a.mode);
    return {mode:a.mode,label:field(a.label,'备用网址名称',32,true),url:parseURL(a.url)};
  });
  return [title, normalizedURL, description, group, JSON.stringify([...tagMap.values()]), body.visibility, +body.pinned, size, note, JSON.stringify(alternates)];
}
function parseURL(input){
  const raw = field(input, '链接', 2000, true);
  const parsed = URL.canParse(raw) ? new URL(raw) : null;
  if (!/^https?:\/\//i.test(raw) || !parsed || !['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.href.length > 2000) fail(422, '请输入完整的 HTTP 或 HTTPS 地址，不要在地址中填写账号或密码。');
  return parsed.href;
}
function checkSetting(body){
  if(body.statusEnabled===undefined)return null;
  if(typeof body.statusEnabled!=='boolean')fail(422,'在线检查开关无效。');
  if(body.statusEnabled&&!targetURL(body.url))fail(422,'在线检查只支持不用自定义端口的公网 HTTPS 域名。');
  return +body.statusEnabled;
}
const baseColumns = 'id,title,url,description,group_name,tags_json,visibility,pinned,card_size';
const sort = 'group_name COLLATE NOCASE,display_order,title COLLATE NOCASE,id';
function represent(row,owner=false) {
  const data={id:row.id,title:row.title,url:row.url,description:row.description,group:row.group_name,tags:JSON.parse(row.tags_json),visibility:row.visibility,pinned:!!row.pinned,size:row.card_size};
  if(owner){data.note=row.private_note;data.alternates=JSON.parse(row.alternate_json);}
  return data;
}
async function importPlan(input,env){
  if (!input.data || input.data.format!=='waymark-bookmarks' || input.data.version!==1 || !Array.isArray(input.data.bookmarks) || input.data.bookmarks.length>MAX_BOOKMARKS || typeof input.preservePublic!=='boolean') fail(422,'仅支持路标版本 1 JSON，且不超过 1000 条。');
  const {results}=await env.DB.prepare(`SELECT url,${storedBytes} AS bytes FROM bookmarks LIMIT ${MAX_BOOKMARKS}`).all();
  const seen=new Set(results.map(x=>x.url));
  const rows=[], invalid=[], duplicates=[];
  for (const [index,raw] of input.data.bookmarks.entries()){
    if (!raw || typeof raw!=='object' || Array.isArray(raw)){invalid.push({row:index+1,error:'条目格式不正确。'});continue;}
    try{
      const v=validate({...raw,visibility:input.preservePublic?raw.visibility:'private'});
      if (seen.has(v[1])) {duplicates.push(index+1);continue;}
      seen.add(v[1]); rows.push({index:index+1,value:v});
    }catch(err){if(!(err instanceof Problem))throw err;invalid.push({row:index+1,error:err.message});}
  }
  if(results.length+rows.length>MAX_BOOKMARKS)fail(409,'导入后会超过书签上限，未写入。');
  if(results.reduce((n,row)=>n+row.bytes,0)+rows.reduce((n,row)=>n+byteLen(row.value),0)>MAX_CATALOG_BYTES)fail(409,'导入后会超过目录容量上限，未写入。');
  const stamp=asHex(await sha(JSON.stringify({rows,invalid,duplicates})));
  return {rows,invalid,duplicates,stamp};
}
function byteLen(values){return encoder.encode(values.filter(x=>typeof x==='string').join('')).length;}
const loginRequired = async (request,env)=>{if(!await authenticated(request,env))fail(401,'请先登录。');};
async function importAction(request,env,path){
  await loginRequired(request,env);
  const input=await readJSON(request, 1500000);
  const plan=await importPlan(input,env);
  const summary={stamp:plan.stamp,accepted:plan.rows.length,invalid:plan.invalid,duplicates:plan.duplicates,items:plan.rows.slice(0,12).map(({index,value:v})=>({row:index,title:v[0],group:v[3],visibility:v[5]}))};
  if(path.endsWith('/preview'))return json(summary);
  if(input.stamp!==plan.stamp)fail(409,'目录或导入内容已变化，请重新预览。');
  if(plan.invalid.length)fail(422,'文件内有错误条目，请修正后重新预览。');
  if(!plan.rows.length)return json({...summary,added:0});
  const payload=JSON.stringify(plan.rows.map(r=>[crypto.randomUUID(),...r.value]));
  const byteDelta=plan.rows.reduce((sum,r)=>sum+byteLen(r.value),0);
  const now=epoch();
  const result=await env.DB.prepare(`WITH incoming AS MATERIALIZED (
    SELECT CAST(key AS INTEGER) AS idx,value AS v,json_extract(value,'$[2]') AS url FROM json_each(?)
  ), room AS MATERIALIZED (SELECT count(*) AS used,COALESCE(sum(${storedBytes}),0) AS bytes FROM bookmarks)
  INSERT INTO bookmarks (id,title,url,description,group_name,tags_json,visibility,pinned,card_size,private_note,alternate_json,display_order,created_at,updated_at)
  SELECT json_extract(v,'$[0]'),json_extract(v,'$[1]'),url,json_extract(v,'$[3]'),json_extract(v,'$[4]'),json_extract(v,'$[5]'),json_extract(v,'$[6]'),json_extract(v,'$[7]'),json_extract(v,'$[8]'),json_extract(v,'$[9]'),json_extract(v,'$[10]'),COALESCE((SELECT max(display_order) FROM bookmarks),0)+(idx+1)*10,?,?
  FROM incoming WHERE (SELECT used FROM room)+(SELECT count(*) FROM incoming)<=${MAX_BOOKMARKS} AND (SELECT bytes FROM room)+?<=${MAX_CATALOG_BYTES} AND NOT EXISTS (SELECT 1 FROM bookmarks AS b JOIN incoming AS i ON b.url=i.url) RETURNING id`).bind(payload,now,now,byteDelta).all();
  // D1 change metrics can include trigger writes; count the bookmark rows themselves.
  if(result.results.length!==plan.rows.length)fail(409,'目录已变化或达到容量上限，未导入任何条目。');
  return json({...summary,added:result.results.length});
}
function validId(id){return typeof id==='string' && (uuid.test(id)||seedId.test(id));}
async function move(request,env){
  await loginRequired(request,env);
  const {id,beforeId,group:rawGroup}=await readJSON(request);
  const group=field(rawGroup,'目标分组',40,true);
  if(!validId(id) || (beforeId!==null && (!validId(beforeId) || id===beforeId))) fail(422,'书签位置无效。');
  const result=await env.DB.prepare(`WITH candidate AS MATERIALIZED (SELECT id FROM bookmarks WHERE id=?1),
  candidates AS MATERIALIZED (SELECT id,row_number() OVER (ORDER BY display_order,title COLLATE NOCASE,id) AS pos FROM bookmarks WHERE group_name=?2 AND id<>?1),
  stack AS MATERIALIZED (SELECT id,pos*2 AS seq FROM candidates UNION ALL SELECT id,COALESCE((SELECT pos*2-1 FROM candidates WHERE id=?3),(SELECT count(*)*2+1 FROM candidates)) FROM candidate WHERE ?3 IS NULL OR EXISTS(SELECT 1 FROM candidates WHERE id=?3)),
  placed AS MATERIALIZED (SELECT id,row_number() OVER (ORDER BY seq)*10 AS pos FROM stack WHERE EXISTS(SELECT 1 FROM candidate) AND (?3 IS NULL OR EXISTS(SELECT 1 FROM candidates WHERE id=?3)))
  UPDATE bookmarks SET group_name=?2,display_order=(SELECT pos FROM placed WHERE placed.id=bookmarks.id),updated_at=?4 WHERE id IN (SELECT id FROM placed)`).bind(id,group,beforeId,epoch()).run();
  if(!result.meta.changes)fail(409,'位置已变化，请刷新后再试。');
  return json({id});
}
async function adminSettings(request,env,url,settings){
  await loginRequired(request,env);
  if(request.method==='GET'){
    const options=await loginOptions(env,url);
    return json({...describeSettings(env,settings,{
      OIDC_LABEL:options.label,
      PASSWORD_LOGIN_MODE:requestedMode(env),
      PASSWORD_LOGIN_QUERY_PARAM:passwordFormParam(env),
      PASSWORD_URL_LOGIN_ENABLED:env.PASSWORD_URL_LOGIN_ENABLED==='true'?'true':'false',
      PASSWORD_URL_LOGIN_QUERY_PARAM:passwordURLParam(env)
    }),effectivePasswordMode:options.effectiveMode});
  }
  const {revision,changes}=await readJSON(request,65536);
  if(revision!==settings.revision)fail(409,'设置已被其他窗口更新，请重新打开设置后再试。');
  const {next,changed}=changeSettings(env,settings.overrides,changes,fail);
  if(!changed.length)return json({saved:true,reverify:false});
  const bumpOIDC=changed.some(k=>oidcKeys.includes(k));
  if(!adminVerifier.test(env.ADMIN_VERIFIER??'')&&changed.some(k=>oidcKeys.includes(k)&&k!=='OIDC_LABEL'))fail(422,'修改单点登录前，请先在 Worker 中设置 ADMIN_VERIFIER，保留管理密码作为恢复入口。');
  const result=await saveSettings(env.DB,settings,next,bumpOIDC);
  if(!result.meta.changes)fail(409,'设置已被其他窗口更新，请重新打开设置后再试。');
  return json({saved:true,reverify:bumpOIDC});
}
async function groupAccess(request,env,url){
  await loginRequired(request,env);
  const config=oidcSettings(env,url.origin,env[oidcGeneration]);
  if(!config)return request.method==='GET'?json({available:false,groups:[],grants:[]}):fail(409,'请先在当前网址配置有效的 SSO。');
  const provider=await providerKey(config);
  if(request.method==='GET'){
    const [{results:groups},{results:grants}]=await env.DB.batch([
      env.DB.prepare('SELECT DISTINCT group_name AS name FROM bookmarks ORDER BY name'),
      env.DB.prepare('SELECT group_name AS name, kind, value FROM group_grants WHERE provider=? ORDER BY name,kind,value').bind(provider)
    ]);
    return json({available:true,groups:groups.map(g=>g.name),grants});
  }
  const input=await readJSON(request,60000);
  const name=field(input.name,'分组',40,true), subs=claimsList(input.subs,50), groups=claimsList(input.groups,50);
  if(!subs||!groups)fail(422,'每类最多 50 项，请填写有效的 sub 或群组名称。');
  const payload=JSON.stringify([...subs.map(v=>['sub',v]),...groups.map(v=>['group',v])]);
  // The policy change is atomic. Empty input removes all grants for the group.
  await env.DB.batch([
    env.DB.prepare('DELETE FROM group_grants WHERE provider=? AND group_name=?').bind(provider,name),
    env.DB.prepare(`INSERT INTO group_grants(provider,group_name,kind,value)
      SELECT ?,?,json_extract(value,'$[0]'),json_extract(value,'$[1]') FROM json_each(?) WHERE EXISTS(SELECT 1 FROM bookmarks WHERE group_name=?)`).bind(provider,name,payload,name)
  ]);
  return json({saved:true});
}
async function readLater(request,env,path){
  await loginRequired(request,env);
  if(path==='/api/read-later'&&request.method==='GET'){
    const {results}=await env.DB.prepare('SELECT id,url,title,created_at FROM read_later ORDER BY created_at DESC,rowid DESC LIMIT 200').all();
    return json({items:results});
  }
  if(path==='/api/read-later'&&request.method==='POST'){
    const input=await readJSON(request);
    const url=parseURL(input.url), title=field(input.title||'', '名称',90)||new URL(url).hostname;
    const existing=await env.DB.prepare('SELECT id FROM read_later WHERE url=?').bind(url).first();
    if(existing)return json({id:existing.id,already:true});
    const id=crypto.randomUUID();
    const result=await env.DB.prepare('INSERT INTO read_later (id,url,title,created_at) SELECT ?,?,?,? WHERE (SELECT count(*) FROM read_later)<200 ON CONFLICT(url) DO NOTHING').bind(id,url,title,epoch()).run();
    if(!result.meta.changes){
      const raced=await env.DB.prepare('SELECT id FROM read_later WHERE url=?').bind(url).first();
      if(raced)return json({id:raced.id,already:true});
      fail(409,'稍后读最多保留 200 条，请先删除已读链接。');
    }
    return json({id},201);
  }
  const id=path.slice('/api/read-later/'.length);
  if(request.method==='DELETE'&&uuid.test(id)){
    const result=await env.DB.prepare('DELETE FROM read_later WHERE id=?').bind(id).run();
    if(result.meta.changes)return json({id});
  }
  fail(404,'没有找到这条稍后读链接。');
}
async function favicon(request,env,id){
  if(!validId(id))fail(404,'没有图标。');
  const row=await env.DB.prepare("SELECT url FROM bookmarks WHERE id=? AND visibility='public'").bind(id).first();
  const url=targetURL(row?.url);
  if(!url)fail(404,'没有图标。');
  const icon=await env.DB.prepare('SELECT mime,bytes FROM favicon_cache WHERE origin=? AND mime IS NOT NULL').bind(url.origin).first();
  if(!icon?.bytes)fail(404,'没有图标。');
  const bytes=Uint8Array.from(icon.bytes),etag=`"${asHex(await sha(bytes))}"`;
  const headers={...security,'Content-Type':icon.mime,'Content-Security-Policy':"sandbox; default-src 'none'; base-uri 'none'; frame-ancestors 'none'",'Cache-Control':'private, no-cache','Cross-Origin-Resource-Policy':'same-origin',ETag:etag};
  const tags=(request.headers.get('If-None-Match')||'').split(',').map(t=>t.trim().replace(/^W\//,''));
  if(tags.includes('*')||tags.includes(etag))return new Response(null,{status:304,headers});
  return new Response(request.method==='HEAD'?null:bytes,{headers});
}
async function refreshFavicon(request,env,id){
  await loginRequired(request,env);
  if(!validId(id))fail(404,'没有找到这条书签。');
  const row=await env.DB.prepare("SELECT id,url FROM bookmarks WHERE id=? AND visibility='public'").bind(id).first();
  if(!row)fail(404,'没有找到这条公开书签。');
  const link=targetURL(row.url);
  if(!link)fail(422,'只有公网 HTTPS 书签支持刷新图标。');
  const {status,bytes}=await refreshBookmarkIcon(env.DB,row,link.origin);
  if(status==='conflict')fail(409,'这条书签已更改，请重试。');
  return json({status,...(bytes?{version:asHex(await sha(bytes))}:{})});
}
async function bookmarkCatalog(request,env,url,{publicOnly=false}={}){
  const options=await loginOptions(env,url);
  const owner = !publicOnly&&await authenticated(request, env, options);
  const columns = `${baseColumns},check_enabled${owner?',private_note,alternate_json':''}`;
  const viewer=publicOnly||owner?null:await viewerSession(request,env,options);
  const filter=owner?'':`WHERE visibility='public'${viewer?` OR group_name IN (SELECT group_name FROM group_grants WHERE ${grantMatch})`:''}`;
  let statement=env.DB.prepare(`SELECT ${columns} FROM bookmarks ${filter} ORDER BY ${sort} LIMIT ${MAX_BOOKMARKS}`);
  if(viewer)statement=statement.bind(await providerKey(options.sso),viewer.viewer_sub,viewer.viewer_groups);
  const [{results},{results:cached},{results:health},{results:archives}]=await env.DB.batch([
    statement, env.DB.prepare('SELECT origin FROM favicon_cache WHERE mime IS NOT NULL'),
    env.DB.prepare('SELECT bookmark_id,target,status FROM bookmark_health WHERE checked_at>=?').bind(epoch()-STALE_AFTER),
    env.DB.prepare("SELECT bookmark_id,target,archive_url FROM weekly_link_audit WHERE checked_at>? AND status='down' AND archive_url IS NOT NULL").bind(epoch()-AUDIT_WEEK)
  ]);
  const icons=new Set(cached.map(x=>x.origin)), checks=new Map(health.map(x=>[x.bookmark_id,x]));
  const snapshots=new Map(archives.map(x=>[x.bookmark_id,x]));
  const bookmarks=results.map(row=>{
    const out=represent(row,owner), link=targetURL(row.url);
    if(row.visibility==='public'&&link){
      const snapshot=snapshots.get(row.id);
      if(snapshot?.target===link.href){
        const archive=archiveHref(row.url,snapshot.archive_url);
        if(archive)out.archive=archive;
      }
      if(icons.has(link.origin))out.favicon=`/api/favicon/${row.id}`;
      if(owner)out.faviconRefreshable=true;
    }
    if(row.check_enabled&&(owner||row.visibility==='public')){
      const health=checks.get(row.id);
      out.status=health?.target===link?.href&&health?.status?health.status:'pending';
      if(owner)out.statusEnabled=true;
    }
    return out;
  });
  const headers=!owner&&!viewer&&(request.headers.get('Cookie')||'').includes(`${SESSION}=`)?{'Set-Cookie':cookie('',0)}:{};
  return {data:{authenticated:owner,...(viewer?{viewer:true}:{}),bookmarks,ssoAvailable:!!options.sso,ssoLabel:options.label,passwordEnabled:options.password},headers};
}
async function api(request, env, url, settings) {
  const {method} = request;
  const path = url.pathname;
  if (method !== 'GET' && method !== 'HEAD' && request.headers.get('Origin') !== url.origin) fail(403, '请求来源无效。');
  if(path.startsWith('/api/favicon/')){
    const id=path.slice('/api/favicon/'.length);
    if(['GET','HEAD'].includes(method))return favicon(request,env,id);
    if(method==='POST')return refreshFavicon(request,env,id);
  }
  if(path==='/api/admin/link-audit'&&method==='GET'){await loginRequired(request,env);return json(await linkAuditReport(env.DB,epoch()));}
  if(path==='/api/admin/group-access'&&['GET','PUT'].includes(method))return groupAccess(request,env,url);
  if(path==='/api/read-later'||path.startsWith('/api/read-later/'))return readLater(request,env,path);
  if(path==='/api/admin/settings'&&['GET','PUT'].includes(method))return adminSettings(request,env,url,settings);
  if (path === '/api/login' && method === 'POST') {
    const options=await loginOptions(env,url);
    if(!options.password&&!options.passwordURL)fail(options.sso?403:503,options.sso?'当前没有启用这个密码登录入口。':'登录还未配置。');
    if (!await allowLoginAttempt(request,env,'password')) return json({error:'尝试次数过多，请稍后再试。'},429,{'Retry-After':'60'});
    const {password,fromURL}=await readJSON(request);
    if(!(fromURL===true?options.passwordURL:options.password))fail(403,'当前没有启用这个密码登录入口。');
    if (typeof password !== 'string' || password.length > 300) fail(401, '密码不正确。');
    const [salt,hex] = env.ADMIN_VERIFIER.split('.');
    const target = Uint8Array.from(hex.match(/../g), b => Number.parseInt(b,16));
    if (!equals(await sha(`${salt}:${password}`),target)) fail(401,'密码不正确。');
    return json({authenticated:true},200,{'Set-Cookie':await createSession(env,url)});
  }
  if (path === '/api/logout' && method === 'POST') {
    const digest = await sessionDigest(request,env,null,true);
    if (digest) await env.DB.prepare('DELETE FROM sessions WHERE digest = ?').bind(digest).run();
    return json({authenticated:false},200,{'Set-Cookie':cookie('',0)});
  }
  if(path==='/api/bookmarks'&&method==='GET'){
    const {data,headers}=await bookmarkCatalog(request,env,url);
    return json(data,200,{...headers,'Vary':'Cookie','CDN-Cache-Control':'no-store','Cloudflare-CDN-Cache-Control':'no-store'});
  }
  if (path==='/api/order' && method==='POST')return move(request,env);
  if (['/api/import/preview','/api/import/commit'].includes(path) && method==='POST')return importAction(request,env,path);
  if (path==='/api/export' && method==='GET'){
    await loginRequired(request,env);
    const full=url.searchParams.get('scope')==='owner';
    const {results}=await env.DB.prepare(`SELECT ${baseColumns}${full?',private_note,alternate_json':''} FROM bookmarks ${full?'':"WHERE visibility='public'"} ORDER BY ${sort} LIMIT ${MAX_BOOKMARKS}`).all();
    const snapshots=new Map(archives.map(x=>[x.bookmark_id,x]));
  const bookmarks=results.map(row=>{const {id,...data}=represent(row,full);return data;});
    return json({format:'waymark-bookmarks',version:1,scope:full?'owner':'public',bookmarks},200,{'Content-Disposition':`attachment; filename="waymark-${full?'backup':'public'}.json"`});
  }
  if (path === '/api/bookmarks' && method === 'POST') {
    if (!await authenticated(request,env)) fail(401,'请先登录。');
    const body=await readJSON(request), values=validate(body), check=checkSetting(body)??0;
    const id=crypto.randomUUID(), now=epoch(), source=body.sourceInbox??null;
    if(source!==null&&(typeof source!=='string'||!uuid.test(source)))fail(422,'稍后读链接无效。');
    const insert=env.DB.prepare(`INSERT INTO bookmarks (id,title,url,description,group_name,tags_json,visibility,pinned,card_size,private_note,alternate_json,created_at,updated_at,check_enabled,display_order) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,CASE WHEN ?=1 THEN COALESCE((SELECT min(display_order) FROM bookmarks WHERE group_name=?),10)-10 ELSE COALESCE((SELECT max(display_order) FROM bookmarks WHERE group_name=?),0)+10 END WHERE (SELECT count(*) FROM bookmarks)<${MAX_BOOKMARKS} AND (SELECT COALESCE(sum(${storedBytes}),0) FROM bookmarks)+?<=${MAX_CATALOG_BYTES} AND (?=0 OR (SELECT count(*) FROM bookmarks WHERE check_enabled=1)<${MAX_PROBES}) AND (? IS NULL OR (EXISTS(SELECT 1 FROM read_later WHERE id=?) AND NOT EXISTS(SELECT 1 FROM bookmarks WHERE url=?)))`).bind(id,...values,now,now,check,values[6],values[3],values[3],byteLen(values),check,source,source,values[1]);
    let result;
    if(source){
      [result]=await env.DB.batch([insert,env.DB.prepare('DELETE FROM read_later WHERE id=? AND EXISTS(SELECT 1 FROM bookmarks WHERE id=?)').bind(source,id)]);
    }else result=await insert.run();
    if(!result.meta.changes){
      if(source){
        if(!await env.DB.prepare('SELECT 1 FROM read_later WHERE id=?').bind(source).first())fail(404,'这条稍后读链接已不存在。');
        if(await env.DB.prepare('SELECT 1 FROM bookmarks WHERE url=?').bind(values[1]).first())fail(409,'已有相同网址的书签，未覆盖内容，也未移除稍后读链接。');
      }
      fail(409,'书签数量、存储容量或在线检查数已达到上限。');
    }
    if(check)await checkBookmarkNow(env.DB,id,values[1]).catch(()=>{}); // Cron retries if storing the result failed.
    return json({id},201);
  }
  if (path.startsWith('/api/bookmarks/') && ['PUT','DELETE'].includes(method)) {
    if (!await authenticated(request,env)) fail(401,'请先登录。');
    const id = path.slice('/api/bookmarks/'.length);
    if (!uuid.test(id) && !seedId.test(id)) fail(404,'没有找到这条书签。');
    let result;
    if (method === 'PUT') {
      const body=await readJSON(request), values=validate(body), check=checkSetting(body), target=targetURL(values[1]);
      const previous=check===0||!target?null:await env.DB.prepare('SELECT b.check_enabled,h.target AS last_target FROM bookmarks b LEFT JOIN bookmark_health h ON h.bookmark_id=b.id WHERE b.id=?').bind(id).first();
      result=await env.DB.prepare(`UPDATE bookmarks SET display_order=CASE WHEN ?=1 AND pinned=0 THEN COALESCE((SELECT min(display_order) FROM bookmarks WHERE group_name=?),10)-10 WHEN group_name<>? THEN COALESCE((SELECT max(display_order) FROM bookmarks WHERE group_name=?),0)+10 ELSE display_order END,title=?,url=?,description=?,group_name=?,tags_json=?,visibility=?,pinned=?,card_size=?,private_note=?,alternate_json=?,check_enabled=COALESCE(?,check_enabled),updated_at=? WHERE id=? AND (SELECT COALESCE(sum(${storedBytes}),0) FROM bookmarks WHERE id<>?)+?<=${MAX_CATALOG_BYTES} AND (coalesce(?,0)=0 OR check_enabled=1 OR (SELECT count(*) FROM bookmarks WHERE check_enabled=1)<${MAX_PROBES})`).bind(values[6],values[3],values[3],values[3],...values,target?check:0,epoch(),id,id,byteLen(values),check).run();
      if(!result.meta.changes&&await env.DB.prepare('SELECT 1 FROM bookmarks WHERE id=?').bind(id).first())fail(409,'存储容量或在线检查数已达到上限。');
      if(result.meta.changes&&target&&(check??previous?.check_enabled)&&(!previous?.check_enabled||previous.last_target!==target.href))await checkBookmarkNow(env.DB,id,values[1]).catch(()=>{});
    } else {
      result = await env.DB.prepare('DELETE FROM bookmarks WHERE id = ?').bind(id).run();
    }
    if (!result.meta.changes) fail(404,'没有找到这条书签。');
    return json({id});
  }
  fail(404, '没有找到这个接口。');
}
// HTML always contains PUBLIC data only. Sessions use the authenticated JSON
// endpoint for private rows and fields after the public first paint.
async function home(request,env,url){
  const settingsPromise=readSettings(env.DB).then(settings=>{
    const runtime=effectiveEnv(env,settings);runtime[oidcGeneration]=settings.generation;return runtime;
  }).catch(()=>null);
  const htmlURL=new URL('/',url), incoming=new Headers(request.headers);
  for(const key of ['If-None-Match','If-Modified-Since','Range','Cookie','Authorization'])incoming.delete(key);
  incoming.set('Accept-Encoding','identity');
  const assetPromise=env.ASSETS.fetch(new Request(htmlURL,{method:request.method,headers:incoming}));
  const context=settingsPromise.then(runtime=>{
    if(!runtime)return null;
    const param=passwordURLParam(runtime);
    // URL-password landing still posts through the normal login path, before loading any data.
    if(url.searchParams.has(param))return {param};
    if(request.method==='HEAD')return null;
    const hasSession=/(?:^|;\s*)__Host-waymark=/u.test(request.headers.get('Cookie')||'');
    const catalog=bookmarkCatalog(request,runtime,url,{publicOnly:true}).then(({data})=>({html:initialPage(data,{inlineData:!hasSession}),count:data.bookmarks.length})).catch(()=>null);
    return {catalog};
  });
  const asset=await assetPromise, headers=new Headers(asset.headers);
  for(const [key,value] of Object.entries(security))headers.set(key,value);
  for(const key of ['ETag','Last-Modified','Content-Length','Content-Encoding','CF-Cache-Status','Age'])headers.delete(key);
  headers.set('Cache-Control','private, no-store');headers.set('CDN-Cache-Control','no-store');
  headers.set('Cloudflare-CDN-Cache-Control','no-store');headers.append('Vary','Cookie');
  const response=new Response(asset.body,{status:asset.status,headers});
  if(request.method==='HEAD'||!asset.ok)return response;
  const page=new HTMLRewriter();
  const canonical=new URL('/',url).href, preview=new URL('/social-card.png',url).href;
  page.on('meta[property="og:url"]',{element(el){el.setAttribute('content',canonical);}})
    .on('meta[property="og:image"], meta[name="twitter:image"]',{element(el){el.setAttribute('content',preview);}});
  if(url.search)page.on('html',{async element(el){const entry=await context;if(entry?.param)el.setAttribute('data-password-url-param',entry.param);}});
  return page.on('#results-count',{
    async element(el){const entry=await (await context)?.catalog;if(entry?.html)el.setInnerContent(`${entry.count} 个链接`);}
  }).on('#results',{
    async element(el){const entry=await (await context)?.catalog;if(entry?.html){el.setAttribute('aria-busy','false');el.setInnerContent(entry.html,{html:true});}}
  }).transform(response);
}
async function shareTarget(request,env,url){
  if(!/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(request.headers.get('content-type')||''))fail(415,'分享格式不受支持。');
  if(Number(request.headers.get('content-length'))>16000)fail(413,'分享内容过大。');
  const reader=request.body?.getReader(),decoder=new TextDecoder();
  let size=0,body='';
  if(reader)for(;;){
    const {value,done}=await reader.read();if(done)break;
    size+=value.byteLength;if(size>16000){await reader.cancel();fail(413,'分享内容过大。');}
    body+=decoder.decode(value,{stream:true});
  }
  const p=new URLSearchParams(body+decoder.decode());
  const draft=sharedDraft({title:p.get('title'),text:p.get('text'),url:p.get('url')});
  const homeURL=new URL('/',url), response=await home(new Request(homeURL,{headers:request.headers}),env,homeURL);
  const data=JSON.stringify(draft).replace(/</g,'\\u003c');
  return new HTMLRewriter().on('body',{element(el){el.prepend(`<script id="shared-draft" type="application/json">${data}</script>`,{html:true});}}).transform(response);
}
export default {
  async scheduled(event,env){
    const stamp=Math.floor(event.scheduledTime/1000);
    if(event.cron===LINK_AUDIT_CRON)return runLinkAudit(env.DB,stamp);
    if(event.cron===BACKUP_CRON){
      const tasks=[pushScheduledBackup(env,stamp)];
      // Preserve the existing 15-minute health and new-icon cadence without using another Cron slot.
      if(new Date(event.scheduledTime).getUTCMinutes()%15===0)tasks.push(updateIndicators(env,stamp,fetch,false));
      const results=await Promise.allSettled(tasks);
      const failure=results.find(r=>r.status==='rejected');if(failure)throw failure.reason;
      return;
    }
    if(event.cron===ICON_REFRESH_CRON)return updateIndicators(env,stamp,fetch,true);
    // The old schedule may continue briefly while a new Cron configuration propagates.
    if(event.cron==='*/15 * * * *')return updateIndicators(env,stamp,fetch,false);
  },
  async fetch(request,env) {
    try {
      const url = new URL(request.url);
      if(url.pathname==='/share-target'&&request.method==='POST')return await shareTarget(request,env,url);
      const oidcRoute=['/auth/oidc/start','/auth/oidc/callback'].includes(url.pathname);
      const apiRoute=url.pathname==='/api'||url.pathname.startsWith('/api/');
      if((url.pathname==='/'||url.pathname==='/index.html')&&['GET','HEAD'].includes(request.method))return await home(request,env,url);
      if(oidcRoute||apiRoute){
        const settings=await readSettings(env.DB);
        env=effectiveEnv(env,settings);
        env[oidcGeneration]=settings.generation;
        if(oidcRoute)return await handleOIDC(request,env,{security,generation:settings.generation,createSession:(config,identity)=>createSession(env,url,config,identity)});
        if(apiRoute)return await api(request,env,url,settings);
      }
      const asset = await env.ASSETS.fetch(request);
      const headers = new Headers(asset.headers);
      for (const [key,value] of Object.entries(security)) headers.set(key,value);
      return new Response(asset.body,{status:asset.status,headers});
    } catch (err) {
      if (err instanceof Problem) return json({error:err.message},err.status);
      return json({error:'服务暂时不可用，请稍后重试。'},503);
    }
  }
};
