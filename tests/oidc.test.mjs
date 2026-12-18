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
const pass='fixture-local-fallback-not-for-any-real-account!+&#=%';
const salt='00000000000000000000000000000000';
const verifier=`${salt}.${createHash('sha256').update(`${salt}:${pass}`).digest('hex')}`;
const wrangler=join(process.cwd(),'node_modules','.bin','wrangler');
const env={...process.env,WRANGLER_SEND_METRICS:'false',CI:'true'};
let server,internalServer,base,issuer,internal,db,worker,browser,jwk,key,evilKey,logs='';
const codes=new Map();
const publicCalls=[],internalCalls=[];
let next={};let redemptions=0;
const hash=v=>createHash('sha256').update(v).digest('base64url');
function response(res,status,data){res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(data));}
function metadata(){return {issuer,authorization_endpoint:issuer+'/authorize',token_endpoint:issuer+'/token',jwks_uri:issuer+'/jwks',response_types_supported:['code'],id_token_signing_alg_values_supported:['RS256'],code_challenge_methods_supported:['S256'],token_endpoint_auth_methods_supported:['client_secret_post']};}
async function mock(req,res,upstream=false){
  const u=new URL(req.url,upstream?internal:issuer);
  (upstream?internalCalls:publicCalls).push([req.method,u.pathname]);
  const discovery='/.well-known/mock-waymark/openid-configuration';
  if(!upstream&&u.pathname===discovery)return response(res,200,metadata());
  if(upstream&&u.pathname==='/internal'+discovery)return response(res,200,metadata());
  if(upstream&&u.pathname==='/invalid'+discovery)return response(res,200,{...metadata(),issuer:internal});
  if((upstream&&u.pathname==='/unavailable'+discovery)||(!upstream&&u.pathname==='/.well-known/openid-configuration')){
    res.writeHead(302,{location:u.href});res.end();return;
  }
  if((upstream?['/internal/jwks','/direct/jwks']:['/jwks']).includes(u.pathname))return response(res,200,{keys:[jwk]});
  if(!upstream&&['/authorize','/login/oauth/authorize'].includes(u.pathname)){
    const q=u.searchParams;
    if(q.get('scope')!=='openid'||q.get('client_id')!==client||q.get('redirect_uri')!==base+'/auth/oidc/callback'||q.get('code_challenge_method')!=='S256'||!q.get('code_challenge')||!q.get('nonce')||!q.get('state'))return response(res,400,{error:'fixture authorization parameters'});
    const code=randomUUID();const options=next;next={};
    codes.set(code,{nonce:q.get('nonce'),pkce:q.get('code_challenge'),redirect:q.get('redirect_uri'),options});
    const back=new URL(q.get('redirect_uri'));
    back.searchParams.set('code',code);back.searchParams.set('state',q.get('state'));back.searchParams.set('iss',issuer);
    res.writeHead(302,{location:back.href});res.end();return;
  }
  if((upstream?['/internal/token','/direct/token']:['/token']).includes(u.pathname)){
    let text='';for await(const chunk of req)text+=chunk;
    const q=new URLSearchParams(text), code=q.get('code'), rec=codes.get(code);
    if(req.method!=='POST'||q.get('grant_type')!=='authorization_code'||q.get('client_id')!==client||q.get('client_secret')!==clientSecret||!rec||q.get('redirect_uri')!==rec.redirect||typeof q.get('code_verifier')!=='string'||hash(q.get('code_verifier'))!==rec.pkce)return response(res,400,{error:'fixture token parameters'});
    codes.delete(code);redemptions++;
    const issued=(Date.now()/1000)|0;
    const {nonce,subject,audience,wrongIssuer,tokenIssuer,badSignature,expired,noNonce,groups}=rec.options;
    const jwt=await new SignJWT(noNonce?{}:{nonce:nonce??rec.nonce,groups}).setProtectedHeader({alg:'RS256',kid:jwk.kid}).setAudience(audience??client).setIssuer(tokenIssuer??(wrongIssuer?'https://wrong.mock.invalid':issuer)).setSubject(subject??owner).setIssuedAt(expired?issued-120:issued).setExpirationTime(expired?issued-60:issued+300).sign(badSignature?evilKey:key);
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
  internalServer=createServer((req,res)=>mock(req,res,true).catch(()=>response(res,500,{error:'fixture failure'})));await new Promise(r=>internalServer.listen(0,r));internal=`http://localhost:${internalServer.address().port}`;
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
  for(const provider of [server,internalServer])if(provider)await new Promise(r=>provider.close(r));if(db)await rm(db,{force:true,recursive:true});
});
const start=()=>fetch(base+'/auth/oidc/start',{redirect:'manual'});
async function flow(opts={}){
  next=opts;
  const r=await start();assert.equal(r.status,303);const cookies=r.headers.getSetCookie();assert.equal(cookies.length,1);assert.match(cookies[0],/HttpOnly; Secure; SameSite=Lax/);assert.equal(r.headers.get('cache-control'),'private, no-store');
  if(!r.headers.get('location')?.startsWith('http')){await new Promise(r=>setTimeout(r,150));throw new Error(logs);}
  const location=new URL(r.headers.get('location'));
  assert.equal(location.origin,issuer);
  assert.equal(location.searchParams.get('code_challenge_method'),'S256');
  assert.match(location.searchParams.get('code_challenge'),/^[A-Za-z0-9_-]{43}$/);
  const incoming=await fetch(location,{redirect:'manual'});assert.equal(incoming.status,302,await incoming.clone().text());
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
  const {oidcSettings,oidcIdentityKey}=await import('../src/oidc.mjs');
  const cfg={OIDC_ISSUER:'https://auth.example.test',OIDC_CLIENT_ID:client,OIDC_CLIENT_SECRET:clientSecret,OIDC_OWNER_SUB:owner,OIDC_REDIRECT_ORIGINS:'https://waymark.example.test, https://other.example.test'};
  const publicOrigin='https://waymark.example.test';
  assert.equal(oidcSettings(cfg,publicOrigin).internalBase,cfg.OIDC_ISSUER);
  assert.equal(oidcIdentityKey(oidcSettings(cfg,publicOrigin)),JSON.stringify([cfg.OIDC_ISSUER,client,clientSecret,owner,'RS256','','client_secret_post']));
  const split=oidcSettings({...cfg,OIDC_INTERNAL_BASE:'https://direct.example.test/oidc/'},publicOrigin);
  assert.equal(split.internalBase,'https://direct.example.test/oidc');
  assert.notEqual(oidcIdentityKey(split),oidcIdentityKey(oidcSettings(cfg,publicOrigin)));
  for(const [key,value] of [['OIDC_INTERNAL_BASE','http://direct.example.test'],['OIDC_INTERNAL_BASE','https://direct.example.test/?z=1'],['OIDC_TOKEN_ENDPOINT','https://user:pass@direct.example.test/token'],['OIDC_JWKS_URI','https://direct.example.test/jwks#keys'],['OIDC_AUTHORIZATION_ENDPOINT','https://direct.example.test/authorize']])assert.equal(oidcSettings({...cfg,[key]:value},publicOrigin),null);
  assert.equal(oidcSettings(cfg,'https://waymark.example.test').redirectUri,'https://waymark.example.test/auth/oidc/callback');
  assert.equal(oidcSettings(cfg,'https://other.example.test').redirectUri,'https://other.example.test/auth/oidc/callback');
  for(const u of ['https://third.example.test','http://waymark.example.test','https://waymark.example.test:8443'])assert.equal(oidcSettings(cfg,u),null);
  assert.equal(oidcSettings({...cfg,OIDC_ISSUER:'https://auth.example.test/realms/waymark',OIDC_TOKEN_AUTH_METHOD:'client_secret_basic'},'https://waymark.example.test').issuer,'https://auth.example.test/realms/waymark');
  assert.equal(oidcSettings({...cfg,OIDC_TOKEN_AUTH_METHOD:'none'},'https://waymark.example.test'),null);
  assert.equal(oidcSettings({...cfg,OIDC_OWNER_SUB:''},'https://waymark.example.test'),null);
  assert.equal(oidcSettings({...cfg,OIDC_CLIENT_SECRET:''},'https://waymark.example.test'),null);
  assert.equal(oidcSettings({...cfg,OIDC_REDIRECT_ORIGINS:'https://waymark.example.test/prefix'},'https://waymark.example.test'),null);
});

