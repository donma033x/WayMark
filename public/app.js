import {chooseAddress} from './address-choice.js';
import {sharedDraft} from './shared-link.js';
const landing=new URL(location.href);
const passwordURLParam=document.documentElement.dataset.passwordUrlParam;
let urlPassword;
if(passwordURLParam){
  const values=landing.searchParams.getAll(passwordURLParam);
  if(values.length===1&&values[0])urlPassword=values[0];
  landing.searchParams.delete(passwordURLParam);
  delete document.documentElement.dataset.passwordUrlParam;
  history.replaceState(null,'',landing.pathname+landing.search+landing.hash);
}
const shareKey='waymark-share-draft';
function rememberShare(draft,confirmed=false){
  try{if(draft)sessionStorage.setItem(shareKey,JSON.stringify({draft,confirmed,expires:Date.now()+15*60e3}));else sessionStorage.removeItem(shareKey);}catch{}
}
function stageShare(){
  const source=document.getElementById('shared-draft'), fragment=new URLSearchParams(location.hash.slice(1));
  const extension=fragment.has('waymark-share');
  if(source||extension){
    let draft=null;
    try{draft=source?JSON.parse(source.textContent):sharedDraft({url:fragment.get('waymark-share'),title:fragment.get('title'),mode:fragment.get('save')});}catch{}
    source?.remove();
    // Shared URLs never go into a query string or an identity-provider redirect.
    history.replaceState(null,'/', '/'+location.search);
    rememberShare(draft);
    return {draft,received:true};
  }
  try{
    const saved=JSON.parse(sessionStorage.getItem(shareKey));
    if(saved?.expires>Date.now())return {draft:sharedDraft(saved.draft),received:true,confirmed:saved.confirmed===true};
    sessionStorage.removeItem(shareKey);
  }catch{}
  return {draft:null,received:false};
}
let pendingShare=stageShare();
const $ = s => document.querySelector(s);
const list = $('#results'), views = $('#views'), groups = $('#groups'), tags = $('#tags'), search = $('#search');
const loadingTemplate=$('#loading-skeleton');
const mediaReduced=matchMedia('(prefers-reduced-motion: reduce)');
const feedbackAnimations=new Map();
function hasMotion(){return !mediaReduced.matches&&document.documentElement.dataset.motion!=='reduce';}
function feedback(element){
  if(!hasMotion()||!element?.animate)return;
  feedbackAnimations.get(element)?.cancel();
  const bounce=element.animate([{scale:'0.965'},{scale:'1.035',offset:0.56},{scale:'1'}],{duration:245,easing:'cubic-bezier(.2,.75,.25,1)'});
  feedbackAnimations.set(element,bounce);
  const clear=()=>{if(feedbackAnimations.get(element)===bounce)feedbackAnimations.delete(element);};
  bounce.onfinish=clear;bounce.oncancel=clear;
}
function clearMotion(){for(const animation of feedbackAnimations.values())animation.cancel();feedbackAnimations.clear();document.documentElement.classList.remove('motion-theme');}
mediaReduced.addEventListener('change',()=>{if(!hasMotion())clearMotion();});
function placeSkeleton(){if(!list.querySelector('.skeletons'))list.replaceChildren(loadingTemplate.content.cloneNode(true));}
if(list.getAttribute('aria-busy')!=='false')placeSkeleton();
const loginDialog = $('#login-dialog'), loginForm = $('#login-form'), editDialog = $('#edit-dialog'), editForm = $('#edit-form');
const shareDialog=$('#share-dialog'), linkAuditDialog=$('#link-audit-dialog');
const loginToggle = $('#login-toggle'), add = $('#add-top'), remove = $('#remove');
const toolsDialog=$('#tools-dialog'), moveDialog=$('#move-dialog'), addressDialog=$('#address-dialog'), moveForm=$('#move-form');
const groupAccessDialog=$('#group-access-dialog'),groupAccessForm=$('#group-access-form');
const runtimeDialog=$('#runtime-dialog'),runtimeForm=$('#runtime-form'),runtimeFields=$('#runtime-fields');
const networkNames={home:'家中 / 内网',vpn:'VPN',other:'其他'};
let network='auto', orderMode=false, dragId=null, moving=null, importFile=null, importStamp=null, activeIndex=-1;
let touchDrag=null, scrollDragFrame=0, dropMark=null, reorderBusy=false;
const addressFields=$('#alt-fields');
for(const [mode,label] of Object.entries(networkNames)){
  const row=document.createElement('fieldset');row.className='tool-section';const legend=document.createElement('legend');legend.textContent=label;row.append(legend);
  for(const [type,labelText,limit] of [['label','名称（可留空）',32],['url','网址',2000]]){
    const field=document.createElement('label');field.textContent=labelText;
    const input=document.createElement('input');input.name=`alt-${mode}-${type}`;input.maxLength=limit;if(type==='url')input.inputMode='url';field.append(input);row.append(field);
  }
  addressFields.append(row);
}
const paths = {
  search:'M21 21l-4.35-4.35 M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM2 12h20m-10-10a15 15 0 0 1 0 20 15 15 0 0 1 0-20z',
  lock:'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
  folder:'M3 6h7l2 2h9v11H3z',
  palette:'M12 3a9 9 0 1 0 0 18h1.1a1.9 1.9 0 0 0 1.4-3.2 1.3 1.3 0 0 1 1-2.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Zm-4 7h.1m3-3h.1m4 1h.1m2 3h.1',
  moon:'M20.8 14.5A9 9 0 0 1 9.5 3.2 9 9 0 1 0 20.8 14.5Z',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  menu:'M4 5h16 M4 12h16 M4 19h16',
  arrow:'M7 17 17 7M8 7h9v9',
  edit:'m4 15 11-11 5 5L9 20H4z M13 6l5 5',
  star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z'
};
function icon(name,size=16) {
  const ns='http://www.w3.org/2000/svg';
  const s=document.createElementNS(ns,'svg'), p=document.createElementNS(ns,'path');
  for (const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'})) s.setAttribute(k,v);
  p.setAttribute('d',paths[name]); s.append(p); return s;
}
$('#search-icon').replaceChildren(icon('search',17));
const el=(tag,cls,text)=>{const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n;};
const fold=v=>v.normalize('NFKC').toLowerCase();
const collator = new Intl.Collator('zh-CN',{numeric:true});
const state={items:[],auth:false,viewer:false,view:'all',group:null,tag:null,error:'',loaded:false,sso:false,ssoLabel:'SSO 登录',passwordEnabled:false};
const PAGE_SIZE=72;
let editing=null, editScroll=null, version=0, visibleLimit=PAGE_SIZE, lastScope;
const iconVersions=new Map();
const refreshIconButton=$('#refresh-icon'), iconRefreshResult=$('#icon-refresh-result');
const iconRefreshHint='重新抓取已保存的公开网址图标。同一主站的书签共用图标。';
let broadcast;
try { broadcast = new BroadcastChannel('waymark-auth'); } catch {}
async function api(path,opts={}) {
  const init={credentials:'same-origin',cache:'no-store',method:opts.method||'GET'};
  if (opts.body) {init.headers={'Content-Type':'application/json'};init.body=JSON.stringify(opts.body);}
  const r=await fetch(`/api/${path}`,init);
  const data=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(data.error||'操作失败，请稍后重试。');e.status=r.status;throw e;}
  return data;
}
function clearPrivate(){
  version++; state.auth=false;state.viewer=false;clearInbox(); state.items=state.items.filter(i=>i.visibility==='public');
  state.view='all'; state.group=null; state.tag=null;
  for(const d of [editDialog,toolsDialog,runtimeDialog,moveDialog,addressDialog,groupAccessDialog,linkAuditDialog])if(d.open)d.close();
  editForm.reset(); editing=null; moving=null; orderMode=false; endDrag(); network='auto'; resetImport(true);resetBrowserImport(true); $('#address-list').replaceChildren();render();
}
function setCatalog(data){
  if(state.auth&&!data.authenticated||state.viewer&&!data.viewer)clearPrivate();
  state.items=data.bookmarks;state.auth=data.authenticated;state.viewer=data.viewer===true;state.error='';state.sso=data.ssoAvailable===true;state.ssoLabel=data.ssoLabel||'SSO 登录';state.passwordEnabled=data.passwordEnabled===true;
}
async function load(){
  const id=++version;
  try{
    const data=await api('bookmarks'+location.search);
    if(id!==version)return;
    setCatalog(data);
  } catch { if(id!==version)return; clearPrivate(); state.error='书签暂时无法加载。'; }
  state.loaded=true; render();
}
function button(className, text, pressed, handler, iconName, count) {
  const b=el('button',className);b.type='button';b.setAttribute('aria-pressed',String(pressed));
  if(iconName){const holder=el('span');holder.append(icon(iconName,15));b.append(holder);}
  b.append(el('span','',text)); if(count!==undefined)b.append(el('b','',count));
  b.addEventListener('click',()=>{handler();const active=b.parentElement?b:[...document.querySelectorAll(`.${className}`)].find(q=>q.textContent===b.textContent);active?.focus({preventScroll:true});feedback(active);});return b;
}
function card(item){
  const box=el('article','card'), head=el('div','card-head');box.dataset.size=item.size||'normal';box.dataset.id=item.id;
  const badge=el('span','badge',Array.from(item.title)[0]?.toLocaleUpperCase() || '·');
  badge.setAttribute('aria-hidden','true');
  badge.dataset.color=String([...item.title].reduce((n,c)=>n+c.codePointAt(0),0)%5);
  if(item.favicon){
    const image=el('img','favicon');image.loading='lazy';image.alt='';image.width=24;image.height=24;
    image.addEventListener('load',()=>{badge.replaceChildren(image);image.classList.add("ready");},{once:true});
    const version=iconVersions.get(new URL(item.url).origin);
    image.src=version?`${item.favicon}?v=${version}`:item.favicon;badge.append(image);
  }
  const title=el('div','card-title'), h=el('h3');h.setAttribute('elementtiming','waymark-bookmark');
  const url=new URL(chosenAddress(item));
  const a=el('a','',item.title);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.title=item.title;
  h.append(a);title.append(h,el('div','domain',url.host));head.append(badge,title);
  if(state.auth){
    const controls=el('div','card-controls');
    if(orderMode){
      box.draggable=true;a.tabIndex=-1;a.addEventListener('click',e=>e.preventDefault());
      box.addEventListener('dragstart',e=>{
        if(e.target!==box||touchDrag||reorderBusy){e.preventDefault();return;}
        dragId=item.id;box.classList.add('is-dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',item.id);
      });
      box.addEventListener('dragend',endDrag);
      dropZone(box,item.group,item.id);
      const handle=el('button','edit-button drag-handle','⠿');handle.type='button';handle.setAttribute('aria-label',`拖动 ${item.title}`);handle.title='拖动排序';
      handle.addEventListener('pointerdown',e=>startHandleDrag(e,item.id,box));
      handle.addEventListener('pointermove',moveHandleDrag);
      handle.addEventListener('pointerup',dropHandleDrag);
      handle.addEventListener('pointercancel',endDrag);
      handle.addEventListener('lostpointercapture',endDrag);
      // Enter/Space on the drag handle opens the accessible move controls.
      handle.addEventListener('click',e=>{if(e.detail===0)openMove(item);});
      const b=el('button','edit-button','移动');b.type='button';b.setAttribute('aria-label',`移动 ${item.title}`);b.addEventListener('click',()=>openMove(item));controls.append(handle,b);
    }else{
      if(item.alternates?.length){const v=el('button','edit-button');v.type='button';v.setAttribute('aria-label',`选择 ${item.title} 的地址`);v.title='选择打开地址';v.append(icon('menu',15));v.addEventListener('click',()=>openAddresses(item));controls.append(v);}
      const b=el('button','edit-button');b.type='button';b.setAttribute('aria-label',`编辑 ${item.title}`);b.title=`编辑 ${item.title}`;b.append(icon('edit',15));b.addEventListener('click',()=>openEditor(item));controls.append(b);
    }
    head.append(controls);
  }else{const arrow=el('span','open-arrow');arrow.append(icon('arrow',16));head.append(arrow);}
  box.append(head);
  if(state.auth&&item.note){const note=el('p','private-note',item.note);note.title=item.note;box.append(note);}
  const meta=el('div','card-tail');
  if(item.visibility==='private'){const m=el('span','marker locked');m.append(icon('lock',10),document.createTextNode('私密'));meta.append(m);}
  if(item.status){
    const title={up:'在线',down:'无法访问',unknown:'无法确认',pending:'待确认'}[item.status];
    const status=el('span','marker service-mark',title);status.dataset.status=item.status;
    status.prepend(el('span','service-dot'));meta.append(status);
  }
  if(item.pinned){const m=el('span','marker locked');m.append(icon('star',10),document.createTextNode('置顶'));meta.append(m);}
  for(const tag of item.tags.slice(0,4)){meta.append(el('span','marker',`#${tag}`));}
  if(item.description||meta.children.length){
    const description=el('p','card-description',item.description||'');
    if(item.description)description.title=item.description;else description.setAttribute('aria-hidden','true');
    head.after(description);
  }
  if(meta.children.length)box.append(meta);
  return box;
}
const countGroups=items=>{const map=new Map();for(const item of items)map.set(item.group,(map.get(item.group)||0)+1);return map;};
function render(){
  $('#sso-entry').hidden=!state.sso;$('#sso-entry').textContent=state.ssoLabel;$('#sso-hint').hidden=!(state.sso&&state.passwordEnabled);$('#password-field').hidden=!state.passwordEnabled;$('#password-submit').hidden=!state.passwordEnabled;loginForm.elements.password.disabled=!state.passwordEnabled;loginToggle.hidden=!(state.auth||state.viewer||state.passwordEnabled||state.sso);
  loginToggle.textContent=(state.auth||state.viewer)?'退出登录':'登录'; add.hidden=!state.auth;$('#tools-toggle').hidden=!state.auth;$('#order-tip').hidden=!orderMode;list.classList.toggle('ordering',orderMode);search.disabled=orderMode;
  $('#access-label').textContent=state.auth?'已登录 · 管理模式':state.viewer?'已登录 · 分组访问':'公开导航';
  const scope = orderMode||state.view==='all'?state.items:state.items.filter(e=>e.visibility===state.view);
  const groupMap=countGroups(scope); const names=[...groupMap.keys()].sort(collator.compare);
  if(state.group!==null&&!groupMap.has(state.group)){groupMap.set(state.group,0);names.push(state.group);names.sort(collator.compare);}
  const choices=[['all','全部书签','grid',state.items.length],['public','公开书签','globe',state.items.filter(v=>v.visibility==='public').length]];
  if(state.auth||state.viewer)choices.push(['private','私密书签','lock',state.items.filter(v=>v.visibility==='private').length]);
  const inInbox=!orderMode&&state.auth&&state.view==='inbox';
  views.hidden=orderMode;tags.hidden=orderMode;
  $('#inbox').hidden=!inInbox;$('#catalog').hidden=inInbox;
  views.replaceChildren(...choices.map(([key,name,ic,num])=>button('navitem',name,state.view===key&&state.group===null,()=>{state.view=key;state.group=null;state.tag=null;render();},ic,num)),...(state.auth?[button('navitem','稍后读',inInbox,()=>{state.view='inbox';state.group=null;state.tag=null;render();loadInbox();},'folder')]:[]));
  if(inInbox){groups.replaceChildren(...[...countGroups(state.items)].sort((a,b)=>collator.compare(a[0],b[0])).map(([name,n])=>button('navitem',name,false,()=>{state.view='all';state.group=name;state.tag=null;render();},'folder',n)));return;}
  groups.replaceChildren(...names.map(n=>button('navitem',n,state.group===n,()=>{state.group=state.group===n?null:n;state.tag=null;render();},'folder',groupMap.get(n))));
  const byGroup=state.group===null?scope:scope.filter(i=>i.group===state.group);
  const tagMap=new Map();for(const i of byGroup) for(const t of i.tags)if(!tagMap.has(fold(t)))tagMap.set(fold(t),t);
  if(state.tag!==null&&!tagMap.has(state.tag))tagMap.set(state.tag,state.tag);
  tags.replaceChildren(...(tagMap.size?[button('tag','全部标签',state.tag===null,()=>{state.tag=null;render();})]:[]), ...[...tagMap].sort((a,b)=>collator.compare(a[1],b[1])).map(([key,t])=>button('tag',`# ${t}`,state.tag===key,()=>{state.tag=state.tag===key?null:key;render();})));
  const query=fold(search.value.trim()), terms=query.split(/\s+/u).filter(Boolean);
  const viewKey=JSON.stringify([state.view,state.group,state.tag,query,orderMode]);
  if(viewKey!==lastScope){lastScope=viewKey;visibleLimit=PAGE_SIZE;}
  const matches=byGroup.filter(i=>{
    if(!orderMode&&state.tag!==null&&!i.tags.some(t=>fold(t)===state.tag))return false;
    const hay=fold([i.title,i.url,i.description,i.group,...i.tags].join(' '));return terms.every(t=>hay.includes(t));
  });
  $('#results-title').textContent=state.group||choices.find(v=>v[0]===state.view)?.[1]||'全部书签';
  $('#results-count').textContent=state.loaded&&!state.error?`${matches.length} 个链接`:'';
  list.setAttribute('aria-busy',String(!state.loaded));
  if(!state.loaded){placeSkeleton();return;}
  if(state.error){const p=el('div','empty',state.error+' '), b=el('button','button','重试');b.addEventListener('click',load);p.append(b);list.replaceChildren(p);return;}
  if(!matches.length){list.replaceChildren(el('p','empty',terms.length||state.tag?'没有匹配的书签。试试换个关键词或标签。':state.view==='private'?'还没有私密书签。可以从「添加书签」开始。':'这个分组还没有书签。'));return;}
  const limit=orderMode?Infinity:visibleLimit;
  const more=()=>{
    if(matches.length<=limit)return;
    const button=el('button','button quiet more-cards',`显示更多（还有 ${matches.length-limit} 个）`);button.type='button';
    button.addEventListener('click',()=>{
      const anchor=searchCards().at(-1)?.dataset.id;
      visibleLimit+=PAGE_SIZE;render();
      // Focus the first revealed link without shifting the reader to the top.
      if(anchor){const cards=searchCards(), i=cards.findIndex(c=>c.dataset.id===anchor);cards[i+1]?.querySelector('a')?.focus({preventScroll:true});}
    });
    list.append(button);
  };
  if(terms.length){
    const ranked=matches.map(item=>({item,score:rank(item,terms)})).sort((a,b)=>b.score-a.score).slice(0,limit);
    const grid=el('div','grid');grid.append(...ranked.map(({item})=>card(item)));list.replaceChildren(grid);more();paintActive();return;
  }
  const byName=new Map();for(const i of matches){if(!byName.has(i.group))byName.set(i.group,[]);byName.get(i.group).push(i);}
  let remaining=limit;
  list.replaceChildren(...[...byName].sort((a,b)=>collator.compare(a[0],b[0])).flatMap(([name,items])=>{
    if(!remaining)return [];
    const section=el('section','group-block'), title=el('h3','group-head');title.append(icon('folder',15),el('span','',name));
    if(orderMode)dropZone(title,name,null);
    const grid=el('div','grid'), visible=items.slice(0,remaining);remaining-=visible.length;
    grid.append(...visible.map(card));section.append(title,grid);return [section];
  }));more();
}
function rank(item,terms){
  const name=fold(item.title), labels=item.tags.map(fold), group=fold(item.group), host=fold(new URL(item.url).hostname);
  return Number(name===terms.join(' '))*100+terms.reduce((n,t)=>n+(name.startsWith(t)?18:labels.includes(t)?14:name.includes(t)?9:host.includes(t)?5:group.includes(t)?3:1),0);
}
const searchCards=()=>[...list.querySelectorAll('.card')];
function paintActive(scroll=false){
  const cards=searchCards();if(activeIndex>=cards.length)activeIndex=cards.length-1;
  cards.forEach((x,i)=>{x.classList.toggle('keyboard-active',i===activeIndex);if(i===activeIndex&&scroll)x.scrollIntoView({block:'nearest'});});
}
search.addEventListener('input',()=>{activeIndex=search.value.trim()?0:-1;render();});
search.addEventListener('keydown',e=>{
  if(e.isComposing || e.ctrlKey || e.metaKey || e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();search.value='';activeIndex=-1;render();return;}
  if(!search.value.trim())return;
  const cards=searchCards();if(!cards.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();activeIndex=(activeIndex+(e.key==='ArrowDown'?1:-1)+cards.length)%cards.length;paintActive(true);
  }else if(e.key==='Enter'){
    e.preventDefault();cards[Math.max(activeIndex,0)].querySelector('a')?.click();
  }
});
window.addEventListener('keydown', e=>{if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('input,textarea,select,button,[contenteditable]')&&!document.querySelector('dialog[open]')&&!orderMode){e.preventDefault();search.focus();}});
const theme=$('#theme'), appearanceDialog=$('#theme-dialog'), packOptions=$('#pack-options'), modeOptions=$('#mode-options');
const modeNames={auto:'跟随系统',light:'浅色',dark:'深色'};
const registry=window.WaymarkThemes, motionSwitch=$('#reduce-motion');
let themeMotionTimer;
function applyAppearance(key,value){
  const root=document.documentElement;
  if(root.dataset[key]===value)return;
  if(hasMotion()){
    root.classList.add('motion-theme');
    // Establish the previous colors before changing tokens so CSS can interpolate them.
    getComputedStyle(document.body).backgroundColor;
    clearTimeout(themeMotionTimer);themeMotionTimer=setTimeout(()=>root.classList.remove('motion-theme'),420);
  }
  root.dataset[key]=value;paintAppearance(true);
}
function markReduced(){motionSwitch.checked=document.documentElement.dataset.motion==='reduce';}
motionSwitch.addEventListener('change',()=>{
  const root=document.documentElement;
  if(motionSwitch.checked){root.dataset.motion='reduce';clearMotion();}else delete root.dataset.motion;
  try{localStorage.setItem('waymark-reduced-motion',motionSwitch.checked?'yes':'no');}catch{}
});
function paintAppearance(save=false){
  const root=document.documentElement;
  const entry=registry.apply(root.dataset.themePack,root.dataset.theme,save);
  const artwork=$('.hero-art');if(artwork.getAttribute('src')!==entry.hero)artwork.src=entry.hero;
  theme.title=`外观设置 · ${entry.name} · ${modeNames[root.dataset.theme]}`;
  for(const radio of packOptions.querySelectorAll('input'))radio.checked=radio.value===entry.id;
  for(const radio of modeOptions.querySelectorAll('input'))radio.checked=radio.value===root.dataset.theme;
}
for(const entry of registry.catalog){
  const label=el('label','pack-choice'), input=el('input');input.type='radio';input.name='theme-pack';input.value=entry.id;
  const tile=el('span','pack-tile');tile.dataset.themePack=entry.id;tile.dataset.theme='light';
  const swatch=el('span','pack-swatch');swatch.setAttribute('aria-hidden','true');swatch.append(el('i'),el('i'),el('i'));
  const text=el('span','pack-label');text.append(el('strong','',entry.name),el('small','',entry.description));
  tile.append(swatch,text);label.append(input,tile);packOptions.append(label);
}
theme.replaceChildren(icon('palette',18));paintAppearance();
theme.addEventListener('click',()=>{paintAppearance();markReduced();appearanceDialog.showModal();});
packOptions.addEventListener('change',e=>{if(e.target.name==='theme-pack')applyAppearance('themePack',e.target.value);});
modeOptions.addEventListener('change',e=>{if(e.target.name==='color-mode')applyAppearance('theme',e.target.value);});
document.addEventListener('click',e=>{const b=e.target.closest('button:not(.tag):not(.navitem),#sso-entry');if(b&&!b.disabled)feedback(b);});
function forgetShare(){
  pendingShare={draft:null,received:false};
  try{sessionStorage.removeItem(shareKey);}catch{}
}
function promptShare(){
  if(!pendingShare.received||shareDialog.open)return;
  const draft=pendingShare.draft, confirm=$('#share-confirm');
  if(state.auth&&draft&&pendingShare.confirmed){void commitShare();return;}
  $('#share-name').textContent=draft?.title||'';$('#share-url').textContent=draft?.url||'';
  $('#share-error').hidden=true;confirm.hidden=!draft;
  $('#share-hint').textContent=!draft?'没找到可保存的网页链接。':state.auth?'确认后只会保存到你的路标。':'请先登录管理帐号，分享链接会保留在此标签页。';
  $('#share-cancel').textContent=draft?'取消':'关闭';
  confirm.textContent=!state.auth?'登录后保存':draft?.mode==='bookmark'?'继续添加书签':'加入稍后读';
  shareDialog.showModal();
}
function cancelShare(){forgetShare();shareDialog.close();}
$('#share-cancel').addEventListener('click',cancelShare);
shareDialog.querySelector('.close').addEventListener('click',cancelShare);
shareDialog.addEventListener('cancel',()=>forgetShare());
let savingShare=false;
async function commitShare(){
  const draft=pendingShare.draft, confirm=$('#share-confirm');if(!draft||savingShare)return;
  if(!state.auth){
    shareDialog.close();
    if(!state.viewer){pendingShare.confirmed=true;rememberShare(draft,true);loginToggle.click();}
    else{say('请退出分组访问，再以管理帐号登录。');forgetShare();}
    return;
  }
  if(draft.mode==='bookmark'){
    forgetShare();shareDialog.close();openEditor();
    editForm.elements.url.value=draft.url;
    editForm.elements.title.value=draft.title||new URL(draft.url).hostname;
    return;
  }
  confirm.disabled=true;savingShare=true;
  try{
    const result=await api('read-later',{method:'POST',body:{url:draft.url}});
    forgetShare();shareDialog.close();state.view='inbox';state.group=null;state.tag=null;render();loadInbox();say(result.already?'这条链接已在稍后读。':'已加入稍后读。');
  }catch(e){pendingShare.confirmed=false;rememberShare(draft);promptShare();const error=$('#share-error');error.textContent=e.message;error.hidden=false;}
  finally{confirm.disabled=false;savingShare=false;}
}
$('#share-confirm').addEventListener('click',commitShare);
let toastTimer;
function say(text){const t=$('#toast');t.textContent=text;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;t.textContent='';},3000);}
function error(form,text=''){const p=form.querySelector('.error');p.textContent=text;p.hidden=!text;}
for(const d of [loginDialog,editDialog,toolsDialog,runtimeDialog,moveDialog,addressDialog,appearanceDialog,groupAccessDialog,linkAuditDialog]) d.querySelector('.close').addEventListener('click',()=>d.close());
loginDialog.addEventListener('close',()=>loginForm.reset());
const restoreEditScroll=pos=>{if(pos&&state.auth)window.scrollTo({left:pos.x,top:pos.y,behavior:'instant'});};
editDialog.addEventListener('close',()=>{editForm.reset();editForm.querySelector('details').open=false;editing=null;restoreEditScroll(editScroll);editScroll=null;});
addressDialog.addEventListener('close',()=>$('#address-list').replaceChildren());
toolsDialog.addEventListener('close',()=>{resetImport(true);resetBrowserImport(true);});
moveDialog.addEventListener('close',()=>{moving=null;moveForm.reset();});
loginToggle.addEventListener('click',async()=>{
  if(!state.auth&&!state.viewer){error(loginForm);loginDialog.showModal();(state.sso?$('#sso-entry'):loginForm.elements.password).focus();return;}
  loginToggle.disabled=true;
  try{await api('logout',{method:'POST'});clearPrivate();broadcast?.postMessage('changed');await load();say(state.sso?'已退出路标。单点登录服务的会话未退出。':'已退出登录。');}catch(e){say(e.message);}finally{loginToggle.disabled=false;}
});
loginForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!state.passwordEnabled)return;const submit=loginForm.querySelector('[type=submit]');submit.disabled=true;error(loginForm);
  try{await api('login'+location.search,{method:'POST',body:{password:loginForm.elements.password.value}});loginDialog.close();await load();broadcast?.postMessage('changed');say('已登录。');promptShare();}
  catch(e){error(loginForm,e.message);loginForm.elements.password.select();}finally{submit.disabled=false;}
});
function visibilityHint(){
  const isPublic=editForm.elements.visibility.value==='public';$('#visibility-hint').textContent=isPublic?'所有访客都能看到这条书签。':'仅管理者及获该分组授权的用户可见。';
  $('#icon-tools').hidden=!editing?.faviconRefreshable||!isPublic||editForm.elements.url.value.trim()!==editing.url;
}
function openEditor(item){
  if(!state.auth)return;
  editing=item??null;editScroll=editing?{x:scrollX,y:scrollY}:null;error(editForm);editForm.reset();
  $('#edit-title').textContent=editing?'编辑书签':'添加书签';
  remove.hidden=!editing;iconRefreshResult.textContent=iconRefreshHint;
  $('#group-options').replaceChildren(...[...countGroups(state.items).keys()].sort(collator.compare).map(v=>{const o=el('option');o.value=v;return o;}));
  for(const [k,v] of Object.entries({title:item?.title??'',url:item?.url??'',description:item?.description??'',group:item?.group??state.group??'',tags:item?.tags.join(', ')??'',visibility:item?.visibility??'private'}))editForm.elements[k].value=v;
  editForm.elements.pinned.checked=!!item?.pinned;editForm.elements.statusEnabled.checked=!!item?.statusEnabled;editForm.elements.size.value=item?.size||'normal';editForm.elements.note.value=item?.note||'';
  for(const alt of item?.alternates||[]){editForm.elements[`alt-${alt.mode}-label`].value=alt.label;editForm.elements[`alt-${alt.mode}-url`].value=alt.url;}
  editForm.querySelector('details').open=!!(item?.note||item?.alternates?.length);
  visibilityHint();editDialog.showModal();
}
add.addEventListener('click',()=>openEditor());editForm.elements.visibility.addEventListener('change',visibilityHint);editForm.elements.url.addEventListener('input',visibilityHint);
refreshIconButton.addEventListener('click',async()=>{
  const item=editing;
  if(!state.auth||!item?.faviconRefreshable||$('#icon-tools').hidden)return;
  refreshIconButton.disabled=true;error(editForm);iconRefreshResult.textContent='正在抓取图标…';
  try{
    const result=await api(`favicon/${item.id}`,{method:'POST'});
    if(result.status==='updated'){
      iconVersions.set(new URL(item.url).origin,result.version);await load();
    }
    const message={updated:'已刷新图标。',unchanged:'图标没有变化。',retained:'这次没抓到，已保留原图标。',missing:'没有抓到可用图标，将继续显示首字母。'}[result.status];
    if(editDialog.open&&editing===item)iconRefreshResult.textContent=message||iconRefreshHint;
    else if(message)say(message);
  }catch(e){
    if(editing===item&&editDialog.open)iconRefreshResult.textContent=iconRefreshHint;
    await handleEditError(e);
  }finally{refreshIconButton.disabled=false;}
});
async function handleEditError(e){if(e.status===401){clearPrivate();await load();say('登录已过期。请重新登录。');}else error(editForm,e.message);}
editForm.addEventListener('submit',async e=>{
  e.preventDefault();error(editForm);
  const fields=editForm.elements;const body={...Object.fromEntries(['title','url','description','group','visibility'].map(k=>[k,fields[k].value])),tags:fields.tags.value.split(/[,，]/u).map(t=>t.trim()).filter(Boolean),pinned:fields.pinned.checked};
  body.statusEnabled=fields.statusEnabled.checked;body.size=fields.size.value;body.note=fields.note.value;
  body.alternates=Object.entries(networkNames).flatMap(([mode,label])=>{const url=fields[`alt-${mode}-url`].value.trim();const name=fields[`alt-${mode}-label`].value.trim();return url?[{mode,label:name||label,url}]:[];});
  if(body.visibility==='public'&&editing?.visibility!=='public'&&!confirm('这条书签的名称、网址、简介、分组和标签将对所有访客可见。继续公开？'))return;
  const id=editing?.id, position=editScroll, submit=editForm.querySelector('[type=submit]');submit.disabled=true;remove.disabled=true;
  try{
    await api(id?`bookmarks/${id}`:'bookmarks',{method:id?'PUT':'POST',body});
    editDialog.close();
    if(!id){state.view=body.visibility==='private'?'private':'all';state.group=body.group.trim().normalize('NFC');state.tag=null;search.value='';}
    await load();restoreEditScroll(position);say(id?'已保存修改。':'已添加书签。');
  }catch(e){await handleEditError(e);}finally{submit.disabled=false;remove.disabled=false;}
});
remove.addEventListener('click',async()=>{
  if(!editing||!confirm('删除这条书签？此操作无法撤销。'))return;
  const submit=editForm.querySelector('[type=submit]');remove.disabled=true;submit.disabled=true;error(editForm);
  try{await api(`bookmarks/${editing.id}`,{method:'DELETE'});editDialog.close();await load();say('已删除书签。');}
  catch(e){await handleEditError(e);}finally{remove.disabled=false;submit.disabled=false;}
});
function chosenAddress(item){return state.auth?chooseAddress(item,network,location.hostname):item.url;}
function openAddresses(item){
  if(!state.auth)return;
  $('#address-title').textContent=item.title;
  $('#address-list').replaceChildren(...[{label:'主地址',url:item.url},...(item.alternates||[])].map(({label,url})=>{
    const a=el('a','button',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(el('small','',new URL(url).host));return a;
  }));
  addressDialog.showModal();
}
function dropPosition(node,y,id){
  if(!node||!id||reorderBusy||!orderMode)return null;
  const {sortGroup:group,sortId:target}=node.dataset;
  if(target===id)return null;
  if(!target)return {group,beforeId:null,side:'end',node};
  const bounds=node.getBoundingClientRect();
  if(y<bounds.top+bounds.height/2)return {group,beforeId:target,side:'before',node};
  const peers=state.items.filter(item=>item.group===group&&item.id!==id);
  return {group,beforeId:peers[peers.findIndex(item=>item.id===target)+1]?.id??null,side:'after',node};
}
function markDrop(target){
  dropMark?.node.removeAttribute('data-drop-side');dropMark=target;
  if(target)target.node.dataset.dropSide=target.side;
}
function endDrag(){
  if(touchDrag?.active||dragId)list.querySelectorAll('.is-dragging').forEach(n=>n.classList.remove('is-dragging'));
  touchDrag=null;dragId=null;markDrop(null);
  cancelAnimationFrame(scrollDragFrame);scrollDragFrame=0;
}
async function dropBookmark(id,target){
  endDrag();if(!target)return;
  try{await submitMove(id,target.group,target.beforeId);say('顺序已保存。');}catch(e){say(e.message);}
}
function dropZone(node,group,id){
  node.dataset.sortGroup=group;if(id)node.dataset.sortId=id;
  node.addEventListener('dragover',e=>{
    const target=dropPosition(node,e.clientY,dragId);
    if(target){e.preventDefault();e.dataTransfer.dropEffect='move';markDrop(target);}
  });
  node.addEventListener('dragleave',e=>{if(dropMark?.node===node&&!node.contains(e.relatedTarget))markDrop(null);});
  node.addEventListener('drop',e=>{
    const id=dragId, target=dropPosition(node,e.clientY,id);
    if(target){e.preventDefault();e.stopPropagation();void dropBookmark(id,target);}
  });
}
function startHandleDrag(e,id,card){
  if(!e.isPrimary||e.button!==0||touchDrag||reorderBusy)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  touchDrag={pointer:e.pointerId,id,card,startX:e.clientX,startY:e.clientY,active:false};
}
function handleTarget(x,y,id){return dropPosition(document.elementFromPoint(x,y)?.closest('[data-sort-group]'),y,id);}
function scrollWhileDragging(){
  if(!touchDrag?.active)return;
  const {x,y,id}=touchDrag;
  const edge=Math.min(65,innerHeight/6);
  if(y<edge||y>innerHeight-edge){
    window.scrollBy({top:y<edge?-12:12,behavior:'instant'});markDrop(handleTarget(x,y,id));
  }
  scrollDragFrame=requestAnimationFrame(scrollWhileDragging);
}
function moveHandleDrag(e){
  if(touchDrag?.pointer!==e.pointerId)return;
  const d=touchDrag;d.x=e.clientX;d.y=e.clientY;
  if(!d.active){
    if(Math.hypot(d.x-d.startX,d.y-d.startY)<7)return;
    d.active=true;d.card.classList.add('is-dragging');scrollDragFrame=requestAnimationFrame(scrollWhileDragging);
  }
  markDrop(handleTarget(d.x,d.y,d.id));
}
function dropHandleDrag(e){
  if(touchDrag?.pointer!==e.pointerId)return;
  const {id,active}=touchDrag;
  if(active)void dropBookmark(id,handleTarget(e.clientX,e.clientY,id));else endDrag();
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&(dragId||touchDrag))endDrag();});
async function submitMove(id,group,beforeId){
  if(reorderBusy)throw Error('正在保存顺序，请稍候。');
  reorderBusy=true;
  try{await api('order',{method:'POST',body:{id,group,beforeId}});await load();}
  finally{reorderBusy=false;}
}
function movePeers(item){return state.items.filter(i=>i.group===item.group);}
function openMove(item){
  if(!state.auth)return;
  moving=item;error(moveForm);$('#move-name').textContent=item.title;
  const peers=movePeers(item), index=peers.findIndex(i=>i.id===item.id);
  $('#move-up').disabled=index<=0;$('#move-down').disabled=index===peers.length-1;
  $('#group-options').replaceChildren(...[...countGroups(state.items).keys()].sort(collator.compare).map(v=>{const o=el('option');o.value=v;return o;}));
  moveForm.elements.group.value=item.group;moveDialog.showModal();
}
async function shiftMove(direction){
  if(!moving)return;
  const item=moving, peers=movePeers(item), index=peers.findIndex(i=>i.id===item.id);
  const target=direction===-1?peers[index-1]?.id:peers[index+2]?.id;
  try{await submitMove(item.id,item.group,target||null);moveDialog.close();say('顺序已保存。');}catch(e){error(moveForm,e.message);}
}
$('#move-up').addEventListener('click',()=>shiftMove(-1));$('#move-down').addEventListener('click',()=>shiftMove(1));
moveForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!moving)return;
  try{await submitMove(moving.id,moveForm.elements.group.value,null);moveDialog.close();say('书签已移动。');}catch(err){error(moveForm,err.message);}
});
function stopOrder(){orderMode=false;endDrag();render();}
$('#order-done').addEventListener('click',stopOrder);
const runtimeLabels={
  OIDC_ISSUER:'公开签发方',OIDC_INTERNAL_BASE:'Worker 访问的基址',OIDC_CLIENT_ID:'客户端 ID',OIDC_CLIENT_SECRET:'客户端密钥',OIDC_OWNER_SUB:'管理员用户 ID（sub）',OIDC_LABEL:'SSO 按钮文字',
  OIDC_AUTHORIZATION_ENDPOINT:'备用授权端点',OIDC_TOKEN_ENDPOINT:'备用 Token 端点',OIDC_JWKS_URI:'备用 JWKS 端点',
  PASSWORD_LOGIN_MODE:'密码表单模式',PASSWORD_LOGIN_QUERY_PARAM:'紧急表单参数名',PASSWORD_URL_LOGIN_ENABLED:'带密码的网址直登',PASSWORD_URL_LOGIN_QUERY_PARAM:'网址直登参数名'
};
const modeLabels={visible:'始终显示',emergency:'仅紧急入口显示',off:'关闭'};
const runtimeChoices={PASSWORD_LOGIN_MODE:modeLabels,PASSWORD_URL_LOGIN_ENABLED:{false:'关闭',true:'开启'}};
let runtimeRevision,runtimeLoad=0;
const runtimeSave=runtimeForm.querySelector('[type=submit]');
const runtimeStatus=$('#runtime-status');
function selectFrom(choices,value){
  const select=el('select');
  for(const [key,label] of Object.entries(choices)){const option=el('option','',label);option.value=key;select.append(option);}
  select.value=value;return select;
}
function renderRuntime({revision,fields,effectivePasswordMode}){
  runtimeRevision=revision;
  runtimeStatus.textContent=`当前密码表单：${modeLabels[effectivePasswordMode]}。`;
  for(const [title,prefix,help] of [
    ['单点登录','OIDC_', '地址须使用 HTTPS。备用端点仅在发现请求失败时使用；只填你信任的服务地址。密钥保存后不会回显。修改 SSO 时请保留 Worker 的管理密码校验值。'],
    ['密码登录','PASSWORD_', '网址直登默认关闭。打开后，密码仍可能留在首次请求的服务器或代理记录中。管理密码校验值只能在 Worker 中更改。']
  ]){
    const group=el('fieldset','runtime-group');group.append(el('legend','',title),el('p','hint',help));
    for(const [key,label] of Object.entries(runtimeLabels).filter(([key])=>key.startsWith(prefix))){
      const current=fields[key],secret=key==='OIDC_CLIENT_SECRET',row=el('div','runtime-row');
      row.dataset.key=key;
      const value=el('span','runtime-value',secret?(current.configured?'已设置':'未设置'):(runtimeChoices[key]?.[current.value]??(current.value||'未设置')));
      const summary=el('div','runtime-label');summary.append(el('strong','',label),el('small','',current.source==='page'?'页面设置':'环境默认'),value);
      const action=selectFrom({keep:'不更改',set:secret?'替换密钥':'设为页面值',...(secret?{clear:'清空密钥并停用 SSO'}:{}),...(current.source==='page'?{env:'改用环境默认'}:{})},'keep');
      action.dataset.action='';action.setAttribute('aria-label',`${label}操作`);
      const input=runtimeChoices[key]?selectFrom(runtimeChoices[key],current.value):el('input');
      input.dataset.value='';input.setAttribute('aria-label',`${label}新值`);
      if(!runtimeChoices[key]){
        input.type=secret?'password':/ISSUER|BASE|ENDPOINT|URI/.test(key)?'url':'text';
        input.maxLength=4095;input.spellcheck=false;input.autocomplete=secret?'new-password':'off';
        if(!secret)input.value=current.value;
      }
      input.hidden=true;input.disabled=true;
      action.addEventListener('change',()=>{
        const show=action.value==='set';input.hidden=!show;input.disabled=!show;input.required=show&&secret;
        if(secret&&!show)input.value='';
        runtimeSave.disabled=![...runtimeFields.querySelectorAll('[data-action]')].some(item=>item.value!=='keep');
      });
      row.append(summary,action,input);group.append(row);
    }
    runtimeFields.append(group);
  }
}
$('#runtime-settings-open').addEventListener('click',async()=>{
  toolsDialog.close();error(runtimeForm);runtimeFields.inert=false;runtimeFields.replaceChildren();runtimeStatus.textContent='正在读取设置…';runtimeSave.disabled=true;
  const id=++runtimeLoad;runtimeDialog.showModal();
  try{const data=await api('admin/settings');if(runtimeDialog.open&&id===runtimeLoad)renderRuntime(data);}
  catch(e){if(runtimeDialog.open&&id===runtimeLoad){runtimeStatus.textContent='';error(runtimeForm,e.message);}}
});
runtimeDialog.addEventListener('close',()=>{if(!runtimeDialog.open){runtimeLoad++;runtimeFields.replaceChildren();}});
runtimeForm.addEventListener('submit',async e=>{
  e.preventDefault();if(runtimeSave.disabled)return;
  const changes={};
  for(const row of runtimeFields.querySelectorAll('[data-key]')){
    const action=row.querySelector('[data-action]').value;
    if(action!=='keep')changes[row.dataset.key]=action==='env'?null:action==='clear'?'':row.querySelector('[data-value]').value;
  }
  runtimeSave.disabled=true;runtimeFields.inert=true;error(runtimeForm);const id=runtimeLoad;
  try{
    const result=await api('admin/settings',{method:'PUT',body:{revision:runtimeRevision,changes}});
    if(runtimeDialog.open&&id===runtimeLoad)runtimeDialog.close();
    await load();broadcast?.postMessage('changed');
    say(result.reverify?'已保存。请重新完成一次 SSO 登录验证。':'已保存登录设置。');
  }catch(e){if(runtimeDialog.open&&id===runtimeLoad){error(runtimeForm,e.message);runtimeFields.inert=false;runtimeSave.disabled=false;}}
});

