import {fetchIcon} from '../../src/link-indicators.mjs';

export default {async fetch(req){
  const {routes,blocked=[],limit}=await req.json();
  const events=[];
  const fakeFetch=async(url,options)=>{
    const {href,hostname,searchParams}=new URL(url);
    events.push({href,redirect:options.redirect,headers:options.headers,method:options.method});
    if(hostname==='cloudflare-dns.com'){
      const privateHost=blocked.includes(searchParams.get('name'));
      return Response.json({Status:0,Answer:searchParams.get('type')==='A'?[{type:1,data:privateHost?'192.168.1.4':'93.184.216.34'}]:[]});
    }
    const r=routes[href];
    if(!r)return new Response(null,{status:404});
    if(r.needsBrowser&&!options.headers?.['user-agent']?.startsWith('Mozilla/5.0 '))return new Response(null,{status:403});
    const body=r.bytes?Uint8Array.from(r.bytes):r.body??null;
    return new Response(body,{status:r.status??200,headers:r.headers});
  };
  const icon=await fetchIcon('https://origin.demo.site',fakeFetch,undefined,limit);
  return Response.json({mime:icon?.mime??null,bytes:icon?Array.from(icon.bytes):null,events});
}};
