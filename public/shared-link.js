// Shared-link inputs are untrusted. Only produce a draft; saving still requires
// the owner to confirm in WayMark, using its normal same-origin API.
function webURL(raw){
  if(typeof raw!=='string'||raw.length>2000||/[\u0000-\u0020\u007f]/u.test(raw))return '';
  try{
    const url=new URL(raw);
    return ['http:','https:'].includes(url.protocol)&&!url.username&&!url.password&&url.href.length<=2000?url.href:'';
  }catch{return '';}
}
export function sharedDraft({url='',text='',title='',mode=''}){
  const cleanTitle=typeof title==='string'?title.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,'').trim().slice(0,90):'';
  const extract=value=>{
    if(typeof value!=='string')return '';
    const exact=webURL(value.trim());if(exact)return exact;
    const matches=value.slice(0,8192).match(/https?:\/\/[^\s<>"“”]+/giu)||[];
    return matches.map(raw=>webURL(raw.replace(/[)\]，。；！？,;]+$/u,''))).find(Boolean)||'';
  };
  const link=extract(url)||extract(text)||extract(title);
  return link?{url:link,title:cleanTitle&&cleanTitle!==link?cleanTitle:'',mode:mode==='bookmark'?'bookmark':'later'}:null;
}
