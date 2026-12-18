import {targetURL,checkLink} from './link-indicators.mjs';
export const LINK_AUDIT_CRON='17 * * * *';
const WEEK=7*24*60*60, LIMIT=8;
const projection=`SELECT b.id,b.title,b.url,b.group_name,b.visibility,s.target,s.status,s.checked_at
  FROM bookmarks b LEFT JOIN weekly_link_audit s ON s.bookmark_id=b.id LIMIT 1000`;
const targetOf=row=>targetURL(row.url)?.href??'';
const lastCheck=(row,target)=>row.target===target&&row.checked_at?row.checked_at:0;
export async function runLinkAudit(db,stamp,request=fetch){
  const {results}=await db.prepare(projection).all();
  const batch=results.map(row=>({...row,nextTarget:targetOf(row)}))
    .filter(r=>lastCheck(r,r.nextTarget)+WEEK<=stamp)
    .sort((a,b)=>lastCheck(a,a.nextTarget)-lastCheck(b,b.nextTarget)||a.id.localeCompare(b.id)).slice(0,LIMIT);
  const seen=new Map(), writes=[];
  // Sequential, and collapse duplicate links in this batch. Each probe has at
  // most four external requests and no redirects; the regular checks are separate.
  for(const row of batch){
    if(!seen.has(row.nextTarget))seen.set(row.nextTarget,row.nextTarget?await checkLink(new URL(row.nextTarget),request):'unsupported');
    writes.push(db.prepare(`INSERT INTO weekly_link_audit(bookmark_id,target,status,checked_at)
      SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM bookmarks WHERE id=? AND url=?)
      ON CONFLICT(bookmark_id) DO UPDATE SET target=excluded.target,status=excluded.status,checked_at=excluded.checked_at
      WHERE excluded.checked_at>=weekly_link_audit.checked_at`).bind(row.id,row.nextTarget,seen.get(row.nextTarget),stamp,row.id,row.url));
  }
  if(writes.length)await db.batch(writes);
}
export async function linkAuditReport(db,stamp){
  const {results}=await db.prepare(projection).all(), counts={up:0,down:0,unknown:0,unsupported:0,pending:0};
  const issues=[];let latest=0;
  for(const row of results){
    const target=targetOf(row), last=lastCheck(row,target);latest=Math.max(latest,last);
    const status=last&&last+WEEK>stamp?row.status:'pending';counts[status]++;
    if(status==='down'||status==='unknown')issues.push({id:row.id,title:row.title,url:row.url,group:row.group_name,visibility:row.visibility,status,checkedAt:last});
  }
  return {counts,issues,latest};
}
