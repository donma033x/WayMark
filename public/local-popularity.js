export const countsKey='waymark-local-bookmark-opens', settingKey='waymark-local-popularity';
const validID=id=>typeof id==='string'&&/^[a-z0-9_-]{1,80}$/i.test(id);
const max=1000, maxCount=1_000_000;
export function readPopularity(storage){
  try{
    const enabled=storage.getItem(settingKey)!=='off';
    let pairs;
    try{pairs=JSON.parse(storage.getItem(countsKey)||'[]');}catch{pairs=[];}
    if(!Array.isArray(pairs)||pairs.length>max)return {enabled,counts:new Map()};
    return {enabled,counts:new Map(pairs.filter(p=>Array.isArray(p)&&validID(p[0])&&Number.isSafeInteger(p[1])&&p[1]>0&&p[1]<=maxCount))};
  }catch{return {enabled:false,counts:new Map()};}
}
export function countOpen(storage,id){
  if(!validID(id))return false;
  const {enabled,counts}=readPopularity(storage);
  if(!enabled)return false;
  const n=counts.get(id)||0;
  if(n===maxCount)return false;
  counts.delete(id);counts.set(id,n+1);
  if(counts.size>max)counts.delete(counts.keys().next().value);
  try{storage.setItem(countsKey,JSON.stringify([...counts]));return true;}catch{return false;}
}
export function popularWithinGroup(items,counts){
  if(!counts.size)return items;
  const sort=items.filter(item=>!item.pinned).sort((a,b)=>(counts.get(b.id)||0)-(counts.get(a.id)||0));
  let i=0;
  return items.map(item=>item.pinned?item:sort[i++]);
}
