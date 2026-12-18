// Local-only browser benchmark. Pass the prior standalone bundle as argv[2].
// Both versions get fresh Miniflare databases seeded with identical fixtures.
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const prior=process.argv[2];
if(!prior)throw Error('Usage: node scripts/benchmark-catalog.mjs /path/to/prior-standalone.js');
const schema=(await readFile('dist/waymark-d1.sql','utf8')).replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,s=>s.replaceAll(';','\x01')+';').split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean);
const browser=await chromium.launch();
const stats=rows=>Object.fromEntries(Object.keys(rows[0]).map(k=>{
  const values=rows.map(x=>x[k]).filter(Number.isFinite).sort((a,b)=>a-b);
  return [k,values.length?Math.round(values[Math.floor(values.length/2)]*10)/10:null];
}));
try{
  for(const [version,scriptPath] of [['before',prior],['after','dist/waymark-single-file.js']])for(const count of [8,500]){
    const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,script:await readFile(resolve(scriptPath),"utf8"),compatibilityDate:'2026-12-18',d1Databases:{DB:`fixture-${version}-${count}`}}]}));
    try{
      const db=await mf.getD1Database('DB');await db.batch(schema.map(s=>db.prepare(s)));
      await db.prepare('DELETE FROM bookmarks').run();
      for(let start=0;start<count;start+=50){
        const batch=[];
        for(let i=start;i<Math.min(start+50,count);i++){
          const title=i===count-1?'Release Unique Lantern':`Release handbook ${i+1}`;
          const id=`01234567-1234-1234-1234-${String(i).padStart(12,'0')}`;
          batch.push(db.prepare('INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,display_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,title,`https://site${i%27}.demo.site/resources/handbook-${i+1}`,'Public documentation for the release, examples and reference material.',`Fixture group ${String(i%10+1).padStart(2,'0')}`,'["Docs","Reference"]','public',i,1,1));
        }
        await db.batch(batch);
      }
      const base=(await mf.ready).origin;
      assert.match(base,/^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
      const html=Buffer.from(await (await fetch(base)).arrayBuffer());
      const json=Buffer.from(await (await fetch(base+'/api/bookmarks')).arrayBuffer());
      const loads=[];
      for(let run=0;run<3;run++){
        const page=await browser.newPage({viewport:{width:390,height:850},deviceScaleFactor:1,isMobile:true,hasTouch:true});
        try{
          const cdp=await page.context().newCDPSession(page);
          await cdp.send('Network.enable');
          await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:625000,uploadThroughput:312500});
          await page.addInitScript(()=>{
            const seen={};window.catalogBench=seen;
            new MutationObserver(()=>{
              if(!seen.firstCard&&document.querySelector('#results .card'))seen.firstCard=performance.now();
              if(!seen.interactive&&document.querySelector('#results .card')&&document.querySelector('#views button'))seen.interactive=performance.now();
            }).observe(document,{subtree:true,childList:true});
          });
          await page.goto(base,{waitUntil:'load'});await page.waitForFunction(()=>window.catalogBench.interactive);
          const initial=await page.evaluate(()=>{
            const navigation=performance.getEntriesByType('navigation')[0];
            const api=performance.getEntriesByType('resource').find(r=>new URL(r.name).pathname==='/api/bookmarks');
            return {htmlTTFB:navigation.responseStart,firstContentfulPaint:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,firstCardDOM:window.catalogBench.firstCard,interactive:window.catalogBench.interactive,domAfterFirstCard:window.catalogBench.interactive-window.catalogBench.firstCard,initialApiStart:api?.startTime,initialApiEnd:api?.responseEnd,initialApiDuration:api?.duration,initialCards:document.querySelectorAll('.card').length};
          });
          const expected=version==='after'?Math.min(72,count):count;
          assert.equal(initial.initialCards,expected);
          if(count===500&&version==='after'){
            await page.getByRole('button',{name:/显示更多/}).click();
            assert.equal(await page.locator('.card').count(),144);
          }
          const search=await page.evaluate(()=>{
            const input=document.querySelector('#search');
            const time=q=>{const start=performance.now();input.value=q;input.dispatchEvent(new Event('input'));return performance.now()-start;};
            const broadSearch=time('release'), narrowSearch=time('Unique Lantern');
            return {narrowSearch,broadSearch,found:document.querySelectorAll('.card').length,foundTitle:document.querySelector('.card h3')?.textContent};
          });
          assert.equal(search.found,1);assert.equal(search.foundTitle,'Release Unique Lantern');
          const directApiMs=await page.evaluate(async()=>{
            const start=performance.now();const res=await fetch('/api/bookmarks',{cache:'no-store'});await res.arrayBuffer();return performance.now()-start;
          });
          loads.push({...initial,broadSearch:search.broadSearch,narrowSearch:search.narrowSearch,directApiMs});
        }finally{await page.close();}
      }
      console.log(JSON.stringify({version,count,htmlBytes:html.length,htmlGzipBytes:gzipSync(html).length,apiBytes:json.length,apiGzipBytes:gzipSync(json).length,median:stats(loads),samples:loads}));
    }finally{await mf.dispose();}
  }
}finally{await browser.close();}
