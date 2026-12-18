// The template is inert: never attach untrusted nodes to the live page.
export function parseBrowserBookmarks(source,{group,visibility},doc=document){
  const template=doc.createElement('template');
  template.innerHTML=source;
  const anchors=template.content.querySelectorAll('a[href]');
  if(!anchors.length)throw new Error('未找到书签，请选择 Chrome 或 Edge 导出的书签 HTML。');
  if(anchors.length>1000)throw new Error('每次最多导入 1000 条书签。');
  const bookmarks=[];let skipped=0;
  for(const a of anchors){
    const raw=a.getAttribute('href').trim();
    let target;
    try{target=new URL(raw);}catch{skipped++;continue;}
    if(!/^https?:\/\//i.test(raw)||target.username||target.password||target.href.length>2000){skipped++;continue;}
    const clean=(a.textContent||target.hostname).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,' ').trim()||target.hostname;
    const title=clean.slice(0,90).replace(/[\uD800-\uDBFF]$/u,'');
    bookmarks.push({title,url:target.href,group,visibility,tags:[],pinned:false});
  }
  return {data:{format:'waymark-bookmarks',version:1,bookmarks},skipped};
}
