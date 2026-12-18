import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {createHash,randomUUID} from 'node:crypto';
import {mkdtemp,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {SignJWT,generateKeyPair,exportJWK} from 'jose';
import {chromium} from '@playwright/test';
const client='fixture-waymark-client';
const clientSecret='synthetic-client-secret-not-a-real-app';
const owner='mock-owner-subject';
const pass='fixture-local-fallback-not-for-any-real-account';
const salt='00000000000000000000000000000000';
const verifier=`${salt}.${createHash('sha256').update(`${salt}:${pass}`).digest('hex')}`;
const wrangler=join(process.cwd(),'node_modules','.bin','wrangler');
const env={...process.env,WRANGLER_SEND_METRICS:'false',CI:'true'};
let server,base,issuer,db,worker,browser,jwk,key,evilKey,logs='';
const codes=new Map();
let next={};let redemptions=0;
const hash=v=>createHash('sha256').update(v).digest('base64url');
function response(res,status,data){res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(data));}
async function mock(req,res){
  const u=new URL(req.url,issuer);
  if(u.pathname==='/.well-known/mock-waymark/openid-configuration')return response(res,200,{issuer,authorization_endpoint:issuer+'/authorize',token_endpoint:issuer+'/token',jwks_uri:issuer+'/jwks',response_types_supported:['code'],id_token_signing_alg_values_supported:['RS256'],code_challenge_methods_supported:['S256'],token_endpoint_auth_methods_supported:['client_secret_post']});
  if(u.pathname==='/jwks')return response(res,200,{keys:[jwk]});
  if(u.pathname==='/authorize'){
    const q=u.searchParams;
    if(q.get('scope')!=='openid'||q.get('client_id')!==client||q.get('redirect_uri')!==base+'/auth/oidc/callback'||q.get('code_challenge_method')!=='S256'||!q.get('code_challenge')||!q.get('nonce')||!q.get('state'))return response(res,400,{error:'fixture authorization parameters'});
    const code=randomUUID();const options=next;next={};
    codes.set(code,{nonce:q.get('nonce'),pkce:q.get('code_challenge'),redirect:q.get('redirect_uri'),options});
    const back=new URL(q.get('redirect_uri'));
    back.searchParams.set('code',code);back.searchParams.set('state',q.get('state'));back.searchParams.set('iss',issuer);
    res.writeHead(302,{location:back.href});res.end();return;
  }
  if(u.pathname==='/token'){
    let text='';for await(const chunk of req)text+=chunk;
    const q=new URLSearchParams(text), code=q.get('code'), rec=codes.get(code);
    if(req.method!=='POST'||q.get('grant_type')!=='authorization_code'||q.get('client_id')!==client||q.get('client_secret')!==clientSecret||!rec||q.get('redirect_uri')!==rec.redirect||typeof q.get('code_verifier')!=='string'||hash(q.get('code_verifier'))!==rec.pkce)return response(res,400,{error:'fixture token parameters'});
    codes.delete(code);redemptions++;
    const issued=(Date.now()/1000)|0;
    const {nonce,subject,audience,wrongIssuer,badSignature,expired,noNonce}=rec.options;
    const jwt=await new SignJWT(noNonce?{}:{nonce:nonce??rec.nonce}).setProtectedHeader({alg:'RS256',kid:jwk.kid}).setAudience(audience??client).setIssuer(wrongIssuer?'https://wrong.mock.invalid':issuer).setSubject(subject??owner).setIssuedAt(expired?issued-120:issued).setExpirationTime(expired?issued-60:issued+300).sign(badSignature?evilKey:key);
    return response(res,200,{id_token:jwt,access_token:'mock-access-token-never-persisted',refresh_token:'mock-refresh-token-never-persisted'});
  }
  response(res,404,{error:'missing route'});
}
async function freePort(){const s=createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const {port}=s.address();await new Promise(r=>s.close(r));return port;}
function fixtureArgs(){return {OIDC_ISSUER:issuer,OIDC_CASDOOR_APP:'mock-waymark',OIDC_CLIENT_ID:client,OIDC_CLIENT_SECRET:clientSecret,OIDC_OWNER_SUB:owner,OIDC_REDIRECT_ORIGINS:base,OIDC_LOCAL_TEST:'yes',ADMIN_VERIFIER:verifier};}
before(async()=>{
  const keys=await generateKeyPair('RS256',{extractable:true});key=keys.privateKey;jwk={...(await exportJWK(keys.publicKey)),kid:'test-key',alg:'RS256',use:'sig'};
  evilKey=(await generateKeyPair('RS256')).privateKey;
  server=createServer((req,res)=>mock(req,res).catch(()=>response(res,500,{error:'fixture failure'})));await new Promise(r=>server.listen(0,r));issuer=`http://localhost:${server.address().port}`;
  const port=await freePort();base=`http://127.0.0.1:${port}`;db=await mkdtemp(join(tmpdir(),'waymark-oidc-'));
  const migration=spawnSync(wrangler,['d1','migrations','apply','DB','--local','--persist-to',db],{env,encoding:'utf8'});
  assert.equal(migration.status,0,migration.stdout+migration.stderr);
  worker=spawn(wrangler,['dev','--local','--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--persist-to',db,...Object.entries(fixtureArgs()).flatMap(([k,v])=>['--var',`${k}:${v}`])],{env,detached:true});
  for(const s of [worker.stdout,worker.stderr])s.on('data',chunk=>{logs=(logs+chunk).slice(-5000);});
  for(let i=0;i<140;i++){
    try{if((await fetch(base+'/api/bookmarks')).ok){browser=await chromium.launch();return;}}catch{}
    await new Promise(r=>setTimeout(r,100));
  }
  throw new Error(logs);
});
after(async()=>{
  await browser?.close();if(worker?.pid)try{process.kill(-worker.pid,'SIGTERM');}catch{}
  if(server)await new Promise(r=>server.close(r));if(db)await rm(db,{force:true,recursive:true});
});
const start=()=>fetch(base+'/auth/oidc/start',{redirect:'manual'});
async function flow(opts={}){
  next=opts;
  const r=await start();assert.equal(r.status,303);const cookies=r.headers.getSetCookie();assert.equal(cookies.length,1);assert.match(cookies[0],/HttpOnly; Secure; SameSite=Lax/);assert.equal(r.headers.get('cache-control'),'private, no-store');
  if(!r.headers.get('location')?.startsWith('http')){await new Promise(r=>setTimeout(r,150));throw new Error(logs);}const incoming=await fetch(r.headers.get('location'),{redirect:'manual'});assert.equal(incoming.status,302,await incoming.clone().text());
  return {returnUrl:incoming.headers.get('location'),cookie:cookies[0].split(';')[0]};
}
const callback=({returnUrl,cookie})=>fetch(returnUrl,{redirect:'manual',headers:cookie?{cookie}:{}});
async function checkBlocked(result){assert.equal(result.status,303);assert.equal(result.headers.get('location'),'/?sso=unavailable');assert.ok(result.headers.getSetCookie().every(s=>!s.startsWith('__Host-waymark=')));}

