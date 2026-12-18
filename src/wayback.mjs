import {targetURL,bounded} from './link-indicators.mjs';
const archiveOrigin='https://web.archive.org';
const capture=/^\d{14}$/;
export function archiveHref(raw,snapshot,expectedStamp){
  const target=targetURL(raw);
  if(!target||new URL(raw).search||typeof snapshot!=='string')return null;
  try{
    const reported=new URL(snapshot);
    if(!['https:','http:'].includes(reported.protocol)||reported.hostname!=='web.archive.org'||reported.port||reported.username||reported.password||reported.search||reported.hash)return null;
    const match=/^\/web\/(\d{14})\/(https?:\/\/.+)$/.exec(reported.pathname);
    if(!match||(expectedStamp!==undefined&&match[1]!==expectedStamp))return null;
    // Historical captures can use HTTP, but require the exact same host and path.
    const original=new URL(match[2]);
    if(!['https:','http:'].includes(original.protocol)||original.port||original.username||original.password||original.search||original.hash||original.host!==target.host||original.pathname!==target.pathname)return null;
    return `${archiveOrigin}/web/${match[1]}/${original.href}`;
  }catch{return null;}
}
export async function findSnapshot(raw,request=fetch){
  const target=targetURL(raw);
  if(!target||new URL(raw).search)return null; // Some queries identify different pages, or contain secrets.
  const available=new URL('https://archive.org/wayback/available');available.searchParams.set('url',target.href);
  try{
    const response=await request(available,{method:'GET',redirect:'manual',credentials:'omit',headers:{accept:'application/json'},signal:AbortSignal.timeout(2600)});
    if(!response.ok){await response.body?.cancel();return null;}
    const bytes=await bounded(response,8192);
    if(!bytes)return null;
    const match=JSON.parse(new TextDecoder().decode(bytes))?.archived_snapshots?.closest;
    if(match?.available!==true||String(match.status)!=='200'||typeof match.timestamp!=='string'||!capture.test(match.timestamp)||typeof match.url!=='string')return null;
    return archiveHref(raw,match.url,match.timestamp);
  }catch{return null;}
}
