const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const collator=new Intl.Collator('zh-CN',{numeric:true});
const states={up:'在线',down:'无法访问',unknown:'无法确认',pending:'待确认'};
const sizes=new Set(['normal','compact','featured']);
const jsonText=data=>JSON.stringify(data).replace(/[<>&\u2028\u2029]/g,c=>`\\u${c.charCodeAt(0).toString(16).padStart(4,'0')}`);
const MAX_INITIAL_BYTES=192*1024, MAX_SERVER_CARDS=36;
const headingIcon='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h7l2 2h9v10H3z"/></svg>';
function card(item,first){
  const url=new URL(item.url);
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return '';
  const title=escape(item.title), letter=escape(Array.from(item.title)[0]?.toLocaleUpperCase()||'·');
  const shade=[...item.title].reduce((n,c)=>n+c.codePointAt(0),0)%5;

  const badges=`${item.visibility==='private'?'<span class="marker locked">私密</span>':''}${Object.hasOwn(states,item.status)?`<span class="marker service-mark" data-status="${item.status}"><span class="service-dot"></span>${states[item.status]}</span>`:''}${item.archive?`<a class="marker archive-link" href="${escape(item.archive)}" target="_blank" rel="noopener noreferrer">查看存档</a>`:''}${item.pinned?'<span class="marker locked">置顶</span>':''}${item.tags.slice(0,4).map(t=>`<span class="marker">#${escape(t)}</span>`).join('')}`;
  return `<article class="card" data-id="${escape(item.id)}" data-size="${sizes.has(item.size)?item.size:'normal'}"><div class="card-head"><span class="badge" data-color="${shade}" aria-hidden="true">${letter}</span><div class="card-title"><h3${first?' elementtiming="waymark-first-bookmark"':''}><a href="${escape(url.href)}" target="_blank" rel="noopener noreferrer" title="${title}">${title}</a></h3><div class="domain">${escape(url.host)}</div></div></div>${item.description?`<p class="card-description" title="${escape(item.description)}">${escape(item.description)}</p>`:badges?'<p class="card-description" aria-hidden="true"></p>':''}${badges?`<div class="card-tail">${badges}</div>`:''}</article>`;
}
export function initialPage(data,{inlineData=true}={}){
  const serialized=inlineData?jsonText(data):'';
  const inline=inlineData&&new TextEncoder().encode(serialized).byteLength<=MAX_INITIAL_BYTES;
  const groups=new Map();
  for(const item of data.bookmarks){
    if(!groups.has(item.group))groups.set(item.group,[]);
    groups.get(item.group).push(item);
  }
  let shown=0;
  const cards=[...groups].sort((a,b)=>collator.compare(a[0],b[0])).map(([group,items])=>{
    if(shown>=MAX_SERVER_CARDS)return '';
    const inner=items.slice(0,MAX_SERVER_CARDS-shown).map(item=>card(item,shown++===0)).join('');
    return `<section class="group-block"><h3 class="group-head">${headingIcon}<span>${escape(group)}</span></h3><div class="grid">${inner}</div></section>`;
  }).join('');
  const content=cards||'<p class="empty">这个分组还没有书签。</p>';
  return `${content}${inline?`<script type="application/json" id="initial-catalog">${serialized}</script>`:''}`;
}
