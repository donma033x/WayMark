const ICON_MAX=32768, HTML_MAX=32768;
const MAX_ICONS_PER_RUN=3, MAX_CHECKS_PER_RUN=9;
export const MAX_PROBES=18;
export const ICON_TTL=60*60*24*14, NEGATIVE_TTL=60*60*24*2;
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
async function bounded(response,max){
  if(!response.body)return null;
  if(Number(response.headers.get('content-length'))>max){await response.body.cancel();return null;}
  const reader=response.body.getReader(), chunks=[];let size=0;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>max){await reader.cancel();return null;}
    chunks.push(value);
  }
  const bytes=new Uint8Array(size);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return bytes;
}
export async function publicDNS(host,request=fetch){
  const attempts=await Promise.all(['A','AAAA'].map(async(type,i)=>{
    const url=new URL('https://cloudflare-dns.com/dns-query');url.searchParams.set('name',host);url.searchParams.set('type',type);
    const r=await request(url,{headers:{accept:'application/dns-json'},redirect:'manual',signal:AbortSignal.timeout(2200)});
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
    const response=await fetchExternal(target,request,'HEAD',AbortSignal.timeout(3500));
    await response.body?.cancel();
    if(response.status===405||response.status===501)return 'unknown';
    // Authentication walls and redirects prove that the configured server answered.
    return response.status<400||[401,403].includes(response.status)?'up':response.status===429?'unknown':'down';
  }catch{return 'down';}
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
export async function fetchIcon(origin,request=fetch,dns=publicDNS){
  try{
    const start=new URL(origin);
    if(!await dns(start.hostname,request))return null;
    const signal=AbortSignal.timeout(5500);
    const getIcon=async url=>{
      const r=await fetchExternal(url,request,'GET',signal);
      if(!r.ok||!(r.headers.get('content-type')||'').match(/^(?:image\/(?:png|x-png|x-icon|vnd\.microsoft\.icon|jpeg|gif|webp)|application\/octet-stream)(?:;|$)/i)){
        await r.body?.cancel();return null;
      }
      const bytes=await bounded(r,ICON_MAX), mime=rasterType(bytes);
      return mime?{bytes,mime}:null;
    };
    const direct=await getIcon(new URL('/favicon.ico',start));
    if(direct)return direct;
    const page=await fetchExternal(start,request,'GET',signal);
    if(!page.ok||!(page.headers.get('content-type')||'').startsWith('text/html')){await page.body?.cancel();return null;}
    // Only use same-origin, explicitly declared icons, never redirects or cross-site CDN assets.
    const reader=page.body?.getReader();if(!reader)return null;
    const decoder=new TextDecoder();let html='',size=0;
    for(;;){
      const {done,value}=await reader.read();if(done)break;
      const slice=value.subarray(0,HTML_MAX-size);size+=slice.length;html+=decoder.decode(slice,{stream:true});
      if(size>=HTML_MAX||/<\/head\s*>/i.test(html)){await reader.cancel();break;}
    }
    let href;
    const find=new HTMLRewriter().on('link[rel][href]',{element(e){if(!href&&e.getAttribute('rel')?.toLowerCase().split(/\s+/).includes('icon'))href=e.getAttribute('href');}});
    await find.transform(new Response(html,{headers:{'content-type':'text/html'}})).arrayBuffer();
    if(!href)return null;
    const icon=new URL(href,start);
    if(icon.origin!==start.origin||icon.username||icon.password||icon.pathname==='/favicon.ico')return null;
    icon.hash='';return await getIcon(icon);
  }catch{return null;}
}
export async function updateIndicators(env,stamp=Math.floor(Date.now()/1000),request=fetch){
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
    if(row.check_enabled){
      const saved=health.get(row.id), last=saved?.target===url.href?saved.checked_at:0;
      if(last+15*60<=stamp)jobs.push({id:row.id,url,stamp:last});
    }
  }
  const iconJobs=[...publicOrigins].filter(origin=>{
    const hit=icons.get(origin);return !hit||hit.checked_at+(hit.mime?ICON_TTL:NEGATIVE_TTL)<=stamp;
  }).sort((a,b)=>(icons.get(a)?.checked_at??0)-(icons.get(b)?.checked_at??0)).slice(0,MAX_ICONS_PER_RUN);
  jobs.sort((a,b)=>a.stamp-b.stamp);
  // 9 health jobs × 3 requests + 3 icon jobs × 5 requests = at most 42 subrequests.
  const stores=[];
  const work=jobs.slice(0,MAX_CHECKS_PER_RUN).map(job=>async()=>{
    const result=await checkLink(job.url,request);
    stores.push(env.DB.prepare(`INSERT INTO bookmark_health(bookmark_id,target,status,checked_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM bookmarks WHERE id=? AND check_enabled=1)
      ON CONFLICT(bookmark_id) DO UPDATE SET target=excluded.target,status=excluded.status,checked_at=excluded.checked_at WHERE excluded.checked_at>=bookmark_health.checked_at`).bind(job.id,job.url.href,result,stamp,job.id));
  });
  for(const origin of iconJobs)work.push(async()=>{
    const icon=await fetchIcon(origin,request);
    stores.push(env.DB.prepare(`INSERT INTO favicon_cache(origin,mime,bytes,checked_at) VALUES(?,?,?,?)
      ON CONFLICT(origin) DO UPDATE SET mime=excluded.mime,bytes=excluded.bytes,checked_at=excluded.checked_at WHERE excluded.checked_at>=favicon_cache.checked_at`).bind(origin,icon?.mime??null,icon?.bytes?.buffer??null,stamp));
  });
  // Leave two connection slots for D1. Each job can use two simultaneous DNS exchanges.
  for(let i=0;i<work.length;i+=2)await Promise.all(work.slice(i,i+2).map(run=>run()));
  for(const icon of cache)if(!publicOrigins.has(icon.origin))stores.push(env.DB.prepare('DELETE FROM favicon_cache WHERE origin=? AND checked_at<=?').bind(icon.origin,stamp));
  if(stores.length)await env.DB.batch(stores.slice(0,36));
}
