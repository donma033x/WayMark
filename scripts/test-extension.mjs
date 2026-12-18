// Local headed integration test; run with xvfb-run -a node scripts/test-extension.mjs on Linux.
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const profile=await mkdtemp(join(tmpdir(),'waymark-extension-'));
const serve=(title)=>createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html'});res.end(`<title>${title}</title>`);});
const source=serve('Extension fixture page'),dest=serve('WayMark destination');
for(const server of [source,dest])await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=server=>`http://127.0.0.1:${server.address().port}`;
const ext=resolve('extension');
const ctx=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:false,args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
try{
  const article=ctx.pages()[0];await article.goto(base(source)+'/reference?q=1');await article.bringToFront();
  execFileSync('xdotool',['key','alt+shift+y']);
  await new Promise(r=>setTimeout(r,400));
  if(process.env.WAYMARK_SHOTS)execFileSync('python',['-c',`from PIL import ImageGrab; ImageGrab.grab().save(${JSON.stringify(join(process.env.WAYMARK_SHOTS,'extension-toolbar.png'))})`]);
  const opened=ctx.waitForEvent('page',{timeout:5000});
  execFileSync('xdotool',['mousemove','900','163','click','1']);
  execFileSync('xdotool',['type',base(dest)]);
  execFileSync('xdotool',['key','Return']);
  await new Promise(r=>setTimeout(r,600));
  if(process.env.WAYMARK_SHOTS)execFileSync("python",["-c",`from PIL import ImageGrab; ImageGrab.grab().save(${JSON.stringify(join(process.env.WAYMARK_SHOTS,"extension-click.png"))})`]);
  const target=await opened;await target.waitForURL(new RegExp(`^${base(dest)}/#`));
  const draft=new URLSearchParams(new URL(target.url()).hash.slice(1));
  assert.equal(draft.get('waymark-share'),base(source)+'/reference?q=1');assert.equal(draft.get('save'),'later');
  const sourceUrl=base(source)+'/reference?q=1';
  const nativeMenu=async ()=>{
    await article.bringToFront();
    execFileSync('xdotool',['mousemove','250','230','click','3']);
    await new Promise(r=>setTimeout(r,400));
    if(process.env.WAYMARK_SHOTS)execFileSync('python',['-c',`from PIL import ImageGrab; ImageGrab.grab().save(${JSON.stringify(join(process.env.WAYMARK_SHOTS,'native-menu.png'))})`]);
    const opened=ctx.waitForEvent('page',{timeout:5000});
    execFileSync('xdotool',['mousemove','330','549','click','1']);
    const page=await opened;await page.waitForLoadState();return page;
  };
  const fromMenu=await nativeMenu();
  const menuDraft=new URLSearchParams(new URL(fromMenu.url()).hash.slice(1));
  assert.equal(menuDraft.get('waymark-share'),sourceUrl);assert.equal(menuDraft.get('save'),'bookmark');
  await fromMenu.close();
  const worker=ctx.serviceWorkers().find(w=>w.url().endsWith('/background.mjs'));
  await worker.evaluate(()=>chrome.storage.local.remove('origin'));
  const setup=await nativeMenu();
  assert.ok(setup.url().startsWith('chrome-extension://'));
  assert.equal(new URLSearchParams(new URL(setup.url()).hash.slice(1)).get('url'),sourceUrl);
  await setup.locator('#origin').fill(base(dest));
  const afterSetup=ctx.waitForEvent('page');await setup.getByRole('button',{name:'书签'}).click();
  const saved=await afterSetup;await saved.waitForLoadState();
  assert.equal(new URLSearchParams(new URL(saved.url()).hash.slice(1)).get('waymark-share'),sourceUrl);
  console.log('Unpacked Chromium extension: toolbar, native right-click, and first-use setup passed.');
}finally{
  await ctx.close();for(const server of [source,dest])server.close();await rm(profile,{recursive:true,force:true});
}