async function withGuardWorker(vars,check){
  const firstBase=base;
  let secondWorker,secondDb;
  try {
    const port=await freePort();base=`http://127.0.0.1:${port}`;secondDb=await mkdtemp(join(tmpdir(),'waymark-oidc-guard-'));
    const alternate=`http://localhost:${port}`;
    const migration=spawnSync(wrangler,['d1','migrations','apply','DB','--local','--persist-to',secondDb],{env,encoding:'utf8'});
    assert.equal(migration.status,0,migration.stdout+migration.stderr);
    const args={...fixtureArgs(),OIDC_REDIRECT_ORIGINS:`${base},${alternate}`,OIDC_LABEL:'组织账号入口',...vars};
    secondWorker=spawn(wrangler,['dev','--local','--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--persist-to',secondDb,...Object.entries(args).flatMap(([k,v])=>['--var',`${k}:${v}`])],{env,detached:true});
    let localLogs='';for(const stream of [secondWorker.stdout,secondWorker.stderr])stream.on('data',chunk=>{localLogs=(localLogs+chunk).slice(-5000);});
    for(let i=0;i<120;i++){
      let ready=false;try{ready=(await fetch(base+'/api/bookmarks')).ok;}catch{}
      if(ready){await check(alternate);return;}
      await new Promise(r=>setTimeout(r,100));
    }
    assert.fail(localLogs);
  }finally{base=firstBase;if(secondWorker)try{process.kill(-secondWorker.pid,'SIGTERM');}catch{}if(secondDb)await rm(secondDb,{recursive:true,force:true});}
}
const loginInfo=async(query='',headers={},origin=base)=>{
  const response=await fetch(origin+'/api/bookmarks'+query,{headers});
  assert.equal(response.status,200,await response.clone().text());
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  return response.json();
};
const openPassword=(query='',password=pass,fromURL=false)=>fetch(base+'/api/login'+query,{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({password,fromURL})});
async function verifyOwner(){
  const verified=await callback(await flow());assert.equal(verified.headers.get('location'),'/');
  return verified.headers.getSetCookie().find(s=>s.startsWith('__Host-waymark=')).split(';')[0];
}
async function loginDialog(page,query=''){
  await page.goto(base+query);await page.getByRole('link',{name:'GitHub',exact:true}).waitFor();await page.getByRole('button',{name:'登录',exact:true}).click();
  return page.getByRole('link',{name:'组织账号入口',exact:true});
}

