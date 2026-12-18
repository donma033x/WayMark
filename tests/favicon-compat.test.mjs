import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {staticSVG} from '../src/favicon-svg.mjs';
import {fetchIcon} from '../src/link-indicators.mjs';

const root='https://origin.demo.site/', origin=path=>new URL(path,root).href;
const png=[...await readFile('public/pwa-192.png')];
const ico=[0,0,1,0,1,0,16,16,0,0,1,0,32,0,8,0,0,0,22,0,0,0,0,0,0,0,0,0,0,0];
const webp=[...Buffer.from('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=', 'base64')];
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" /></svg>';
const page=markup=>({body:`<!doctype html><html><head>${markup}</head><body></body></html>`,headers:{'content-type':'Text/HTML; charset=utf-8'}});
const data=(bytes,type='application/octet-stream')=>({bytes,headers:{'content-type':type}});
const vector={body:svg,headers:{'content-type':'image/svg+xml'}};
const manifest=icons=>({body:JSON.stringify({icons}),headers:{'content-type':'application/manifest+json'}});
const redirect=(location,status=302)=>({status,headers:{location}});
let mf;
before(async()=>{
  const {outputFiles}=await build({entryPoints:['tests/fixtures/favicon-worker.mjs'],bundle:true,write:false,format:'esm'});
  mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'favicon-fixtures',modules:true,script:outputFiles[0].text,compatibilityDate:'2026-12-18'}]}));
});
after(async()=>{await mf?.dispose();});
async function run(routes,options={}){
  const res=await mf.dispatchFetch('http://localhost/',{method:'POST',body:JSON.stringify({routes,...options})});
  assert.equal(res.status,200,await res.clone().text());
  const result=await res.json();
  assert.ok(result.events.every(e=>e.redirect==='manual'&&!e.headers?.cookie&&!e.headers?.referer&&!e.headers?.authorization));
  result.paths=result.events.filter(e=>e.method==='GET').map(e=>e.href);
  return result;
}

