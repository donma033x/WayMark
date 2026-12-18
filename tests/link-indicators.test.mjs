import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {checkLink,fetchIcon,publicDNS,publicIPv4,rasterType,targetURL,updateIndicators,ICON_TTL,NEGATIVE_TTL} from '../src/link-indicators.mjs';
const png=await readFile('public/pwa-192.png');
const larger=await readFile('public/pwa-512.png');
const image=()=>new Response(png,{headers:{'content-type':'image/png'}});
const svg='<svg viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" fill="#226699" /></svg>';
function fakeNetwork(events){
  return async(input,options)=>{
    const url=new URL(input);
    events.push({url:url.href,method:options.method,redirect:options.redirect});
    assert.equal(options.redirect,'manual');
    if(url.hostname==='cloudflare-dns.com'){
      const rr=url.searchParams.get('type');
      const host=url.searchParams.get('name');
      return Response.json({Status:0,Answer:rr==='A'?[{type:1,data:host==='blocked.demo.site'?'192.168.1.4':'93.184.216.34'}]:[]});
    }
    if(options.method==='HEAD')assert.equal(options.headers,undefined);
    if(url.pathname==='/favicon.ico'){
      if(url.hostname==='down.demo.site')return new Response(svg,{headers:{'content-type':'image/svg+xml'}});
      if(url.hostname==='no-icon.demo.site')return new Response(null,{status:404});
      return image();
    }
    if(options.method==='HEAD'&&url.hostname==='down.demo.site')return new Response(null,{status:503});
    if(options.method==='HEAD'&&url.hostname==='ok.demo.site')return new Response(null,{status:302,headers:{Location:'https://other.site/redirected'}});
    return new Response(null,{status:404});
  };
}

test('targets, DNS checks, favicon formats and reachability classifications are bounded',async()=>{
  for(const raw of ['http://ok.demo.site/','https://localhost/','https://10.0.0.1/','https://10.1/','https://[::1]/','https://host.local/','https://username:password@ok.demo.site/','https://ok.demo.site:3000/'])assert.equal(targetURL(raw),null);
  assert.equal(targetURL('https://ok.demo.site/health?token=excluded#fragment').href,'https://ok.demo.site/health');
  for(const ip of ['127.1.2.3','192.168.0.1','172.31.255.255','100.64.0.10','198.19.1.2','169.254.169.254','224.0.0.1','1.1.1.300'])assert.equal(publicIPv4(ip),false);
  assert.equal(publicIPv4('93.184.216.34'),true);
  const events=[], request=fakeNetwork(events);
  assert.equal(await publicDNS('blocked.demo.site',request),false);
  assert.equal(await checkLink(targetURL('https://blocked.demo.site/health'),request),'unknown');
  assert.equal(await checkLink(targetURL('https://ok.demo.site/health?token=excluded'),request),'up');
  assert.equal(await checkLink(targetURL('https://down.demo.site/'),request),'down');
  assert.equal(await checkLink(targetURL('https://ok.demo.site/'),async()=>new Response(null,{status:405}),async()=>true),'unknown');
  assert.equal(events.some(x=>/token=|other\.site|https:\/\/blocked\.demo\.site/.test(x.url)),false);
  assert.equal(rasterType(new TextEncoder().encode('<svg></svg>')),null);
  assert.equal((await fetchIcon('https://ok.demo.site',request)).mime,'image/png');
  assert.equal(await fetchIcon('https://ok.demo.site',async()=>new Response(png,{headers:{'content-length':'35000','content-type':'image/png'}}),async()=>true),null);
});