test('OIDC authorization code + PKCE, issued host cookie, one-time state, owner can create/read private records and logout revokes session',async()=>{
  const guest=await fetch(base+'/api/bookmarks');assert.equal((await guest.json()).ssoAvailable,true);
  const candidate=await flow();const redeemed=redemptions;
  await checkBlocked(await callback({...candidate,cookie:null}));assert.equal(redemptions,redeemed);
  const winner=await callback(candidate);assert.equal(winner.headers.get('location'),'/');assert.equal(redemptions,redeemed+1);
  assert.match(winner.headers.get('referrer-policy'),/no-referrer/);
  const record=winner.headers.getSetCookie().find(s=>s.startsWith('__Host-waymark='));assert.match(record,/__Host-waymark=s\.[0-9a-f]{64};.*HttpOnly; Secure; SameSite=Strict/);
  const sid=record.split(';')[0];
  await checkBlocked(await callback(candidate));assert.equal(redemptions,redeemed+1);
  const headers={cookie:sid,origin:base,'content-type':'application/json'};
  const created=await fetch(base+'/api/bookmarks',{method:'POST',headers,body:JSON.stringify({title:'SSO mock private',url:'https://example.invalid/fixture',group:'Fixture',tags:['qa'],visibility:'private',pinned:false})});assert.equal(created.status,201,await created.clone().text());
  const {id}=await created.json();const list=await (await fetch(base+'/api/bookmarks',{headers})).json();assert.equal(list.bookmarks.find(b=>b.id===id).title,'SSO mock private');
  const anon=await (await fetch(base+'/api/bookmarks')).json();assert.ok(!anon.bookmarks.some(b=>b.id===id));
  assert.equal((await fetch(base+'/api/bookmarks/'+id,{method:'DELETE',headers})).status,200);
  assert.equal((await fetch(base+'/api/logout',{method:'POST',headers})).status,200);
  assert.equal((await (await fetch(base+'/api/bookmarks',{headers})).json()).authenticated,false);
});

test('OIDC denies every non-owner or unverifiable ID token without issuing Waymark login',async()=>{
  for(const opts of [{subject:'somebody-else'},{nonce:'wrong-nonce'},{noNonce:true},{audience:'other-client'},{wrongIssuer:true},{badSignature:true},{expired:true}])await checkBlocked(await callback(await flow(opts)));
});