for(const [label,vars] of [['off',{PASSWORD_LOGIN_MODE:'off',PASSWORD_URL_LOGIN_ENABLED:'true'}],['legacy flag',{PASSWORD_LOGIN_DISABLED:'true'}]]){
  test(`${label} disables new and existing password login only after owner SSO`,async()=>withGuardWorker(vars,async()=>{
    assert.equal((await loginInfo()).ssoLabel,'组织账号入口');
    assert.equal((await loginInfo()).passwordEnabled,true);
    const usable=await openPassword();assert.equal(usable.status,200);const oldPasswordCookie=usable.headers.get('set-cookie').split(';')[0];
    await checkBlocked(await callback(await flow({subject:'mock-unauthorized-subject'})));
    assert.equal((await loginInfo()).passwordEnabled,true);
    await verifyOwner();
    const guard=await loginInfo('',{Cookie:oldPasswordCookie});assert.equal(guard.passwordEnabled,false);assert.equal(guard.authenticated,false);
    for(const query of ['', '?login=password']){
      assert.equal((await loginInfo(query)).passwordEnabled,false);
      const disabled=await openPassword(query);assert.equal(disabled.status,403);assert.equal(disabled.headers.get('set-cookie'),null);
    }
    if(label==='off'){
      assert.equal((await openPassword('',pass,true)).status,403);
      const page=await browser.newPage();
      try{
        const sso=await loginDialog(page,'?login=password');await sso.waitFor();
        assert.equal(await page.getByLabel('管理密码').isVisible(),false);
        assert.equal(await page.locator('#password-submit').isVisible(),false);
        if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-sso-only-local.png'),animations:'disabled'});
        await sso.click();await page.getByRole('button',{name:'添加书签'}).waitFor();
      }finally{await page.close();}
    }
  }));
}

