export const settingKeys=Object.freeze([
  'OIDC_ISSUER','OIDC_INTERNAL_BASE','OIDC_CLIENT_ID','OIDC_CLIENT_SECRET','OIDC_OWNER_SUB','OIDC_LABEL',
  'OIDC_AUTHORIZATION_ENDPOINT','OIDC_TOKEN_ENDPOINT','OIDC_JWKS_URI',
  'PASSWORD_LOGIN_MODE','PASSWORD_LOGIN_QUERY_PARAM','PASSWORD_URL_LOGIN_ENABLED','PASSWORD_URL_LOGIN_QUERY_PARAM'
]);
export const oidcKeys=settingKeys.filter(k=>k.startsWith('OIDC_'));
const urls=new Set(['OIDC_ISSUER','OIDC_INTERNAL_BASE','OIDC_AUTHORIZATION_ENDPOINT','OIDC_TOKEN_ENDPOINT','OIDC_JWKS_URI']);
const secret='OIDC_CLIENT_SECRET';
const blockedText=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u;
export const modes=['visible','emergency','off'];
export const queryName=/^[A-Za-z0-9_-]{1,64}$/;
export async function readSettings(db){
  const row=await db.prepare('SELECT revision,oidc_generation,overrides FROM runtime_settings WHERE id=1').first();
  return {revision:row.revision,generation:row.oidc_generation,overrides:JSON.parse(row.overrides)};
}
export function effectiveEnv(env,settings){
  const merged={...env};
  for(const key of settingKeys)if(Object.hasOwn(settings.overrides,key))merged[key]=settings.overrides[key];
  return merged;
}
export function describeSettings(env,settings,effective){
  const fields=Object.fromEntries(settingKeys.map(key=>{
    const source=Object.hasOwn(settings.overrides,key)?'page':'env';
    if(key===secret)return [key,{source,configured:!!env[key]}];
    return [key,{source,value:effective[key]??env[key]??''}];
  }));
  return {revision:settings.revision,fields};
}
export function changeSettings(env,overrides,changes,fail){
  if(!changes||typeof changes!=='object'||Array.isArray(changes)||Object.keys(changes).length===0)fail(422,'请选择要保存的设置。');
  const next={...overrides};
  for(const [key,value] of Object.entries(changes)){
    if(!settingKeys.includes(key))fail(422,'包含不支持的设置。');
    if(value===null){delete next[key];continue;}
    if(typeof value!=='string'||value.length>=4096||blockedText.test(value))fail(422,`${key} 格式无效。`);
    if(urls.has(key)&&value!==''){
      const parsed=URL.canParse(value)?new URL(value):null;
      if(!/^https:\/\//i.test(value)||!parsed||parsed.protocol!=='https:'||/[?#\s\\]/u.test(value)||parsed.username||parsed.password)fail(422,`${key} 必须是完整的 HTTPS 地址，不能包含账号、密码、查询参数或片段。`);
      if(key==='OIDC_ISSUER'&&(value!==parsed.origin+(parsed.pathname==='/'?'':parsed.pathname)||value.endsWith('/')||(env.OIDC_CASDOOR_APP&&parsed.pathname!=='/')))fail(422,'OIDC_ISSUER 必须与签发方完全一致，末尾不加 /；Casdoor 应用使用域名根地址。');
    }
    if(key==='OIDC_OWNER_SUB'&&value!==''&&(!/^[\x20-\x7e]{1,255}$/u.test(value)||value.trim()!==value))fail(422,'OIDC_OWNER_SUB 最多 255 个 ASCII 字符，首尾不能有空格。');
    if(key==='OIDC_LABEL'&&value.length>48)fail(422,'OIDC_LABEL 最多 48 个字符。');
    if(key==='PASSWORD_LOGIN_MODE'&&!modes.includes(value))fail(422,'请选择有效的密码登录模式。');
    if(key==='PASSWORD_URL_LOGIN_ENABLED'&&!['true','false'].includes(value))fail(422,'请选择是否开启网址直登。');
    if(key.endsWith('_QUERY_PARAM')&&!queryName.test(value))fail(422,`${key} 须为 1 至 64 个英文字母、数字、下划线或连字符。`);
    next[key]=value;
  }
  const changed=settingKeys.filter(k=>next[k]!==overrides[k]);
  const config=effectiveEnv(env,{overrides:next});
  const issuer=config.OIDC_ISSUER,authorize=config.OIDC_AUTHORIZATION_ENDPOINT;
  if(changed.some(k=>['OIDC_ISSUER','OIDC_AUTHORIZATION_ENDPOINT'].includes(k))&&issuer&&authorize&&URL.canParse(issuer)&&URL.canParse(authorize)&&new URL(issuer).origin!==new URL(authorize).origin&&(next.OIDC_AUTHORIZATION_ENDPOINT||next.OIDC_ISSUER))fail(422,'OIDC_AUTHORIZATION_ENDPOINT 必须与 OIDC_ISSUER 同源。');
  const formParam=config.PASSWORD_LOGIN_QUERY_PARAM, urlParam=next.PASSWORD_URL_LOGIN_QUERY_PARAM;
  if(changed.some(k=>k.endsWith('_QUERY_PARAM'))&&urlParam&&(urlParam==='sso'||urlParam===(queryName.test(formParam??'')?formParam:'login')))fail(422,'网址直登参数不能是 sso，也不能与密码表单参数相同。');
  return {next,changed};
}
export async function saveSettings(db,settings,next,bumpOIDC){
  return db.prepare('UPDATE runtime_settings SET overrides=?,revision=revision+1,oidc_generation=oidc_generation+? WHERE id=1 AND revision=?')
    .bind(JSON.stringify(next),+bumpOIDC,settings.revision).run();
}