test('Browser observes SSO redirect and return, owner controls only after login, password fallback intact',async()=>{
  const page=await browser.newPage({viewport:{width:1024,height:768}});await page.goto(base);
  await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();await page.getByRole('button',{name:'登录',exact:true}).click();
  const sso=page.getByRole('link',{name:'SSO 登录',exact:true});await sso.waitFor();
  if(process.env.WAYMARK_SHOTS){await mkdir(process.env.WAYMARK_SHOTS,{recursive:true});await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-oidc-mock-login.png'),animations:'disabled'});}
  await sso.click();await page.getByRole('button',{name:'添加书签'}).waitFor();assert.equal(new URL(page.url()).origin,base);
  await page.getByRole('button',{name:'退出登录',exact:true}).click();await page.getByRole('button',{name:'登录',exact:true}).waitFor();
  await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByLabel('管理密码').fill(pass);await page.getByRole('dialog').getByRole('button',{name:'登录',exact:true}).click();await page.getByRole('button',{name:'添加书签'}).waitFor();await page.close();
});

test('OIDC settings require exact approved HTTPS origin, an explicit subject and the full client configuration',async()=>{
  const {oidcSettings}=await import('../src/oidc.mjs');
  const cfg={OIDC_ISSUER:'https://auth.example.test',OIDC_CLIENT_ID:client,OIDC_CLIENT_SECRET:clientSecret,OIDC_OWNER_SUB:owner,OIDC_REDIRECT_ORIGINS:'https://waymark.example.test, https://other.example.test'};
  assert.equal(oidcSettings(cfg,'https://waymark.example.test').redirectUri,'https://waymark.example.test/auth/oidc/callback');
  assert.equal(oidcSettings(cfg,'https://other.example.test').redirectUri,'https://other.example.test/auth/oidc/callback');
  for(const u of ['https://third.example.test','http://waymark.example.test','https://waymark.example.test:8443'])assert.equal(oidcSettings(cfg,u),null);
  assert.equal(oidcSettings({...cfg,OIDC_ISSUER:'https://auth.example.test/realms/waymark',OIDC_TOKEN_AUTH_METHOD:'client_secret_basic'},'https://waymark.example.test').issuer,'https://auth.example.test/realms/waymark');
  assert.equal(oidcSettings({...cfg,OIDC_TOKEN_AUTH_METHOD:'none'},'https://waymark.example.test'),null);
  assert.equal(oidcSettings({...cfg,OIDC_OWNER_SUB:''},'https://waymark.example.test'),null);
  assert.equal(oidcSettings({...cfg,OIDC_CLIENT_SECRET:''},'https://waymark.example.test'),null);
  assert.equal(oidcSettings({...cfg,OIDC_REDIRECT_ORIGINS:'https://waymark.example.test/prefix'},'https://waymark.example.test'),null);
});

test('SSO label override and SSO-only mode are visible, but password stays available until an owner round trip on this config',async()=>{
  const firstBase=base;
  let secondWorker,secondDb;
  const passwordBody={password:pass};
  const openPassword=async()=>fetch(base+'/api/login',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify(passwordBody)});
  try {
    const port=await freePort();base=`http://127.0.0.1:${port}`;secondDb=await mkdtemp(join(tmpdir(),'waymark-oidc-guard-'));
    const migration=spawnSync(wrangler,['d1','migrations','apply','DB','--local','--persist-to',secondDb],{env,encoding:'utf8'});
    assert.equal(migration.status,0,migration.stdout+migration.stderr);
    secondWorker=spawn(wrangler,['dev','--local','--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--persist-to',secondDb,...Object.entries({...fixtureArgs(),OIDC_LABEL:'组织账号入口',PASSWORD_LOGIN_DISABLED:'true'}).flatMap(([k,v])=>['--var',`${k}:${v}`])],{env,detached:true});
    let localLogs='';for(const stream of [secondWorker.stdout,secondWorker.stderr])stream.on('data',chunk=>{localLogs=(localLogs+chunk).slice(-5000);});
    let data;
    for(let i=0;i<120;i++){
      try{const r=await fetch(base+'/api/bookmarks');if(r.ok){data=await r.json();break;}}catch{}
      await new Promise(r=>setTimeout(r,100));
    }
    assert.ok(data,localLogs);assert.equal(data.ssoLabel,'组织账号入口');assert.equal(data.passwordEnabled,true);
    const usable=await openPassword();assert.equal(usable.status,200);const oldPasswordCookie=usable.headers.get('set-cookie').split(';')[0];
    await checkBlocked(await callback(await flow({subject:'mock-unauthorized-subject'})));
    assert.equal((await (await fetch(base+'/api/bookmarks')).json()).passwordEnabled,true);
    const verified=await callback(await flow());assert.equal(verified.headers.get('location'),'/');
    const guard=await (await fetch(base+'/api/bookmarks',{headers:{Cookie:oldPasswordCookie}})).json();assert.equal(guard.passwordEnabled,false);assert.equal(guard.authenticated,false);
    const disabled=await openPassword();assert.equal(disabled.status,403);assert.equal(disabled.headers.get('set-cookie'),null);
    const page=await browser.newPage();await page.goto(base);await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();await page.getByRole('button',{name:'登录',exact:true}).click();
    await page.getByRole('link',{name:'组织账号入口'}).waitFor();assert.equal(await page.getByLabel('管理密码').isVisible(),false);assert.equal(await page.locator('#password-submit').isVisible(),false);
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-sso-only-local.png'),animations:'disabled'});
    await page.getByRole('link',{name:'组织账号入口'}).click();await page.getByRole('button',{name:'添加书签'}).waitFor();await page.close();
  }finally{base=firstBase;if(secondWorker)try{process.kill(-secondWorker.pid,'SIGTERM');}catch{}if(secondDb)await rm(secondDb,{recursive:true,force:true});}
});
