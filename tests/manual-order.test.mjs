import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

function statements(source){
  return source.replace(/^[\t ]*--.*$/gm,'').replace(/CREATE TRIGGER[\s\S]+?END;/g,match=>match.replaceAll(';','\x01')+';').split(';').map(s=>s.replaceAll('\x01',';').trim()).filter(Boolean);
}
test('Migrates the old visible order, then persists cross-pin desktop and touch drag in the guest order',async()=>{
  const password='manual-order-fixture-password',salt='11111111111111111111111111111111';
  const verifier=`${salt}.${createHash('sha256').update(`${salt}:${password}`).digest('hex')}`;
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'waymark',modules:true,scriptPath:'dist/waymark-single-file.js',compatibilityDate:'2026-12-18',bindings:{ADMIN_VERIFIER:verifier},d1Databases:{DB:'waymark-manual-order'}}]}));
  const browser=await chromium.launch();
  const group='Manual order fixture';
  const ids=['seed-alpha','seed-beta','seed-charlie','seed-delta'];
  try{
    const db=await mf.getD1Database('DB');
    const schema=await readFile('dist/waymark-d1.sql','utf8');
    const all=schema.split('-- 0009_manual_order.sql')[0];
    await db.batch(statements(all).map(x=>db.prepare(x)));
    await db.prepare('DELETE FROM bookmarks').run();
    for(const [i,id] of ids.entries()){
      await db.prepare('INSERT INTO bookmarks(id,title,url,description,group_name,tags_json,visibility,pinned,display_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(id,`Fixture ${i+1}`,`https://bookmark.demo.site/${i}`,'',group,'[]',i===2?'private':'public',i===1?1:0,i*10,1,1).run();
    }
    const old=await db.prepare('SELECT id,pinned,visibility,updated_at FROM bookmarks ORDER BY pinned DESC,display_order,title,id').all();
    const migrate=await readFile('migrations/0009_manual_order.sql','utf8');
    await db.batch(statements(migrate).map(x=>db.prepare(x)));
    assert.deepEqual((await db.prepare('SELECT id,pinned,visibility,updated_at FROM bookmarks ORDER BY display_order').all()).results,old.results);
    const later=schema.slice(schema.indexOf('-- 0010_weekly_link_audit.sql'));
    await db.batch(statements(later).map(x=>db.prepare(x)));
    const base=(await mf.ready).origin;
    const rows=async()=>(await (await mf.dispatchFetch(base+'/api/bookmarks')).json()).bookmarks.map(b=>b.id);
    assert.deepEqual(await rows(),[ids[1],ids[0],ids[3]]);
    const guestPost=await mf.dispatchFetch(base+'/api/order',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({id:ids[1],group,beforeId:null})});
    assert.equal(guestPost.status,401);
    const getOrder=page=>page.locator('.card').evaluateAll(nodes=>nodes.map(n=>n.dataset.id));
    const check=async(page,expected)=>assert.deepEqual(await getOrder(page),expected);
    async function begin(page){
      await page.goto(base);await page.getByRole('button',{name:'登录',exact:true}).click();await page.getByLabel('管理密码').fill(password);await page.locator('#password-submit').click();
      await page.getByRole('button',{name:'管理',exact:true}).click();await page.getByRole('button',{name:'开始排序'}).click();
    }
    const desktop=await browser.newPage({viewport:{width:1360,height:850}});
    await desktop.addInitScript(()=>{
      window.orderMotion=0;const animate=Element.prototype.animate;
      Element.prototype.animate=function(frames,...options){
        if(this.matches('.card')&&frames[0]?.translate&&frames[1]?.translate==='0 0'&&options[0]?.duration===300)window.orderMotion++;
        return animate.call(this,frames,...options);
      };
    });
    await begin(desktop);await check(desktop,[ids[1],ids[0],ids[2],ids[3]]);
    const card=(page,id)=>page.locator(`[data-id="${id}"]`);
    const target=card(desktop,ids[3]);const r=await target.boundingBox();
    const saved=()=>desktop.getByText('顺序已保存。',{exact:true}).waitFor();
    await card(desktop,ids[1]).dragTo(target,{targetPosition:{x:12,y:r.height-7}});
    await saved();await check(desktop,[ids[0],ids[2],ids[3],ids[1]]);assert.ok(await desktop.evaluate(()=>window.orderMotion>0));
    assert.deepEqual(await rows(),[ids[0],ids[3],ids[1]]);
    if(process.env.WAYMARK_SHOTS)await desktop.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-order-desktop.png'),animations:'disabled'});
    await desktop.close();

    const phone=await browser.newPage({viewport:{width:390,height:850},isMobile:true,hasTouch:true,deviceScaleFactor:1});
    await begin(phone);await check(phone,[ids[0],ids[2],ids[3],ids[1]]);
    await phone.locator('#order-tip').evaluate(n=>n.scrollIntoView({block:'start'}));
    const source=await card(phone,ids[1]).getByRole('button',{name:'拖动 Fixture 2'}).boundingBox();
    const destination=await card(phone,ids[0]).boundingBox();
    const x0=Math.round(source.x+source.width/2),y0=Math.round(source.y+source.height/2);
    const x1=Math.round(destination.x+destination.width/2),y1=Math.round(destination.y+8);
    const cdp=await phone.context().newCDPSession(phone);
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
    await touch('touchStart',x0,y0);
    for(let i=1;i<=12;i++)await touch('touchMove',x0+(x1-x0)*i/12,y0+(y1-y0)*i/12);
    await phone.locator(`[data-id="${ids[0]}"][data-drop-side="before"]`).waitFor();
    if(process.env.WAYMARK_SHOTS)await phone.screenshot({path:join(process.env.WAYMARK_SHOTS,'waymark-order-touch.png'),animations:'disabled'});
    await touch('touchEnd',x1,y1);
    await phone.getByText('顺序已保存。',{exact:true}).waitFor();await check(phone,[ids[1],ids[0],ids[2],ids[3]]);
    assert.deepEqual(await rows(),[ids[1],ids[0],ids[3]]);
    await phone.reload();await phone.getByRole('link',{name:'Fixture 2',exact:true}).waitFor();
    await check(phone,[ids[1],ids[0],ids[2],ids[3]]);
    const guest=await browser.newPage({viewport:{width:390,height:850},isMobile:true,hasTouch:true});
    await guest.goto(base);await guest.getByRole('link',{name:'Fixture 2',exact:true}).waitFor();
    await check(guest,[ids[1],ids[0],ids[3]]);assert.equal(await guest.locator('.drag-handle').count(),0);
    assert.equal((await db.prepare('SELECT pinned FROM bookmarks WHERE id=?').bind(ids[1]).first()).pinned,1);
  }finally{await browser.close();await mf.dispose();}
});
