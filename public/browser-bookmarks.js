export function decodeBookmarkFile(buffer){
  const bytes=new Uint8Array(buffer);
  const bom=bytes[0]===0xff&&bytes[1]===0xfe?'utf-16le':bytes[0]===0xfe&&bytes[1]===0xff?'utf-16be':null;
  const header=new TextDecoder('windows-1252').decode(bytes.subarray(0,4096));
  const declared=header.match(/<meta\b[^>]*?charset\s*=\s*["']?([a-z\d_-]+)/i)?.[1];
  const aliases={gb2312:'gbk',gb_2312:'gbk',cp936:'gbk',big5:'big5','x-sjis':'shift_jis',unicode:'utf-16le'};
  const label=declared?.toLowerCase();
  try{return new TextDecoder(bom||aliases[label]||label||'utf-8',{fatal:true}).decode(bytes);}
  catch{throw new Error('无法读取文件编码，请从浏览器重新导出书签 HTML，或将文件另存为 UTF-8。');}
}
// The template is inert: never attach untrusted nodes to the live page.
export function parseBrowserBookmarks(source,{group,visibility},doc=document){
  const template=doc.createElement('template');
  template.innerHTML=source;
  const anchors=template.content.querySelectorAll('a[href],a[feedurl],hr');
  if(!anchors.length)throw new Error('未找到书签，请选择 浏览器导出的书签 HTML。');
  if(anchors.length>1000)throw new Error('每次最多导入 1000 条书签。');
  const bookmarks=[];let skipped=0;
  for(const a of anchors){
    if(a.localName==='hr'||a.hasAttribute('feedurl')){skipped++;continue;}
    const raw=a.getAttribute('href')?.trim()??'';
    let target;
    try{target=new URL(raw);}catch{skipped++;continue;}
    if(!/^https?:\/\//i.test(raw)||target.username||target.password||target.href.length>2000){skipped++;continue;}
    const clean=(a.textContent||target.hostname).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,' ').trim()||target.hostname;
    const title=clean.slice(0,90).replace(/[\uD800-\uDBFF]$/u,'');
    bookmarks.push({title,url:target.href,group,visibility,tags:[],pinned:false});
  }
  return {data:{format:'waymark-bookmarks',version:1,bookmarks},skipped};
}