test('Emergency mode is dormant before owner SSO and on a different allowed origin with the same D1 and config',async()=>withGuardWorker({PASSWORD_LOGIN_MODE:'emergency'},async alternate=>{
  assert.equal((await loginInfo()).passwordEnabled,true);
  const beforeVerify=await openPassword();assert.equal(beforeVerify.status,200);
  const oldPasswordCookie=beforeVerify.headers.get('set-cookie').split(';')[0];
  await checkBlocked(await callback(await flow({subject:'mock-unauthorized-subject'})));
  assert.equal((await loginInfo()).passwordEnabled,true);
  const ownerCookie=await verifyOwner();
  const normal=await loginInfo('',{Cookie:oldPasswordCookie});
  assert.equal(normal.passwordEnabled,false);assert.equal(normal.authenticated,true);
  assert.equal((await loginInfo('',{Cookie:ownerCookie})).authenticated,true);
  const other=await loginInfo('',{},alternate);
  assert.equal(other.ssoAvailable,true);assert.equal(other.passwordEnabled,true);
  for(const query of ['', '?login', '?login=wrong', '?backup=password']){
    assert.equal((await loginInfo(query)).passwordEnabled,false);
    assert.equal((await openPassword(query)).status,403);
  }
  assert.equal((await loginInfo('?other=1&login=password')).passwordEnabled,true);
  assert.equal((await openPassword('?login=password','not-the-password')).status,401);
  assert.equal((await openPassword('?login=password')).status,200);
}));

test('Custom emergency parameter replaces the default and supports an end-to-end browser password session',async()=>withGuardWorker({PASSWORD_LOGIN_MODE:'emergency',PASSWORD_LOGIN_QUERY_PARAM:'backup',PASSWORD_LOGIN_DISABLED:'true'},async()=>{
  await verifyOwner();
  assert.equal((await loginInfo('?login=password')).passwordEnabled,false);
  assert.equal((await loginInfo('?backup=password')).passwordEnabled,true);
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    const sso=await loginDialog(page);await sso.waitFor();
    assert.equal(await page.getByLabel('管理密码').isVisible(),false);
    assert.equal(await page.locator('#password-submit').isVisible(),false);
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-emergency-normal.png'),animations:'disabled'});
    await loginDialog(page,'?backup=password');
    const password=page.getByLabel('管理密码');await password.waitFor();
    if(process.env.WAYMARK_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-emergency-entry.png'),animations:'disabled'});
    await password.fill(pass);await page.getByRole('dialog').getByRole('button',{name:'登录',exact:true}).click();
    await page.getByRole('button',{name:'添加书签'}).waitFor();
    await page.goto(base);await page.getByRole('button',{name:'添加书签'}).waitFor();
    await page.getByRole('button',{name:'退出登录',exact:true}).click();await page.getByRole('button',{name:'登录',exact:true}).waitFor();
  }finally{await page.close();}
}));

test('Internal base carries discovery, token and JWKS while public issuer owns browser redirects and ID-token validation',async()=>withGuardWorker({OIDC_INTERNAL_BASE:internal+'/internal/',...directVars()},async()=>{
  assert.equal((await fetch(base+'/')).status,200);
  assert.equal((await openPassword()).status,200);
  const p=publicCalls.length,i=internalCalls.length;
  const cookie=await verifyOwner();
  assert.equal((await loginInfo('',{cookie})).authenticated,true);
  assert.deepEqual(publicCalls.slice(p),[['GET','/authorize']]);
  assert.deepEqual(internalCalls.slice(i),[['GET','/internal/.well-known/mock-waymark/openid-configuration'],['POST','/internal/token'],['GET','/internal/jwks']]);
  await checkBlocked(await callback(await flow({tokenIssuer:internal+'/internal'})));
}));

const directVars=()=>({OIDC_TOKEN_ENDPOINT:internal+'/direct/token',OIDC_JWKS_URI:internal+'/direct/jwks'});
for(const casdoor of [true,false])test(`Discovery 302 self-redirect falls back to configured endpoints (${casdoor?'Casdoor':'generic OIDC'})`,async()=>withGuardWorker({
  ...directVars(),...(casdoor?{OIDC_INTERNAL_BASE:internal+'/unavailable'}:{OIDC_CASDOOR_APP:'',OIDC_AUTHORIZATION_ENDPOINT:issuer+'/authorize'})
},async()=>{
  const p=publicCalls.length,i=internalCalls.length;
  const cookie=await verifyOwner();
  assert.equal((await loginInfo('',{cookie})).authenticated,true);
  assert.equal((await openPassword()).status,200);
  const publicDiscovery=['GET','/.well-known/openid-configuration'];
  const internalDiscovery=['GET','/unavailable/.well-known/mock-waymark/openid-configuration'];
  assert.deepEqual(publicCalls.slice(p),casdoor?[['GET','/login/oauth/authorize']]:[publicDiscovery,['GET','/authorize'],publicDiscovery]);
  assert.deepEqual(internalCalls.slice(i),[...(casdoor?[internalDiscovery,internalDiscovery]:[]),['POST','/direct/token'],['GET','/direct/jwks']]);
}));

