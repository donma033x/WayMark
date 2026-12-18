import {validClaim,claimsList} from './access.mjs';
import {allowLoginAttempt} from './login-limit.mjs';
import {createLocalJWKSet,jwtVerify} from 'jose';
const TRANSACTION_COOKIE='__Host-waymark-oidc';
const END='/auth/oidc/callback';
const encoder=new TextEncoder();
const hex=b=>Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const now=()=>Math.floor(Date.now()/1000);
const asBytes=async value=>new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value)));
const digest=async value=>hex(await asBytes(value));
const b64url=value=>btoa(String.fromCharCode(...value)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const opaque=/^[0-9a-f]{64}$/;
const supportedAlgorithms=['RS256','RS512','ES256','ES384','ES512'];
const stateCookie=(value,age)=>`${TRANSACTION_COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
const getState=req=>req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-waymark-oidc=([0-9a-f]{64})(?:;|$)/)?.[1]||null;
const caches=new Map();
function loopback(url){return url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname);}
function configuredURL(value,localTest){
  if(typeof value!=='string'||value.length>=4096||/[?#\s]/u.test(value))throw new Error('Invalid OIDC URL');
  const url=new URL(value);
  if((url.protocol!=='https:'&&!(localTest&&loopback(url)))||url.username||url.password)throw new Error('Invalid OIDC URL');
  return url;
}
function optionalURL(value,localTest){return value===undefined||value===''?null:configuredURL(value,localTest);}
export function oidcSettings(env, requestOrigin, generation=0){
  try {
    const {OIDC_ISSUER:issuer,OIDC_CLIENT_ID:clientId,OIDC_CLIENT_SECRET:clientSecret,OIDC_OWNER_SUB:ownerSub,OIDC_REDIRECT_ORIGINS:rawOrigins}=env;
    if(![issuer,clientId,clientSecret,ownerSub,rawOrigins].every(s=>typeof s==='string'&&s.length>0&&s.length<4096))return null;
    const algorithm=env.OIDC_SIGNING_ALG||'RS256';
    const tokenAuth=env.OIDC_TOKEN_AUTH_METHOD||'client_secret_post';
    if(!['client_secret_post','client_secret_basic'].includes(tokenAuth))return null;
    const appName=env.OIDC_CASDOOR_APP||'';
    if(appName&&!/^[a-zA-Z0-9_-]{1,64}$/.test(appName))return null;
    if(!supportedAlgorithms.includes(algorithm)||/[\r\n]/u.test(ownerSub)||ownerSub.trim()!==ownerSub)return null;
    const upstream=new URL(issuer), requestURL=new URL(requestOrigin), parsedOrigins=rawOrigins.split(',').map(s=>new URL(s.trim()));
    const localTest=env.OIDC_LOCAL_TEST==='yes'&&loopback(requestURL)&&loopback(upstream)&&parsedOrigins.every(loopback);
    if(!localTest&&[upstream,requestURL,...parsedOrigins].some(u=>u.protocol!=='https:'))return null;
    const normalizedIssuer=upstream.origin+(upstream.pathname==='/'?'':upstream.pathname);
    if(normalizedIssuer!==issuer||upstream.pathname.endsWith('/')&&upstream.pathname!=='/'||upstream.username||upstream.password||upstream.hash||upstream.search||(appName&&upstream.pathname!=='/')||requestURL.origin!==requestOrigin||parsedOrigins.some(u=>u.username||u.password||u.pathname!=='/'||u.hash||u.search)||!parsedOrigins.some(u=>u.origin===requestOrigin))return null;
    const internal=optionalURL(env.OIDC_INTERNAL_BASE,localTest);
    const internalBase=internal?internal.origin+internal.pathname.replace(/\/$/,''):issuer;
    const token=optionalURL(env.OIDC_TOKEN_ENDPOINT,localTest);
    const jwks=optionalURL(env.OIDC_JWKS_URI,localTest);
    const authorize=optionalURL(env.OIDC_AUTHORIZATION_ENDPOINT,localTest);
    if(authorize&&authorize.origin!==upstream.origin)return null;
    return {issuer,internalBase,token,jwks,authorize,clientId,clientSecret,ownerSub,algorithm,appName,tokenAuth,generation,origin:requestOrigin,redirectUri:requestOrigin+END};
  }catch{return null;}
}
export function oidcIdentityKey(config){
  const parts=[config.issuer,config.clientId,config.clientSecret,config.ownerSub,config.algorithm,config.appName,config.tokenAuth];
  // Keep existing sessions and SSO verification valid when no routing settings change.
  if(config.internalBase!==config.issuer||config.token||config.jwks||config.authorize)parts.push(config.internalBase,config.token?.href,config.jwks?.href,config.authorize?.href);
  return JSON.stringify(parts);
}
async function fetchJSON(url,opts={}){
  const response=await fetch(url,{...opts,redirect:'manual',signal:AbortSignal.timeout(6000)});
  if(!response.ok||Number(response.headers.get('content-length'))>131072)throw new Error('OIDC response error');
  const reader=response.body?.getReader();if(!reader)throw new Error('Empty OIDC response');
  let bytes=0, result='';const decoder=new TextDecoder('utf-8',{fatal:true});
  for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>131072){await reader.cancel();throw new Error('Large OIDC response');}result+=decoder.decode(value,{stream:true});}
  return JSON.parse(result+decoder.decode());
}
function endpoint(origin,value){
  const url=new URL(value);
  if(url.origin!==origin||url.username||url.password||url.search||url.hash)throw new Error('OIDC endpoint origin differs');
  return url;
}
function underBase(path,base){return !base||path===base||path.startsWith(base+'/');}
function serverEndpoint(config,value){
  const issuer=new URL(config.issuer), internal=new URL(config.internalBase);
  if(config.internalBase===config.issuer)return endpoint(issuer.origin,value);
  const internalPath=internal.pathname==='/'?'':internal.pathname;
  const publicPath=issuer.pathname==='/'?'':issuer.pathname;
  const url=new URL(value);
  if(url.origin===internal.origin&&(internal.origin!==issuer.origin||internalPath)&&underBase(url.pathname,internalPath))return endpoint(internal.origin,value);
  endpoint(issuer.origin,value);
  const suffix=underBase(url.pathname,publicPath)?url.pathname.slice(publicPath.length):url.pathname;
  return new URL(config.internalBase+suffix);
}
async function discover(config){
  const key=JSON.stringify([config.issuer,config.internalBase,config.appName,config.algorithm,config.tokenAuth]);
  const saved=caches.get(key);
  if(saved&&saved.until>now())return saved.data;
  let data;
  try {
    data=await fetchJSON(`${config.internalBase}/.well-known/${config.appName?`${config.appName}/`:''}openid-configuration`);
  }catch(error){
    // Only bypass unavailable discovery, never metadata that fails validation.
    const authorize=config.authorize||(config.appName?new URL(config.issuer+'/login/oauth/authorize'):null);
    if(authorize&&config.token&&config.jwks)return {authorize,token:config.token,jwks:config.jwks};
    throw error;
  }
  if(data.issuer!==config.issuer||!data.response_types_supported?.includes('code')||!data.code_challenge_methods_supported?.includes('S256')||!data.id_token_signing_alg_values_supported?.includes(config.algorithm)||!(data.token_endpoint_auth_methods_supported??['client_secret_basic']).includes(config.tokenAuth))throw new Error('Missing OIDC capability');
  const out={authorize:endpoint(new URL(config.issuer).origin,data.authorization_endpoint),token:serverEndpoint(config,data.token_endpoint),jwks:serverEndpoint(config,data.jwks_uri)};
  caches.set(key,{until:now()+300,data:out});
  return out;
}
function redirect(location,{transaction=null,session=null,headers={}}={}){
  const h=new Headers({...headers,Location:location,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'});
  if(transaction!==null)h.append('Set-Cookie',transaction);
  if(session!==null)h.append('Set-Cookie',session);
  return new Response(null,{status:303,headers:h});
}
export async function handleOIDC(request,env,{security,createSession,generation}){
  const url=new URL(request.url);
  const config=oidcSettings(env,url.origin,generation);
  const close=stateCookie('',0);
  const deny=()=>redirect('/?sso=unavailable',{transaction:close,headers:security});
  if(!config||request.method!=='GET')return deny();
  const stateKey=state=>digest(config.generation?`${config.generation}:${state}`:state);
  try {
    if(url.pathname==='/auth/oidc/start'){
      if(!await allowLoginAttempt(request,env,'oidc'))return deny();
      const provider=await discover(config);
      const state=random(), nonce=random(), verifier=random(), stamp=now();
      const stateDigest=await stateKey(state);
      await env.DB.batch([
        env.DB.prepare('DELETE FROM oidc_transactions WHERE expires_at<=?').bind(stamp),
        env.DB.prepare('INSERT INTO oidc_transactions (state_digest,verifier,nonce,origin,expires_at) VALUES (?,?,?,?,?)').bind(stateDigest,verifier,nonce,url.origin,stamp+300)
      ]);
      const go=new URL(provider.authorize);
      go.search=new URLSearchParams({client_id:config.clientId,redirect_uri:config.redirectUri,response_type:'code',scope:'openid',state,nonce,code_challenge:b64url(await asBytes(verifier)),code_challenge_method:'S256'});
      return redirect(go.href,{transaction:stateCookie(state,300),headers:security});
    }
    const query=url.searchParams, state=query.get('state'), code=query.get('code');
    if(!opaque.test(state||'')||getState(request)!==state||query.getAll('state').length!==1||query.getAll('code').length!==1||!code||code.length>2048||query.has('error')||(query.has('iss')&&(query.getAll('iss').length!==1||query.get('iss')!==config.issuer)))return deny();
    const flow=await env.DB.prepare('DELETE FROM oidc_transactions WHERE state_digest=? AND origin=? AND expires_at>? RETURNING verifier,nonce').bind(await stateKey(state),url.origin,now()).first();
    if(!flow)return deny();
    const provider=await discover(config);
    const headers={'content-type':'application/x-www-form-urlencoded',accept:'application/json'};
    const form=new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:config.redirectUri,code_verifier:flow.verifier});
    if(config.tokenAuth==='client_secret_basic'){
      const enc=value=>new URLSearchParams([['v',value]]).toString().slice(2);
      headers.authorization=`Basic ${btoa(`${enc(config.clientId)}:${enc(config.clientSecret)}`)}`;
    }else{
      form.set('client_id',config.clientId);form.set('client_secret',config.clientSecret);
    }
    const tokens=await fetchJSON(provider.token,{method:'POST',headers,body:form});
    if(typeof tokens.id_token!=='string'||tokens.id_token.length>18000)return deny();
    const keys=createLocalJWKSet(await fetchJSON(provider.jwks));
    const {payload}=await jwtVerify(tokens.id_token,keys,{issuer:config.issuer,audience:config.clientId,algorithms:[config.algorithm],requiredClaims:['sub','iat','exp','nonce'],maxTokenAge:'10m',clockTolerance:'10s'});
    if(payload.nonce!==flow.nonce||(payload.sub!==config.ownerSub&&!validClaim(payload.sub))||(Array.isArray(payload.aud)&&payload.aud.length>1&&payload.azp!==config.clientId)||(payload.azp!==undefined&&payload.azp!==config.clientId))return deny();
    const identity=payload.sub===config.ownerSub?null:{sub:payload.sub,groups:claimsList(payload.groups)??[]};
    const session=await createSession(config,identity);
    if(!session)return deny();
    return redirect('/',{transaction:close,session,headers:security});
  } catch {return deny();}
}