test('D1 stores cron output once per origin, guest serves cached icon and status, mobile and desktop render it',async()=>{
  const password='test-only-long-password', salt='00000000000000000000000000000000';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  let manualBody=null;const manualEvents=[];
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-local-link-indicators'},outboundService:async req=>{
    const url=new URL(req.url);manualEvents.push(url.href);
    assert.equal(req.headers.get('cookie'),null);assert.equal(req.headers.get('referer'),null);
    if(url.hostname==='cloudflare-dns.com')return fakeNetwork([])(url,{redirect:'manual'});
    if(url.hostname==='ok.demo.site'&&req.method==='HEAD')return new Response(null,{status:302,headers:{location:'https://other.demo.site/no-fetch'}});
    if(url.hostname==='down.demo.site'&&req.method==='HEAD')return new Response(null,{status:503});
    if(url.hostname==='private.demo.site'&&req.method==='HEAD')return new Response(null,{status:405});
    if(url.hostname==='private.demo.site'&&req.method==='GET'){
      assert.equal(req.headers.get('range'),'bytes=0-0');return new Response('x',{status:206});
    }
    if(url.hostname==='ok.demo.site'&&url.pathname==='/favicon.ico'&&manualBody)return new Response(manualBody,{headers:{'content-type':'image/png'}});
    return new Response(null,{status:404});
  }}]}));
  const browser=await chromium.launch();
  try{
    const db=await mf.getD1Database('DB');
    const source=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'');
    // Miniflare's console exec is line-based. Use preparing individual statements, with the trigger atomic.
    const sqls=source.replace(/CREATE TRIGGER[\s\S]+?END;/g,match=>match.replaceAll(';','\x01')+';').split(';').map(x=>x.replaceAll('\x01',';').trim()).filter(Boolean);
    await db.batch(sqls.map(x=>db.prepare(x)));
    await db.prepare('DELETE FROM bookmarks').run();
    const options={title:'Fixture status up',description:'Test link',group:'Indicator fixtures',tags:[],visibility:'public',pinned:false,statusEnabled:true};
    const login=await mf.dispatchFetch('http://localhost/api/login',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({password})});
    assert.equal(login.status,200,await login.clone().text());
    const cookie=login.headers.get('set-cookie').split(';')[0];
    const create=async body=>{
      const result=await mf.dispatchFetch('http://localhost/api/bookmarks',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json',cookie},body:JSON.stringify(body)});
      return {status:result.status,...await result.json()};
    };
    const a=await create({...options,url:'https://ok.demo.site/health?token=removed'});assert.equal(a.status,201,JSON.stringify(a));
    const duplicate=await create({...options,title:'Same origin',url:'https://ok.demo.site/other',statusEnabled:false});assert.equal(duplicate.status,201);
    const down=await create({...options,title:'Fixture status down',url:'https://down.demo.site/' });assert.equal(down.status,201);
    const privateItem=await create({...options,title:'Private only',url:'https://private.demo.site/',visibility:'private',statusEnabled:false});assert.equal(privateItem.status,201);
    const noIcon=await create({...options,title:'No icon',url:'https://no-icon.demo.site/',statusEnabled:false});assert.equal(noIcon.status,201);
    assert.equal((await create({...options,url:'https://127.0.0.1/health'})).status,422);
    const beforePrivate=(await (await mf.dispatchFetch('http://localhost/api/bookmarks',{headers:{cookie}})).json()).bookmarks.find(b=>b.id===privateItem.id);
    assert.equal(beforePrivate.status,undefined);
    const enablePrivate=await mf.dispatchFetch('http://localhost/api/bookmarks/'+privateItem.id,{method:'PUT',headers:{origin:'http://localhost','content-type':'application/json',cookie},body:JSON.stringify({...options,title:'Private only',url:'https://private.demo.site/?secret=omitted',visibility:'private'})});
    assert.equal(enablePrivate.status,200,await enablePrivate.clone().text());
    const ownPrivate=(await (await mf.dispatchFetch('http://localhost/api/bookmarks',{headers:{cookie}})).json()).bookmarks.find(b=>b.id===privateItem.id);
    assert.equal(ownPrivate.status,'up');assert.equal(ownPrivate.favicon,undefined);
    assert.equal(manualEvents.filter(x=>x==='https://private.demo.site/').length,2);
    assert.ok(!manualEvents.some(x=>x.includes('token=')||x.includes('secret=')||x.includes('other.demo.site')));
    const probeEvents=manualEvents.length;

    const now=Math.floor(Date.now()/1000), events=[];
    await updateIndicators({DB:db},now,fakeNetwork(events));
    assert.equal(events.filter(x=>x.url==='https://ok.demo.site/favicon.ico').length,1);
    assert.ok(!events.some(x=>x.url.includes('private.demo.site')||x.url.includes('token=')));
    const checked=events.length;
    await updateIndicators({DB:db},now+60,fakeNetwork(events));assert.equal(events.length,checked);
    const status=await (await mf.dispatchFetch('http://localhost/api/bookmarks')).json();
    assert.equal(status.bookmarks.length,4);assert.equal(status.bookmarks.find(b=>b.id===a.id).status,'up');assert.equal(status.bookmarks.find(b=>b.id===down.id).status,'down');
    assert.equal(status.bookmarks.find(b=>b.id===duplicate.id).status,undefined);
    const asset=await mf.dispatchFetch('http://localhost'+status.bookmarks.find(b=>b.id===a.id).favicon);assert.equal(asset.status,200,await asset.clone().text());
    assert.deepEqual(Buffer.from(await asset.arrayBuffer()),png);
    const svgURL='http://localhost'+status.bookmarks.find(b=>b.id===down.id).favicon;
    const servedSVG=await mf.dispatchFetch(svgURL);
    assert.equal(servedSVG.status,200);assert.equal(servedSVG.headers.get('content-type'),'image/svg+xml');
    assert.equal(servedSVG.headers.get('x-content-type-options'),'nosniff');
    assert.equal(servedSVG.headers.get('cross-origin-resource-policy'),'same-origin');
    assert.match(servedSVG.headers.get('content-security-policy'),/^sandbox; default-src 'none'/);
    assert.match(await servedSVG.text(),/<rect /);
    const heads=await mf.dispatchFetch(svgURL,{method:'HEAD'});
    assert.equal(heads.headers.get('content-type'),'image/svg+xml');assert.equal(await heads.text(),'');
    assert.equal(status.bookmarks.find(b=>b.id===noIcon.id).favicon,undefined);
    assert.equal(events.length,checked);
    assert.equal((await mf.dispatchFetch('http://localhost/api/favicon/'+privateItem.id)).status,404);
    const assetURL='http://localhost'+status.bookmarks.find(b=>b.id===a.id).favicon;
    assert.ok(!status.bookmarks.some(b=>b.faviconRefreshable));
    assert.equal((await mf.dispatchFetch(assetURL,{method:'POST',headers:{origin:'http://localhost'}})).status,401);
    assert.equal((await mf.dispatchFetch(assetURL,{method:'POST',headers:{origin:'https://outside.demo.site',cookie}})).status,403);
    assert.equal((await mf.dispatchFetch('http://localhost/api/favicon/'+privateItem.id,{method:'POST',headers:{origin:'http://localhost',cookie}})).status,404);
    assert.equal(manualEvents.length,probeEvents);
    const refresh=async()=>{
      const r=await mf.dispatchFetch(assetURL,{method:'POST',headers:{origin:'http://localhost',cookie}});
      assert.equal(r.status,200,await r.clone().text());return r.json();
    };
    assert.equal((await refresh()).status,'retained');
    assert.deepEqual(Buffer.from(await (await mf.dispatchFetch(assetURL)).arrayBuffer()),png);
    manualBody=png;
    assert.equal((await refresh()).status,'unchanged');
    const cached=await mf.dispatchFetch(assetURL,{headers:{'If-None-Match':asset.headers.get('etag')}});
    assert.equal(cached.status,304);
    assert.equal(cached.headers.get('cache-control'),'private, no-cache');

    for(const width of [1360,390]){
      const page=await browser.newPage({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});
      const base=(await mf.ready).origin;
      page.setDefaultTimeout(5000);await page.goto(base,{waitUntil:'domcontentloaded',timeout:6000});await page.locator(`[data-id="${a.id}"] img.favicon.ready`).waitFor();
      await page.getByText('在线',{exact:true}).waitFor();await page.getByText('无法访问',{exact:true}).waitFor();
      assert.equal(await page.locator(`[data-id="${a.id}"] img.favicon.ready`).evaluate(el=>el.naturalWidth),192);
      const vector=page.locator(`[data-id="${down.id}"] img.favicon.ready`);await vector.waitFor();
      assert.equal(await vector.evaluate(el=>el.naturalWidth),64);
      assert.equal(await page.locator(`[data-id="${noIcon.id}"] .badge`).textContent(),'N');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      if(process.env.WAYMARK_SHOTS)await page.screenshot({path:`${process.env.WAYMARK_SHOTS}/link-indicators-${width}.png`});
      if(width===390){
        await page.locator('#login-toggle').click();await page.locator('#login-form [name=password]').fill(password);await page.locator('#password-submit').click();
        await page.getByRole('button',{name:'编辑 Fixture status down'}).click();
        const toggle=page.getByRole('switch',{name:'检查主地址是否在线'});assert.ok(await toggle.isChecked());await toggle.uncheck();
        await page.getByRole('button',{name:'保存书签'}).click();await page.getByText('已保存修改。').waitFor();
        assert.equal(await page.getByText('无法访问',{exact:true}).count(),0);
        assert.equal(await page.locator('#refresh-icon').isVisible(),false);
        await page.getByRole('button',{name:'编辑 Fixture status up'}).click();
        await page.locator('#edit-form [name=url]').fill('https://unsaved.demo.site/');
        assert.equal(await page.locator('#refresh-icon').isVisible(),false);
        await page.locator('#edit-form [name=url]').fill('https://ok.demo.site/health?token=removed');
        manualBody=larger;
        await page.getByRole('button',{name:'刷新图标'}).click();await page.getByText('已刷新图标。').waitFor();
        if(process.env.WAYMARK_SHOTS)await page.screenshot({path:`${process.env.WAYMARK_SHOTS}/link-indicators-admin-refresh.png`});
        await page.keyboard.press('Escape');
        const updated=page.locator(`[data-id="${a.id}"] img.favicon.ready`);await updated.waitFor();
        assert.match(await updated.getAttribute('src'),/\?v=[a-f0-9]{64}$/);
        assert.equal(await updated.evaluate(img=>img.naturalWidth),512);
        assert.equal(await page.locator(`[data-id="${duplicate.id}"] img.favicon.ready`).evaluate(img=>img.naturalWidth),512);
        assert.ok(!manualEvents.slice(probeEvents).some(url=>url.includes('unsaved.demo.site')||url.includes('token=')||url.includes('private.demo.site')));

      }
      await page.close();
    }
    const latest=await db.prepare("SELECT max(checked_at) AS stamp FROM favicon_cache WHERE mime IS NOT NULL").first();
    const weekly=latest.stamp+ICON_TTL;
    await db.prepare('UPDATE bookmarks SET check_enabled=0').run();
    const weeklyNetwork=async(url,options)=>new URL(url).hostname==='cloudflare-dns.com'?fakeNetwork(events)(url,options):(events.push({url:String(url),method:options.method}),new Response(null,{status:404}));
    // Even an expired good hit is never fetched by the 15-minute miss job.
    events.length=0;
    await updateIndicators({DB:db},weekly,weeklyNetwork);
    assert.ok(events.some(x=>x.url==='https://no-icon.demo.site/favicon.ico'));
    assert.ok(!events.some(x=>x.url==='https://ok.demo.site/favicon.ico'||x.url==='https://down.demo.site/favicon.ico'));
    events.length=0;
    await updateIndicators({DB:db},now+ICON_TTL-1,weeklyNetwork,true);
    assert.equal(events.length,0);
    await updateIndicators({DB:db},weekly,weeklyNetwork,true);
    assert.ok(events.some(x=>x.url==='https://ok.demo.site/favicon.ico'));
    assert.ok(!events.some(x=>x.url==='https://no-icon.demo.site/favicon.ico'));
    assert.deepEqual(Buffer.from(await (await mf.dispatchFetch(assetURL)).arrayBuffer()),larger);
    events.length=0;
    await updateIndicators({DB:db},weekly+NEGATIVE_TTL-1,weeklyNetwork);
    assert.equal(events.length,0);
    await db.prepare('UPDATE bookmarks SET visibility=? WHERE id=?').bind('private',a.id).run();
    assert.equal((await mf.dispatchFetch('http://localhost/api/favicon/'+a.id)).status,404);
  }finally{await browser.close();await mf.dispose();}
});