test('Incomplete fallback and discovery metadata with a different issuer fail closed, leaving password login available',async()=>{
  for(const vars of [
    {OIDC_INTERNAL_BASE:internal+'/unavailable',OIDC_TOKEN_ENDPOINT:directVars().OIDC_TOKEN_ENDPOINT},
    {OIDC_INTERNAL_BASE:internal+'/invalid',...directVars()}
  ])await withGuardWorker(vars,async()=>{
    const i=internalCalls.length;
    await checkBlocked(await start());
    assert.equal(internalCalls.length,i+1);
    assert.equal((await openPassword()).status,200);
  });
});

const credentialQuery=(key,password=pass)=>'?'+new URLSearchParams([[key,password]]);
test('URL password login is disabled by default and removes the attempted credential without opening a session',async()=>{
  const page=await browser.newPage();
  try{
    await page.goto(base+credentialQuery('key'));
    await page.getByRole('button',{name:'登录',exact:true}).waitFor();
    await page.getByText('当前没有启用这个密码登录入口。',{exact:true}).waitFor();
    assert.equal(page.url(),base+'/');
    assert.equal(await page.getByRole('button',{name:'添加书签'}).isVisible(),false);
    assert.equal((await page.context().cookies()).some(cookie=>cookie.name==='__Host-waymark'),false);
  }finally{await page.close();}
});

test('URL password login strips the custom credential before the POST, retains other URL parts, and never sends Referer',async()=>withGuardWorker({PASSWORD_LOGIN_MODE:'emergency',PASSWORD_URL_LOGIN_ENABLED:'true',PASSWORD_URL_LOGIN_QUERY_PARAM:'entry'},async()=>{
  await verifyOwner();
  const page=await browser.newPage({viewport:{width:390,height:820}});
  const clean=base+'/?view=all#catalog';
  const credentials=credentialQuery('entry');
  const posts=[];
  let release, postStarted;
  const permit=new Promise(resolve=>{release=resolve;});
  const started=new Promise(resolve=>{postStarted=resolve;});
  try{
    await page.goto(base+credentialQuery('key'));
    assert.equal(await page.getByRole('button',{name:'添加书签'}).isVisible(),false);
    await page.route('**/api/login',async route=>{
      posts.push({url:route.request().url(),body:route.request().postDataJSON(),pageURL:page.url(),referer:await route.request().headerValue('referer')});
      postStarted();await permit;await route.continue();
    });
    const target=base+credentials+'&view=all#catalog';
    const initial=await page.goto(target);
    assert.equal(initial.headers()['referrer-policy'],'no-referrer');
    assert.equal(initial.headers()['cache-control'],'private, no-store');
    assert.ok(!(await initial.text()).includes(credentials.slice(1)));
    await started;
    assert.deepEqual(posts,[{url:base+'/api/login',body:{password:pass,fromURL:true},pageURL:clean,referer:null}]);
    release();
    await page.getByRole('button',{name:'添加书签'}).waitFor();
    assert.equal(page.url(),clean);
    const destination=issuer+'/outbound-referrer-check';
    await page.route(destination,route=>route.fulfill({status:200,body:'outbound test'}));
    const outbound=page.waitForRequest(destination,{timeout:4000});
    await page.evaluate(url=>{const link=document.createElement('a');link.href=url;link.click();},destination);
    assert.equal(await (await outbound).headerValue('referer'),null);
    await page.waitForURL(destination);
    await page.goBack();
    assert.equal(page.url(),clean);
    await page.getByRole('button',{name:'添加书签'}).waitFor();
    assert.equal(posts.length,1);
  }finally{release();await page.close();}
}));

test('A wrong URL password is scrubbed, fails authentication, and shares the form rate limit',async()=>withGuardWorker({PASSWORD_URL_LOGIN_ENABLED:'true'},async()=>{
  const page=await browser.newPage();
  try{
    await page.goto(base+credentialQuery('key','wrong'));
    await page.getByText('密码不正确。',{exact:true}).waitFor();
    assert.equal(page.url(),base+'/');
    assert.equal((await page.context().cookies()).some(cookie=>cookie.name==='__Host-waymark'),false);
  }finally{await page.close();}
  let response;
  for(let i=0;i<12;i++){
    response=await openPassword('','wrong',true);
    if(response.status===429)break;
    assert.equal(response.status,401);
  }
  assert.equal(response.status,429);
  assert.equal(response.headers.get('retry-after'),'60');
  assert.equal((await openPassword()).status,429);
}));

