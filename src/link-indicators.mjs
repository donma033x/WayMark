import {staticSVG} from './favicon-svg.mjs';

const ICON_MAX=32*1024, HTML_MAX=64*1024, MANIFEST_MAX=16*1024;
const ICON_REQUEST_LIMIT=13, EXTERNAL_REQUEST_BUDGET=48;
const BROWSER_UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36';
const REDIRECTS=new Set([301,302,303,307,308]);
const MAX_ICONS_PER_RUN=3, MAX_CHECKS_PER_RUN=8;
export const MAX_PROBES=18;
export const ICON_TTL=60*60*24*7, NEGATIVE_TTL=60*60*24*2;
export const ICON_REFRESH_CRON='7 * * * *';
export const STALE_AFTER=60*90;

// The Worker never probes raw IPs, localhost/private suffixes or custom ports.
// Network access is scheduled, credential-free, bounded and never triggered by a guest.
export function targetURL(raw){
  try{
    const url=new URL(raw), h=url.hostname;
    if(url.protocol!=='https:'||url.port||url.username||url.password||h.length>253||!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/u.test(h)||/\.(?:local|localhost|lan|internal|intranet|home|corp|test|invalid|example|onion|arpa|ts\.net)$/u.test(h))return null;
    url.search='';url.hash='';return url;
  }catch{return null;}
}
export function publicIPv4(text){
  const [a,b,c,d]=String(text).split('.').map(Number);
  if(!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(text)||[a,b,c,d].some(x=>x>255))return false;
  return ![0,10,127].includes(a)&&a<224&&!(a===100&&b>=64&&b<=127)&&!(a===169&&b===254)&&!(a===172&&b>=16&&b<=31)&&!(a===192&&(b===168||b===0&&[0,2].includes(c)||b===88&&c===99))&&!(a===198&&([18,19].includes(b)||b===51&&c===100))&&!(a===203&&b===0&&c===113);
}
function publicIPv6(ip){return /^[23][0-9a-f]{3}:/i.test(ip)&&!/^2001:(?:0*:|db8:)|^2002:|^3fff:/i.test(ip);}
export async function bounded(response,max,keepPrefix=false){
  if(!response.body)return null;
  if(!keepPrefix&&Number(response.headers.get('content-length'))>max){await response.body.cancel();return null;}
  const reader=response.body.getReader(), chunks=[];let size=0;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    if(value.byteLength>max-size){
      await reader.cancel();
      if(!keepPrefix)return null;
      chunks.push(value.subarray(0,max-size));size=max;break;
    }
    size+=value.byteLength;chunks.push(value);
    if(keepPrefix&&size===max){await reader.cancel();break;}
  }
  const bytes=new Uint8Array(size);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return bytes;
}
export async function publicDNS(host,request=fetch,deadline){
  const attempts=await Promise.all(['A','AAAA'].map(async(type,i)=>{
    const url=new URL('https://cloudflare-dns.com/dns-query');url.searchParams.set('name',host);url.searchParams.set('type',type);
    const r=await request(url,{headers:{accept:'application/dns-json'},redirect:'manual',signal:deadline?AbortSignal.any([deadline,AbortSignal.timeout(2200)]):AbortSignal.timeout(2200)});
    if(!r.ok)throw Error('DNS unavailable');
    const bytes=await bounded(r,12000);if(!bytes)throw Error('DNS response unavailable');
    const data=JSON.parse(new TextDecoder().decode(bytes));
    if(data.Status!==0||data.TC===true)return null;
    const rrType=i?28:1, answers=(data.Answer??[]).filter(x=>x.type===rrType);
    return answers.map(x=>x.data);
  }));
  const [a,aaaa]=attempts;
  return !!a&&!!aaaa&&a.length+aaaa.length>0&&a.every(publicIPv4)&&aaaa.every(publicIPv6);
}
function fetchExternal(url,request,method,signal){
  return request(url,{method,redirect:'manual',signal});
}
export async function checkLink(target,request=fetch,dns=publicDNS){
  try{if(!await dns(target.hostname,request))return 'unknown';}
  catch{return 'unknown';}
  try{
    const signal=AbortSignal.timeout(3500);
    let response=await fetchExternal(target,request,'HEAD',signal);
    await response.body?.cancel();
    if(response.status===405||response.status===501){
      // Some services answer GET but reject HEAD. Do not download the page.
      response=await request(target,{method:'GET',redirect:'manual',signal,headers:{range:'bytes=0-0'}});
      await response.body?.cancel();
      if(response.status===405||response.status===501)return 'unknown';
    }
    // Authentication walls and redirects prove that the configured server answered.
    return response.status<400||[401,403].includes(response.status)?'up':response.status===429?'unknown':'down';
  }catch{return 'down';}
}
function statusWrite(db,job,result,stamp){
  return db.prepare(`INSERT INTO bookmark_health(bookmark_id,target,status,checked_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM bookmarks WHERE id=? AND check_enabled=1 AND url=?)
    ON CONFLICT(bookmark_id) DO UPDATE SET target=excluded.target,status=excluded.status,checked_at=excluded.checked_at WHERE excluded.checked_at>=bookmark_health.checked_at`).bind(job.id,job.url.href,result,stamp,job.id,job.savedURL);
}
export async function checkBookmarkNow(db,id,savedURL,request=fetch){
  const url=targetURL(savedURL);
  if(!url)return;
  const stamp=Math.floor(Date.now()/1000),result=await checkLink(url,request);
  await statusWrite(db,{id,url,savedURL},result,stamp).run();
}