test('SVG-only and mask-icon-only HTML are cached under the canonical SVG MIME',async()=>{
  for(const [rel,path] of [['icon','/icon.svg'],['mask-icon','/mask.svg']]){
    const result=await run({[root]:page(`<link rel="${rel}" type="image/svg+xml" href="${path}">`),[origin(path)]:vector});
    assert.equal(result.mime,'image/svg+xml');
    assert.match(Buffer.from(result.bytes).toString(),/<circle /);
    assert.deepEqual(result.paths,[root,origin(path)]);
  }
});
test('Apple touch icon variants and priority for regular SVG or 64+ PNG over small rel=shortcut icon',async()=>{
  for(const rel of ['apple-touch-icon','apple-touch-icon-precomposed']){
    const routes={[root]:page(`<link rel="shortcut ICON" sizes="16x16" href="/tiny.ico"><link rel="${rel}" sizes="180x180" href="/touch.png">`),[origin('/touch.png')]:data(png,'image/x-png'),[origin('/tiny.ico')]:data(ico,'image/x-icon')};
    let result=await run(routes);assert.equal(result.mime,'image/png');assert.equal(result.paths.at(-1),origin('/touch.png'));
    routes[root]=page(`<link rel="shortcut ICON" sizes="16x16" href="/tiny.ico"><link rel="${rel}" sizes="180x180" href="/touch.png"><link rel="icon" href="/icon.svg">`);
    routes[origin('/icon.svg')]=vector;
    result=await run(routes);assert.equal(result.mime,'image/svg+xml');assert.equal(result.paths.at(-1),origin('/icon.svg'));
  }
});
test('manifest-only site resolves paths against the redirected manifest URL and serves correctly typed WebP',async()=>{
  const result=await run({[root]:page('<link rel=manifest href=/app/start.webmanifest>'),[origin('/app/start.webmanifest')]:redirect('/pwa/site.webmanifest'),[origin('/pwa/site.webmanifest')]:manifest([{src:'icons/big.webp',sizes:'128x128',type:'image/webp'}]),[origin('/pwa/icons/big.webp')]:data(webp)});
  assert.equal(result.mime,'image/webp');assert.deepEqual(result.bytes,webp);assert.equal(result.paths.at(-1),origin('/pwa/icons/big.webp'));
});
test('browser UA, multi-hop HTTPS redirects, relative paths, base element, and an explicit public CDN',async()=>{
  const canonical='https://www.demo.site/final/page', middle=origin('/first'), cdn='https://cdn.demo.site/res/logo.png?v=2', local='https://www.demo.site/assets/logo.png?v=2';
  const result=await run({[root]:{...redirect(middle),needsBrowser:true},[middle]:redirect(canonical,308),[canonical]:{...page('<base href="../assets/"><link rel=icon href="logo.png?v=2#ignored">'),needsBrowser:true},[local]:redirect(cdn,307),[cdn]:{...data(png),needsBrowser:true}});
  assert.equal(result.mime,'image/png');assert.deepEqual(result.paths,[root,middle,canonical,local,cdn]);
  assert.deepEqual([...new Set(result.events.filter(e=>!e.method).map(e=>new URL(e.href).searchParams.get('name')))],['origin.demo.site','www.demo.site','cdn.demo.site']);
});
test('relative paths use the final page when there is no base and data URI is skipped',async()=>{
  const result=await run({[root]:redirect('/dir/landing'),[origin('/dir/landing')]:page('<link rel=icon href="data:image/png;base64,AA=="><link rel=icon href="assets/icon.png?v=7">'),[origin('/dir/assets/icon.png?v=7')]:data(png)});
  assert.equal(result.mime,'image/png');assert.equal(result.paths.at(-1),origin('/dir/assets/icon.png?v=7'));
  const absent=await run({[root]:page('<link rel=icon href="data:image/png;base64,AA==">')});
  assert.equal(absent.mime,null);assert.deepEqual(absent.paths,[root,origin('/favicon.ico')]);
});
test('falls back after HTML posing as a favicon, oversized assets and malformed or oversized manifests',async()=>{
  for(const m of [{body:'not json'}, {body:'x'.repeat(17*1024)}]){
    const result=await run({[root]:page('<link rel=icon href=/missing.svg><link rel=icon sizes=192x192 href=/too-large.png><link rel=manifest href=/app.json>'),[origin('/missing.svg')]:page('<title>Not an SVG</title>'),[origin('/too-large.png')]:data([...png,...Array(33*1024).fill(0)]),[origin('/app.json')]:m,[origin('/favicon.ico')]:data(ico)});
    assert.equal(result.mime,'image/vnd.microsoft.icon');assert.deepEqual(result.bytes,ico);
  }
});
test('rejects forbidden redirect destinations, checks DNS for every new host, and bounds loops and requests',async()=>{
  const blocked='https://blocked.demo.site/logo.svg';
  const result=await run({[root]:page('<link rel=icon href=/a.svg><link rel=icon href=/b.svg><link rel=icon href=/c.svg>'),[origin('/a.svg')]:redirect(blocked),[origin('/b.svg')]:redirect('http://origin.demo.site/icon.svg'),[origin('/c.svg')]:redirect('/c.svg'),[origin('/favicon.ico')]:data(ico)},{blocked:['blocked.demo.site']});
  assert.equal(result.mime,'image/vnd.microsoft.icon');assert.equal(result.paths.includes(blocked),false);
  assert.ok(result.events.some(e=>e.href.includes('name=blocked.demo.site')));
  assert.equal(result.paths.filter(p=>p===origin('/c.svg')).length,1);
  const routes={[root]:redirect('/one'),[origin('/one')]:redirect('/two'),[origin('/two')]:redirect('/three'),[origin('/three')]:redirect('/four')};
  const budget=await run(routes,{limit:6});
  assert.equal(budget.mime,null);assert.equal(budget.events.length,6);assert.ok(!budget.paths.includes(origin('/four')));
});
test('sanitized SVG keeps local gradients but drops scripts, event handlers, foreign content and external references',()=>{
  const clean=xml=>staticSVG(new TextEncoder().encode(xml));
  const active='<svg xmlns="http://www.w3.org/2000/svg" onload="noop()"><script>noop()</script><foreignObject><rect /></foreignObject><style>rect{fill:red}</style><image href="https://assets.demo.site/p.png"/><defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/></linearGradient></defs><rect width="10" height="10" fill="url(#g)" stroke="url(https://assets.demo.site/s.svg)" onclick="noop()"/></svg>';
  const output=new TextDecoder().decode(clean(active));
  assert.match(output,/fill="url\(#g\)"/);assert.match(output,/<linearGradient /);
  assert.doesNotMatch(output,/noop|foreignObject|<script|<style|<image|assets\.demo\.site/);
  for(const bad of ['<!DOCTYPE svg><svg><rect /></svg>','<svg><rect></svg>','<html><svg><rect /></svg></html>','<svg><defs><rect /></defs></svg>'])assert.equal(clean(bad),null);
});
test('favicon fetch times out and still tries conventional fallback when only the HTML request is slow',async()=>{
  const result=await fetchIcon(root,async(url,{signal})=>{
    if(new URL(url).pathname==='/favicon.ico')return new Response(Uint8Array.from(ico));
    return new Promise((resolve,reject)=>{
      const handle=setTimeout(()=>resolve(new Response(null,{status:404})),5000);
      signal.addEventListener('abort',()=>{clearTimeout(handle);reject(signal.reason);},{once:true});
    });
  },async()=>true);
  assert.equal(result.mime,'image/vnd.microsoft.icon');
});