function settingsRequest(cookie,body,origin=base){
  return fetch(base+'/api/admin/settings',{method:body?'PUT':'GET',headers:{...(cookie?{cookie}:{}),...(body?{origin,'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
}
async function getSettings(cookie){
  const r=await settingsRequest(cookie);assert.equal(r.status,200,await r.clone().text());
  assert.equal(r.headers.get('cache-control'),'private, no-store');
  return r.json();
}
async function updateSettings(cookie,changes){
  const {revision}=await getSettings(cookie);
  const r=await settingsRequest(cookie,{revision,changes});assert.equal(r.status,200,await r.clone().text());return r.json();
}
test('Runtime settings carry forward env defaults and reject guest, cross-origin, stale, and invalid writes',async()=>withGuardWorker({PASSWORD_LOGIN_MODE:'emergency'},async()=>{
  assert.equal((await settingsRequest()).status,401);
  assert.equal((await settingsRequest(null,{revision:0,changes:{OIDC_LABEL:'Guest'}})).status,401);
  const cookie=await verifyOwner();const initial=await getSettings(cookie);
  assert.deepEqual(initial.fields.OIDC_LABEL,{value:'组织账号入口',source:'env'});
  assert.deepEqual(initial.fields.PASSWORD_LOGIN_MODE,{value:'emergency',source:'env'});
  assert.equal(initial.effectivePasswordMode,'emergency');
  assert.deepEqual(initial.fields.OIDC_CLIENT_SECRET,{source:'env',configured:true});
  assert.equal((await settingsRequest(cookie,{revision:0,changes:{OIDC_LABEL:'x'}},'https://outside.example.test')).status,403);
  for(const changes of [
    {OIDC_ISSUER:'http://auth.example.test'}, {OIDC_ISSUER:'https://auth.example.test/'},
    {OIDC_TOKEN_ENDPOINT:'https://user:pass@auth.example.test/token'}, {OIDC_JWKS_URI:'https://auth.example.test/keys?unsafe=1'},
    {OIDC_AUTHORIZATION_ENDPOINT:'https://other.example.test/auth'},
    {OIDC_OWNER_SUB:' owner '}, {OIDC_OWNER_SUB:'用户'}, {OIDC_OWNER_SUB:'a'.repeat(256)},
    {PASSWORD_LOGIN_MODE:'broken'}, {PASSWORD_URL_LOGIN_ENABLED:'yes'}, {PASSWORD_LOGIN_QUERY_PARAM:'too many words'},
    {PASSWORD_URL_LOGIN_QUERY_PARAM:'sso'}, {PASSWORD_LOGIN_QUERY_PARAM:'collision',PASSWORD_URL_LOGIN_QUERY_PARAM:'collision'},
    {ADMIN_VERIFIER:'forbidden'}, JSON.parse('{"__proto__":"unexpected"}')
  ])assert.equal((await settingsRequest(cookie,{revision:0,changes})).status,422,JSON.stringify(changes));
  assert.deepEqual(await getSettings(cookie),initial);
  assert.deepEqual(await updateSettings(cookie,{PASSWORD_LOGIN_MODE:'visible'}),{saved:true,reverify:false});
  assert.equal((await settingsRequest(cookie,{revision:0,changes:{OIDC_LABEL:'x'}})).status,409);
  assert.deepEqual((await getSettings(cookie)).fields.PASSWORD_LOGIN_MODE,{value:'visible',source:'page'});
  assert.equal((await loginInfo()).passwordEnabled,true);
  await updateSettings(cookie,{PASSWORD_LOGIN_MODE:null});
  assert.deepEqual((await getSettings(cookie)).fields.PASSWORD_LOGIN_MODE,{value:'emergency',source:'env'});
  assert.equal((await loginInfo()).passwordEnabled,false);
}));

test('Settings overrides reach login flows; OIDC edits reset verification even when reverting to the exact old values',async()=>withGuardWorker({PASSWORD_LOGIN_MODE:'off'},async()=>{
  let cookie=await verifyOwner();
  assert.equal((await loginInfo()).passwordEnabled,false);
  const oldFlow=await flow();
  assert.deepEqual(await updateSettings(cookie,{OIDC_LABEL:'Page SSO'}),{saved:true,reverify:true});
  assert.equal((await loginInfo()).ssoLabel,'Page SSO');
  assert.equal((await loginInfo()).passwordEnabled,true);
  await checkBlocked(await callback(oldFlow));
  cookie=await verifyOwner();assert.equal((await loginInfo()).passwordEnabled,false);
  await updateSettings(cookie,{OIDC_LABEL:null});
  assert.equal((await loginInfo()).ssoLabel,'组织账号入口');
  assert.equal((await loginInfo()).passwordEnabled,true);
  cookie=await verifyOwner();assert.equal((await loginInfo()).passwordEnabled,false);
  await updateSettings(cookie,{PASSWORD_LOGIN_MODE:'emergency',PASSWORD_LOGIN_QUERY_PARAM:'rescue',PASSWORD_URL_LOGIN_ENABLED:'true',PASSWORD_URL_LOGIN_QUERY_PARAM:'open'});
  assert.equal((await loginInfo('?login=password')).passwordEnabled,false);
  assert.equal((await loginInfo('?rescue=password')).passwordEnabled,true);
  const clean=await fetch(base+credentialQuery('open'));
  assert.equal(clean.headers.get('cache-control'),'private, no-store');
  assert.match(await clean.text(),/data-password-url-param="open"/);
  assert.equal((await openPassword('',pass,true)).status,200);
}));

test('UI never retrieves a client secret; replacing, clearing, and reverting take effect',async()=>withGuardWorker({},async()=>{
  const replacement='test-replacement-secret-never-in-response';
  const pw=await openPassword();assert.equal(pw.status,200);
  const cookie=pw.headers.get('set-cookie').split(';')[0];
  for(const viewport of [{width:384,height:820},{width:1100,height:900}]){
    const page=await browser.newPage({viewport});
    try{
      await page.goto(base);
      await page.getByRole('button',{name:'登录',exact:true}).click();
      await page.getByLabel('管理密码').fill(pass);
      await page.locator('#password-submit').click();
      await page.locator('#tools-toggle').click();
      await page.getByRole('button',{name:'登录与 SSO 设置'}).click();
      const dialog=page.getByRole('dialog',{name:'登录与 SSO 设置'});
      await dialog.getByText('客户端密钥',{exact:true}).waitFor();
      const secretRow=dialog.locator('[data-key=OIDC_CLIENT_SECRET]');
      const input=dialog.getByLabel('客户端密钥新值');
      assert.equal(await input.inputValue(),'');
      assert.equal(await input.getAttribute('type'),'password');
      assert.ok(!(await dialog.innerHTML()).includes(clientSecret));
      if(process.env.WAYMARK_RUNTIME_SHOTS)await page.screenshot({path:join(process.env.WAYMARK_RUNTIME_SHOTS,`waymark-settings-${viewport.width}.png`),animations:'disabled'});
      if(viewport.width===384){
        await secretRow.getByRole('combobox',{name:'客户端密钥操作'}).selectOption('set');
        await input.fill(replacement);
        await dialog.getByRole('button',{name:'保存登录设置'}).click();
        await dialog.waitFor({state:'hidden'});
      }else{
        assert.equal(await secretRow.getByText('页面设置',{exact:true}).count(),1);
        assert.ok(!(await dialog.innerHTML()).includes(replacement));
      }
    }finally{await page.close();}
  }
  const saved=await getSettings(cookie);
  assert.deepEqual(saved.fields.OIDC_CLIENT_SECRET,{source:'page',configured:true});
  assert.ok(!JSON.stringify(saved).includes(replacement)&&!JSON.stringify(saved).includes(clientSecret));
  assert.ok(!(await(await fetch(base+'/api/bookmarks')).text()).includes(replacement));
  await checkBlocked(await callback(await flow())); // provider rejects the replaced synthetic secret
  await updateSettings(cookie,{OIDC_CLIENT_SECRET:''});
  assert.equal((await loginInfo()).ssoAvailable,false);
  assert.deepEqual((await getSettings(cookie)).fields.OIDC_CLIENT_SECRET,{source:'page',configured:false});
  await updateSettings(cookie,{OIDC_CLIENT_SECRET:null});
  assert.deepEqual((await getSettings(cookie)).fields.OIDC_CLIENT_SECRET,{source:'env',configured:true});
  await verifyOwner();
}));

test('Casdoor viewers share only authorized groups; owner-only fields and endpoints remain private',async()=>{
  const auth=await callback(await flow());
  const cookie=auth.headers.getSetCookie().find(x=>x.startsWith('__Host-waymark=')).split(';')[0];
  const call=(path,method='GET',body,session=cookie)=>fetch(base+path,{method,headers:{cookie:session,origin:base,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});
  const saved=[];
  try{
    for(const group of ['Fixture shared','Fixture owner only']){
      const r=await call('/api/bookmarks','POST',{title:group,url:'https://example.invalid/',group,tags:['tag'],visibility:'private',pinned:false,note:'Owner note not shared',alternates:[{mode:'home',label:'Owner URL',url:'https://home.invalid/'}]});
      assert.equal(r.status,201,await r.clone().text());saved.push((await r.json()).id);
    }
    const admin=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await admin.goto(base);await admin.getByRole('button',{name:'登录',exact:true}).click();await admin.getByRole('link',{name:'SSO 登录',exact:true}).click();
    await admin.getByRole('button',{name:'管理',exact:true}).click();await admin.getByRole('button',{name:'分组访问权限'}).click();
    await admin.locator('#group-access-form [name=target]').selectOption('Fixture shared');
    await admin.locator('#group-access-form [name=subs]').fill('fixture-only-sub');
    await admin.locator('#group-access-form [name=groups]').fill('fixture/team');
    if(process.env.WAYMARK_SHOTS)await admin.screenshot({path:join(process.env.WAYMARK_SHOTS,'group-access-mobile.png')});
    admin.once('dialog',d=>d.accept());await admin.getByRole('button',{name:'保存分组权限'}).click();await admin.getByText('已保存分组权限。').waitFor();
    await admin.close();
    await checkBlocked(await callback(await flow({subject:'stranger',groups:'fixture/team'})));
    for(const options of [{subject:'fixture-only-sub'},{subject:'another-sub',groups:['fixture/team']}]){
      const approved=await callback(await flow(options));const viewer=approved.headers.getSetCookie().find(x=>x.startsWith('__Host-waymark=v.'))?.split(';')[0];assert.ok(viewer);
      const results=await (await call('/api/bookmarks','GET',null,viewer)).json();assert.equal(results.authenticated,false);assert.equal(results.viewer,true);
      const item=results.bookmarks.find(b=>b.id===saved[0]);assert.ok(item);assert.equal(item.note,undefined);assert.equal(item.alternates,undefined);
      assert.ok(!results.bookmarks.some(b=>b.id===saved[1]));
      const html=await call('/','GET',null,viewer);assert.equal(html.headers.get('cache-control'),'private, no-store');
      const source=await html.text();assert.match(source,/Fixture shared/);assert.doesNotMatch(source,/Fixture owner only|Owner note not shared|home\.invalid/);
      for(const path of ['/api/admin/settings','/api/admin/group-access','/api/export','/api/read-later'])assert.equal((await call(path,'GET',null,viewer)).status,401);
      assert.equal((await call(`/api/bookmarks/${saved[0]}`,'DELETE',null,viewer)).status,401);
      if(options.groups){
        const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});next=options;
        await page.goto(base);await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByRole('link',{name:'SSO 登录',exact:true}).click();
        await page.getByRole('link',{name:'Fixture shared',exact:true}).waitFor();
        assert.equal(await page.getByRole('button',{name:'管理',exact:true}).count(),0);assert.equal(await page.getByRole('button',{name:'稍后读',exact:true}).count(),0);
        await page.getByRole('button',{name:'退出登录',exact:true}).click();await page.getByRole('button',{name:'登录',exact:true}).waitFor();
        assert.equal(await page.getByRole('link',{name:'Fixture shared',exact:true}).count(),0);await page.close();
      }
    }
    const previous=await callback(await flow({subject:'another-sub',groups:['fixture/team']}));
    const viewer=previous.headers.getSetCookie().find(x=>x.startsWith('__Host-waymark=v.')).split(';')[0];
    assert.equal((await call('/api/admin/group-access','PUT',{name:'Fixture shared',subs:[],groups:[]})).status,200);
    assert.ok(!(await (await call('/api/bookmarks','GET',null,viewer)).json()).bookmarks.some(b=>b.id===saved[0]));
    assert.doesNotMatch(await (await call('/','GET',null,viewer)).text(),/Fixture shared/);
    const guests=await (await call('/api/bookmarks','GET',null,'')).json();assert.equal(guests.bookmarks.length,7);
  }finally{await call('/api/admin/group-access','PUT',{name:'Fixture shared',subs:[],groups:[]});for(const id of saved)await call(`/api/bookmarks/${id}`,'DELETE');}
});