const starts=(bytes,...values)=>values.every((n,i)=>bytes[i]===n);
export function rasterType(bytes){
  if(!bytes?.length)return null;
  if(starts(bytes,137,80,78,71,13,10,26,10))return 'image/png';
  if(starts(bytes,0,0,1,0))return 'image/vnd.microsoft.icon';
  if(starts(bytes,255,216,255))return 'image/jpeg';
  if(starts(bytes,71,73,70,56))return 'image/gif';
  if(starts(bytes,82,73,70,70)&&starts(bytes.subarray(8),87,69,66,80))return 'image/webp';
  return null;
}
// Same HTTPS/DNS policy as health checks. Preserve public asset queries, often
// used for versioning or resizing. Never forward the bookmark URL, cookies or referrers.
function assetURL(raw,base){
  if(typeof raw!=='string'||!raw.trim()||raw.length>2048)return null;
  try{
    const url=new URL(raw,base);
    if(!targetURL(url.href))return null;
    url.hash='';return url;
  }catch{return null;}
}
const media=r=>(r.headers.get('content-type')||'').split(';',1)[0].trim().toLowerCase();
const accept={page:'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',manifest:'application/manifest+json,application/json;q=0.9,*/*;q=0.1',icon:'image/svg+xml,image/png,image/webp,image/*;q=0.8,*/*;q=0.1'};