$('#start-order').addEventListener('click',()=>{toolsDialog.close();orderMode=true;state.view='all';state.group=null;state.tag=null;search.value='';activeIndex=-1;render();});
$('#tools-toggle').addEventListener('click',()=>{error(toolsDialog);$('#address-choice').value=network;$('#group-options').replaceChildren(...[...countGroups(state.items).keys()].sort(collator.compare).map(v=>{const o=el('option');o.value=v;return o;}));$('#browser-group').value=state.group??'';toolsDialog.showModal();});
$('#address-choice').addEventListener('change',e=>{network=e.target.value;render();});
const importInput=$('#import-file'), preserve=$('#import-public'), previewBox=$('#import-summary'), confirmImport=$('#import-commit');
function resetImport(clearFile=false){importFile=null;importStamp=null;previewBox.hidden=true;previewBox.replaceChildren();confirmImport.hidden=true;if(clearFile){importInput.value='';preserve.checked=false;}}
importInput.addEventListener('change',()=>resetImport());preserve.addEventListener('change',()=>resetImport());
async function download(full){
  error(toolsDialog);
  if(full&&!confirm('完整备份包含私密网址、备注和备用网址。请只保存在自己可访问的位置，继续？'))return;
  try{
    const data=await api(`export${full?'?scope=owner':''}`);const blob=new Blob([JSON.stringify(data)+'\n'],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=el('a');a.href=url;a.download=`waymark-${full?'backup':'public'}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }catch(e){error(toolsDialog,e.message);}
}
$('#export-public').addEventListener('click',()=>download(false));$('#export-owner').addEventListener('click',()=>download(true));
$('#import-preview').addEventListener('click',async e=>{
  resetImport();error(toolsDialog);if(!importInput.files.length){error(toolsDialog,'请先选择 JSON 文件。');return;}
  const file=importInput.files[0];if(file.size>1400000){error(toolsDialog,'文件过大（最多 1.4 MB）。');return;}
  const preservePublic=preserve.checked;e.target.disabled=true;
  try{
    const data=JSON.parse(await file.text());
    const {stamp,accepted,duplicates,invalid,items}=await api('import/preview',{method:'POST',body:{data,preservePublic}});
    if(!toolsDialog.open||importInput.files[0]!==file||preserve.checked!==preservePublic)return;
    importFile={data,preservePublic};importStamp=stamp;previewBox.hidden=false;
    previewBox.append(el('p','import-row',`可导入 ${accepted} 条 · 跳过重复 ${duplicates.length} 条 · 格式错误 ${invalid.length} 条`));
    for(const x of items){const row=el('div','import-row');row.append(el('strong','',x.title),el('span','',` · ${x.group} · ${x.visibility==='private'?'私密':'公开'}`));previewBox.append(row);}
    for(const bad of invalid.slice(0,8))previewBox.append(el('p','import-row',`第 ${bad.row} 条：${bad.error}`));
    if(!invalid.length&&accepted)confirmImport.hidden=false;
    if(invalid.length)previewBox.append(el('p','hint','请先修正错误条目，确认按钮才会出现。'));
  }catch(err){error(toolsDialog,err instanceof SyntaxError?'JSON 文件格式不正确。':err.message);}finally{e.target.disabled=false;}
});
confirmImport.addEventListener('click',async()=>{
  if(!importFile||!importStamp)return;
  if(importFile.preservePublic&&!confirm('保留文件中的公开标记。公开书签会对所有访客可见，继续？'))return;
  confirmImport.disabled=true;error(toolsDialog);
  try{const {added}=await api('import/commit',{method:'POST',body:{...importFile,stamp:importStamp}});resetImport(true);await load();say(`已导入 ${added} 条书签。`);}
  catch(e){resetImport();error(toolsDialog,e.message);}finally{confirmImport.disabled=false;}
});
const browserInput=$('#browser-file'), browserGroup=$('#browser-group'), browserVisibility=$('#browser-visibility'), browserSummary=$('#browser-summary'), browserCommit=$('#browser-commit');
let browserPlan=null,browserPreviewVersion=0;
function resetBrowserImport(clear=false){
  browserPreviewVersion++;browserPlan=null;browserSummary.hidden=true;browserSummary.replaceChildren();browserCommit.hidden=true;
  if(clear){browserInput.value='';browserGroup.value='';browserVisibility.value='private';}
}
for(const input of [browserInput,browserGroup,browserVisibility])input.addEventListener('input',()=>resetBrowserImport());
$('#browser-preview').addEventListener('click',async e=>{
  resetBrowserImport();error(toolsDialog);
  const file=browserInput.files[0], group=browserGroup.value.trim(), visibility=browserVisibility.value;
  if(!file||!group){error(toolsDialog,'请选择 HTML 文件并填写目标分组。');return;}
  if(file.size>1400000){error(toolsDialog,'文件过大（最多 1.4 MB）。');return;}
  const version=browserPreviewVersion;e.target.disabled=true;
  try{
    const {parseBrowserBookmarks,decodeBookmarkFile}=await import('./browser-bookmarks.js');
    const {data,skipped}=parseBrowserBookmarks(decodeBookmarkFile(await file.arrayBuffer()),{group,visibility});
    const form={data,preservePublic:visibility==='public'};
    const result=await api('import/preview',{method:'POST',body:form});
    if(!toolsDialog.open||version!==browserPreviewVersion)return;
    browserSummary.hidden=false;
    browserSummary.append(el('p','import-row',`可导入 ${result.accepted} 条 · 跳过重复 ${result.duplicates.length} 条 · 跳过非网页链接 ${skipped} 条 · 格式错误 ${result.invalid.length} 条`));
    for(const item of result.items)browserSummary.append(el('div','import-row',`${item.title} · ${item.group} · ${item.visibility==='private'?'私密':'公开'}`));
    for(const bad of result.invalid.slice(0,8))browserSummary.append(el('p','import-row',`第 ${bad.row} 条：${bad.error}`));
    if(result.accepted&&!result.invalid.length){browserPlan={...form,stamp:result.stamp};browserCommit.hidden=false;}
    browserSummary.scrollIntoView({block:'center'});
  }catch(err){if(version===browserPreviewVersion)error(toolsDialog,err.message);}finally{e.target.disabled=false;}
});
browserCommit.addEventListener('click',async()=>{
  const plan=browserPlan;
  if(!plan||plan.preservePublic&&!confirm('导入的书签将对所有访客可见。继续？'))return;
  browserCommit.disabled=true;error(toolsDialog);
  try{const {added}=await api('import/commit',{method:'POST',body:plan});resetBrowserImport(true);await load();say(`已导入 ${added} 条书签。`);}
  catch(err){resetBrowserImport();error(toolsDialog,err.message);}finally{browserCommit.disabled=false;}
});
const inboxForm=$('#inbox-form'),inboxItems=$('#inbox-items');let inboxVersion=0;
function clearInbox(){inboxVersion++;inboxForm.reset();error(inboxForm);inboxItems.replaceChildren();}
async function loadInbox(){
  const stamp=++inboxVersion;
  try{
    const {items}=await api('read-later');
    if(!state.auth||stamp!==inboxVersion)return;
    inboxItems.replaceChildren(...(items.length?items.map(item=>{
      const row=el('div','inbox-row'),label=el('div','inbox-link'),a=el('a','',item.title),done=el('button','button quiet','已读删除');
      a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';label.append(a,el('div','domain',new URL(item.url).hostname));
      done.type='button';done.setAttribute('aria-label',`已读删除 ${item.title}`);
      done.addEventListener('click',async()=>{done.disabled=true;try{await api(`read-later/${item.id}`,{method:'DELETE'});row.remove();if(!inboxItems.children.length)await loadInbox();say('已从稍后读移除。');}catch(err){error(inboxForm,err.message);done.disabled=false;}});
      row.append(label,done);return row;
    }):[el('p','empty','暂时没有稍后读链接。')]));
  }catch(err){if(stamp===inboxVersion)error(inboxForm,err.message);}
}
inboxForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!state.auth)return;
  const submit=inboxForm.querySelector('[type=submit]');submit.disabled=true;error(inboxForm);
  const url=inboxForm.elements.url.value;
  try{const result=await api('read-later',{method:'POST',body:{url}});inboxForm.reset();if(state.auth)await loadInbox();say(result.already?'这条链接已在稍后读。':'已加入稍后读。');}
  catch(err){if(state.auth)error(inboxForm,err.message);}finally{submit.disabled=false;}
});
let auditRevision=0;
linkAuditDialog.addEventListener('close',()=>{auditRevision++;$('#link-audit-issues').replaceChildren();$('#link-audit-summary').textContent='';});
$('#link-audit-open').addEventListener('click',async()=>{
  if(!state.auth)return;
  toolsDialog.close();const id=++auditRevision,summary=$('#link-audit-summary'),list=$('#link-audit-issues');
  summary.textContent='正在读取巡检…';list.replaceChildren();linkAuditDialog.showModal();
  try{
    const {counts,issues}=await api('admin/link-audit');if(id!==auditRevision)return;
    summary.textContent=`在线 ${counts.up} · 无法访问 ${counts.down} · 无法确认 ${counts.unknown} · 不支持 ${counts.unsupported} · 待检 ${counts.pending}`;
    list.replaceChildren(...issues.map(item=>{
      const row=el('li');const link=el('a','',item.title);link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';
      row.append(link,document.createTextNode(` · ${item.group} · ${item.visibility==='private'?'私密 · ':''}${item.status==='down'?'无法访问':'无法确认'}`));return row;
    }));
  }catch(err){if(id===auditRevision)summary.textContent=err.message;}
});
const accessFields=groupAccessForm.querySelector('fieldset');
let accessVersion=0,accessData=[];
function showGrants(){
  const {target,subs,groups}=groupAccessForm.elements,name=target.value;
  const matches=accessData.filter(g=>g.name===name);
  subs.value=matches.filter(g=>g.kind==='sub').map(g=>g.value).join('\n');
  groups.value=matches.filter(g=>g.kind==='group').map(g=>g.value).join('\n');
}
groupAccessForm.elements.target.addEventListener('change',showGrants);
groupAccessDialog.addEventListener('close',()=>{accessVersion++;accessData=[];groupAccessForm.reset();groupAccessForm.elements.target.replaceChildren();});
$('#group-access-open').addEventListener('click',async()=>{
  toolsDialog.close();error(groupAccessForm);accessFields.disabled=true;groupAccessDialog.showModal();const stamp=++accessVersion;
  try{
    const data=await api('admin/group-access');
    if(stamp!==accessVersion||!groupAccessDialog.open)return;
    if(!data.available){error(groupAccessForm,'请先在当前网址配置有效的 SSO。');return;}
    accessData=data.grants;
    const names=[...new Set([...data.groups,...data.grants.map(g=>g.name)])].sort(collator.compare);
    if(!names.length){error(groupAccessForm,'请先添加一个书签分组。');return;}
    groupAccessForm.elements.target.replaceChildren(...names.map(name=>el('option','',name)));
    if(names.includes(state.group))groupAccessForm.elements.target.value=state.group;
    showGrants();accessFields.disabled=false;
  }catch(err){if(stamp===accessVersion)error(groupAccessForm,err.message);}
});
groupAccessForm.addEventListener('submit',async e=>{
  e.preventDefault();if(accessFields.disabled||!state.auth)return;
  const {target,subs,groups}=groupAccessForm.elements;
  const split=text=>[...new Set(text.split(/\r?\n/u).map(s=>s.trim()).filter(Boolean))];
  const body={name:target.value,subs:split(subs.value),groups:split(groups.value)};
  if((body.subs.length||body.groups.length)&&!confirm(`允许指定的账号或群组查看「${body.name}」中的私密书签。保存？`))return;
  accessFields.disabled=true;error(groupAccessForm);const stamp=accessVersion;
  try{await api('admin/group-access',{method:'PUT',body});if(stamp===accessVersion)groupAccessDialog.close();say('已保存分组权限。');}
  catch(err){if(stamp===accessVersion){error(groupAccessForm,err.message);accessFields.disabled=false;}}
});
if(broadcast)broadcast.onmessage=()=>{clearPrivate();load();};
window.addEventListener('pagehide',()=>{if(state.auth||state.viewer)clearPrivate();});
window.addEventListener('pageshow',e=>{if(e.persisted)load();});
async function start(){
  if(landing.searchParams.get('sso')==='unavailable'){landing.searchParams.delete('sso');history.replaceState(null,'',landing.pathname+landing.search+landing.hash);say('单点登录未完成。请确认账号有路标或分组权限，再重试。');}
  if(urlPassword!==undefined){
    try{
      const login=api('login',{method:'POST',body:{password:urlPassword,fromURL:true}});
      urlPassword=undefined;
      await login;
      broadcast?.postMessage('changed');say('已登录。');
    }catch(e){say(e.message);}
  }
  const initial=$('#initial-catalog');
  if(initial&&pendingShare.received)initial.remove();
  else if(initial){
    try{
      const data=JSON.parse(initial.textContent);
      if(Array.isArray(data.bookmarks)){
        initial.remove();setCatalog(data);state.loaded=true;render();performance.mark('waymark-catalog-ready');promptShare();return;
      }
    }catch{/* The ordinary API is still available if bootstrapping fails. */}
    initial.remove();
  }
  await load();performance.mark('waymark-catalog-ready');promptShare();
}
start();
