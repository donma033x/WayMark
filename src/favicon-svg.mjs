import {SaxesParser} from 'saxes';

const ns='http://www.w3.org/2000/svg';
const words=s=>new Set(s.split(' '));
const shapes=words('path rect circle ellipse line polyline polygon');
const elements=words('svg g defs clipPath mask linearGradient radialGradient stop path rect circle ellipse line polyline polygon');
const definitions=words('defs clipPath mask linearGradient radialGradient');
const attributes=words('id width height viewBox preserveAspectRatio x y x1 x2 y1 y2 rx ry cx cy r fx fy fr d points transform fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset stroke-opacity opacity color vector-effect clip-path clip-rule clipPathUnits mask maskUnits maskContentUnits gradientUnits gradientTransform spreadMethod offset stop-color stop-opacity');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const fragment=/^url\(#[\w.:-]+\)$/;
// Rebuild a small static SVG subset, never serve upstream XML as-is. No scripts,
// styles, animation, embedded images, foreign content, or external references.
export function staticSVG(bytes){
  try{
    const xml=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    const reader=new SaxesParser({xmlns:true}), output=[];
    let root=false, drawn=false, depth=0, skip=0, count=0, hiddenAt=0;
    reader.on('doctype',()=>{throw Error('SVG doctype');});
    reader.on('opentag',({local,uri,attributes:attrs})=>{
      if(++depth>24||++count>256)throw Error('SVG complexity');
      if(!root){
        if(local!=='svg'||(uri&&uri!==ns))throw Error('Not SVG');
        root=true;
      }
      if(skip){skip++;return;}
      if((uri&&uri!==ns)||!elements.has(local)){skip=1;return;}
      if(!hiddenAt&&definitions.has(local))hiddenAt=depth;
      if(!hiddenAt&&shapes.has(local))drawn=true;
      let tag=`<${local}`;
      if(depth===1)tag+=` xmlns="${ns}"`;
      for(const {local:name,uri:attrNS,value} of Object.values(attrs)){
        if(attrNS||!attributes.has(name))continue;
        if((name==='clip-path'||name==='mask')&&value!=='none'&&!fragment.test(value))continue;
        if(/url\s*\(/i.test(value)&&!fragment.test(value))continue;
        // CSS escapes, comments, and control characters are not needed here.
        if(/[\\;{}\u0000-\u0008\u000b-\u001f]/u.test(value)||value.includes('/*'))continue;
        tag+=` ${name}="${escape(value)}"`;
      }
      output.push(tag+'>');
    });
    reader.on('closetag',({local})=>{if(depth===hiddenAt)hiddenAt=0;depth--;if(skip)skip--;else output.push(`</${local}>`);});
    reader.write(xml).close();
    return drawn?new TextEncoder().encode(output.join('')):null;
  }catch{return null;}
}