function iconScore({url,type,sizes,kind}){
  const ext=url.pathname.split('.').pop().toLowerCase();
  const svg=type==='image/svg+xml'||ext==='svg'||ext==='svgz';
  const dims=String(sizes||'').toLowerCase().split(/\s+/).map(v=>{
    const m=/^(\d{1,5})x(\d{1,5})$/.exec(v);return m?Math.min(Number(m[1]),Number(m[2])):0;
  });
  const size=Math.max(0,...dims);
  const png=type==='image/png'||ext==='png';
  const quality=svg?500:size>=64?(png?400:350):size===0?(kind==='apple'?325:png?305:300):200+size;
  return quality+(kind==='icon'?10:kind==='mask'?-400:0);
}
async function pageLinks(response){
  const bytes=await bounded(response,HTML_MAX,true);
  if(!bytes)return {icons:[]};
  const icons=[];let manifest,base,inBody=false;
  const parser=new HTMLRewriter().on('body',{element(){inBody=true;}})
    .on('base[href]',{element(e){if(!inBody&&!base)base=e.getAttribute('href');}})
    .on('link[rel][href]',{element(e){
      if(inBody)return;
      const rel=e.getAttribute('rel').toLowerCase().trim().split(/\s+/),href=e.getAttribute('href');
      if(rel.includes('manifest')){if(!manifest)manifest=href;return;}
      const kind=rel.includes('icon')?'icon':rel.some(x=>x==='apple-touch-icon'||x==='apple-touch-icon-precomposed')?'apple':rel.includes('mask-icon')?'mask':null;
      if(kind&&icons.length<32)icons.push({href,kind,type:e.getAttribute('type')||'',sizes:e.getAttribute('sizes')||''});
    }});
  await parser.transform(new Response(bytes,{headers:{'content-type':'text/html; charset=utf-8'}})).arrayBuffer();
  return {icons,manifest,base};
}
export async function fetchIcon(origin,request=fetch,dns=publicDNS,requestLimit=ICON_REQUEST_LIMIT){
  const start=assetURL(origin);
  if(!start)return null;
  const deadline=AbortSignal.timeout(6500), hosts=new Map();
  let remaining=requestLimit;
  const limited=(url,options)=>{
    if(remaining<=0)throw Error('Favicon request budget');
    remaining--;return request(url,options);
  };
  const get=async(url,kind)=>{
    const visited=new Set(),signal=AbortSignal.any([deadline,AbortSignal.timeout(3000)]);
    const reserve=kind==='manifest'?1:0; // A manifest is useful only if an icon can still be fetched.
    for(let hops=0;url&&hops<=3&&!signal.aborted&&remaining>reserve;hops++){
      if(visited.has(url.href))return null;
      visited.add(url.href);
      if(!hosts.has(url.hostname)){
        if(remaining<reserve+3)return null; // A/AAAA plus the asset request.
        hosts.set(url.hostname,await dns(url.hostname,limited,signal).catch(()=>false));
      }
      if(!hosts.get(url.hostname)||signal.aborted||remaining<=reserve)return null;
      const response=await limited(url,{method:'GET',redirect:'manual',signal,headers:{accept:accept[kind],'user-agent':BROWSER_UA}});
      if(response.ok)return {response,url};
      await response.body?.cancel();
      url=REDIRECTS.has(response.status)?assetURL(response.headers.get('location'),url):null;
    }
    return null;
  };
  const safely=async fn=>{try{return await fn();}catch{return null;}};
  const hit=await safely(()=>get(start,'page'));
  const candidates=[];
  let pageBase=start;
  if(hit){
    pageBase=hit.url;
    const {response,url}=hit;
    if(['text/html','application/xhtml+xml'].includes(media(response))){
      const links=await safely(()=>pageLinks(response));
      if(links){
        const base=assetURL(links.base,url)||url;
        for(const icon of links.icons){
          const asset=assetURL(icon.href,base);
          if(asset)candidates.push({...icon,url:asset});
        }
        const manifest=assetURL(links.manifest,base);
        // If the page has a manifest, its URLs are relative to its final URL,
        // not to the HTML page or the HTML <base>.
        if(manifest&&remaining>1){
          await safely(async()=>{
            const result=await get(manifest,'manifest');if(!result)return;
            const bytes=await bounded(result.response,MANIFEST_MAX);if(!bytes)return;
            const data=JSON.parse(new TextDecoder().decode(bytes));
            if(Array.isArray(data?.icons))for(const icon of data.icons.slice(0,32)){
              const asset=assetURL(icon?.src,result.url);
              if(asset)candidates.push({url:asset,kind:'manifest',type:typeof icon.type==='string'?icon.type:'',sizes:typeof icon.sizes==='string'?icon.sizes:''});
            }
          });
        }
      }
    }else await safely(()=>response.body?.cancel());
  }
  candidates.sort((a,b)=>iconScore(b)-iconScore(a));
  // Try declared icons in quality order; keep the conventional path as a fallback.
  const unique=[...new Map(candidates.map(({url})=>[url.href,url])).values()];
  const fallback=new URL('/favicon.ico',pageBase), original=new URL('/favicon.ico',start);
  const queue=[...unique.slice(0,4),fallback,original];
  const tried=new Set();
  for(const url of queue){
    if(remaining<=0||deadline.aborted)break;
    if(tried.has(url.href))continue;
    tried.add(url.href);
    const icon=await safely(async()=>{
      const hit=await get(url,'icon');if(!hit)return null;
      const type=media(hit.response);
      if(type&&!type.startsWith('image/')&&!['application/octet-stream','text/plain','application/xml','text/xml'].includes(type)){
        await hit.response.body?.cancel();return null;
      }
      const bytes=await bounded(hit.response,ICON_MAX),mime=rasterType(bytes);
      if(mime)return {bytes,mime};
      if(!bytes?.length||!['','image/svg+xml','application/octet-stream','text/plain','application/xml','text/xml'].includes(type))return null;
      const svg=staticSVG(bytes);
      return svg&&svg.byteLength<=ICON_MAX?{bytes:svg,mime:'image/svg+xml'}:null;
    });
    if(icon)return icon;
  }
  return null;
}
// Keep a working icon on a transient failure. If the image is identical, only
// advance the attempt timestamp. The optional guard protects an in-flight manual
// refresh if the owner edits, privatizes or removes its bookmark meanwhile.
function faviconWrite(db,origin,icon,stamp,bookmark){
  const guard=bookmark?"WHERE EXISTS(SELECT 1 FROM bookmarks WHERE id=? AND url=? AND visibility='public')":'WHERE true';
  return db.prepare(`INSERT INTO favicon_cache(origin,mime,bytes,checked_at) SELECT ?,?,?,? ${guard}
    ON CONFLICT(origin) DO UPDATE SET mime=COALESCE(excluded.mime,favicon_cache.mime),
      bytes=CASE WHEN excluded.mime IS NULL OR (favicon_cache.mime IS excluded.mime AND favicon_cache.bytes IS excluded.bytes) THEN favicon_cache.bytes ELSE excluded.bytes END,
      checked_at=excluded.checked_at WHERE excluded.checked_at>=favicon_cache.checked_at`
  ).bind(origin,icon?.mime??null,icon?.bytes?.buffer??null,stamp,...(bookmark?[bookmark.id,bookmark.url]:[]));
}
export async function refreshBookmarkIcon(db,bookmark,origin,request=fetch){
  const icon=await fetchIcon(origin,request), stamp=Math.floor(Date.now()/1000);
  const [before,stored]=await db.batch([
    db.prepare('SELECT mime, (mime IS ? AND bytes IS ?) AS same FROM favicon_cache WHERE origin=?').bind(icon?.mime??null,icon?.bytes?.buffer??null,origin),
    faviconWrite(db,origin,icon,stamp,bookmark)
  ]);
  if(!stored.meta.changes)return {status:'conflict'};
  const old=before.results[0];
  if(!icon)return {status:old?.mime?'retained':'missing'};
  return old?.same?{status:'unchanged'}:{status:'updated',bytes:icon.bytes};
}
export async function updateIndicators(env,stamp=Math.floor(Date.now()/1000),request=fetch,refreshCached=false){
  const [{results:links},{results:cache},{results:checks}]=await env.DB.batch([
    env.DB.prepare("SELECT id,url,visibility,check_enabled FROM bookmarks WHERE visibility='public' OR check_enabled=1 LIMIT 1000"),
    env.DB.prepare('SELECT origin,mime,checked_at FROM favicon_cache'),
    env.DB.prepare('SELECT bookmark_id,target,checked_at FROM bookmark_health')
  ]);
  const icons=new Map(cache.map(x=>[x.origin,x])), health=new Map(checks.map(x=>[x.bookmark_id,x]));
  const publicOrigins=new Set(), jobs=[];
  for(const row of links){
    const url=targetURL(row.url);
    if(!url)continue;
    if(row.visibility==='public')publicOrigins.add(url.origin);
    if(!refreshCached&&row.check_enabled){
      const saved=health.get(row.id), last=saved?.target===url.href?saved.checked_at:0;
      if(last+15*60<=stamp)jobs.push({id:row.id,url,savedURL:row.url,stamp:last});
    }
  }
  const iconJobs=[...publicOrigins].filter(origin=>{
    const hit=icons.get(origin);
    return refreshCached?!!hit?.mime&&hit.checked_at+ICON_TTL<=stamp:!hit||!hit.mime&&hit.checked_at+NEGATIVE_TTL<=stamp;
  }).sort((a,b)=>(icons.get(a)?.checked_at??0)-(icons.get(b)?.checked_at??0)).slice(0,MAX_ICONS_PER_RUN);
  jobs.sort((a,b)=>a.stamp-b.stamp);
  // Include the two DNS calls and every redirect in the Free-plan fetch budget.
  const checkCount=Math.min(jobs.length,MAX_CHECKS_PER_RUN);
  const requestLimit=Math.min(ICON_REQUEST_LIMIT,Math.floor((EXTERNAL_REQUEST_BUDGET-4*checkCount)/Math.max(1,iconJobs.length)));
  const stores=[];
  const work=jobs.slice(0,checkCount).map(job=>async()=>{
    const result=await checkLink(job.url,request);
    stores.push(statusWrite(env.DB,job,result,stamp));
  });
  for(const origin of iconJobs)work.push(async()=>{
    const icon=await fetchIcon(origin,request,publicDNS,requestLimit);
    stores.push(faviconWrite(env.DB,origin,icon,stamp));
  });
  // Leave two connection slots for D1. Each job can use two simultaneous DNS exchanges.
  for(let i=0;i<work.length;i+=2)await Promise.all(work.slice(i,i+2).map(run=>run()));
  if(!refreshCached)for(const icon of cache)if(!publicOrigins.has(icon.origin))stores.push(env.DB.prepare('DELETE FROM favicon_cache WHERE origin=? AND checked_at<=?').bind(icon.origin,stamp));
  if(stores.length)await env.DB.batch(stores.slice(0,36));
}
