import {targetURL,checkLink} from './link-indicators.mjs';
import {findSnapshot} from './wayback.mjs';
export const LINK_AUDIT_CRON='17 * * * *';
export const AUDIT_WEEK=7*24*60*60;
const LIMIT=8;
const projection=`SELECT b.id,b.title,b.url,b.group_name,b.visibility,s.target,s.status,s.checked_at
  FROM bookmarks b LEFT JOIN weekly_link_audit s ON s.bookmark_id=b.id LIMIT 1000`;
const targetOf=row=>targetURL(row.url)?.href??'';
const lastCheck=(row,target)=>row.target===target&&row.checked_at?row.checked_at:0;
export async function runLinkAudit(db,stamp,request=fetch){
  const {results}=await db.prepare(projection).all();
  const batch=results.map(row=>({...row,nextTarget:targetOf(row)}))
    .filter(r=>lastCheck(r,r.nextTarget)+AUDIT_WEEK<=stamp)
    .sort((a,b)=>lastCheck(a,a.nextTarget)-lastCheck(b,b.nextTarget)||a.id.localeCompare(b.id)).slice(0,LIMIT);
  const seen=new Map(), archives=new Map(), writes=[];
  // Sequential, and collapse duplicate links in this batch. Each probe has at
  // most four external requests and no redirects; the regular checks are separate.
  for(const row of batch){
    if(!seen.has(row.nextTarget))seen.set(row.nextTarget,row.nextTarget?await checkLink(new URL(row.nextTarget),request):'unsupported');
    const status=seen.get(row.nextTarget);
    let snapshot=null;
    if(status==='down'&&row.visibility==='public'&&!new URL(row.url).search){
      // Confirm the current URL and visibility before forwarding anything to Wayback.
      const isPublic=await db.prepare("SELECT 1 FROM bookmarks WHERE id=? AND url=? AND visibility='public'").bind(row.id,row.url).first();
      if(isPublic){
        if(!archives.has(row.nextTarget))archives.set(row.nextTarget,await findSnapshot(row.url,request));
        snapshot=archives.get(row.nextTarget);
      }
    }
    writes.push(db.prepare(`INSERT INTO weekly_link_audit(bookmark_id,target,status,checked_at,archive_url)
      SELECT ?,?,?,?,CASE WHEN visibility='public' THEN ? ELSE NULL END FROM bookmarks WHERE id=? AND url=?
      ON CONFLICT(bookmark_id) DO UPDATE SET target=excluded.target,status=excluded.status,checked_at=excluded.checked_at,archive_url=excluded.archive_url
      WHERE excluded.checked_at>=weekly_link_audit.checked_at`).bind(row.id,row.nextTarget,status,stamp,snapshot,row.id,row.url));
  }
  if(writes.length)await db.batch(writes);
}
export async function linkAuditReport(db,stamp){
  const {results}=await db.prepare(projection).all(), counts={up:0,down:0,unknown:0,unsupported:0,pending:0};
  const issues=[];let latest=0;
  for(const row of results){
    const target=targetOf(row), last=lastCheck(row,target);latest=Math.max(latest,last);
    const status=last&&last+AUDIT_WEEK>stamp?row.status:'pending';counts[status]++;
    if(status==='down'||status==='unknown')issues.push({id:row.id,title:row.title,url:row.url,group:row.group_name,visibility:row.visibility,status,checkedAt:last});
  }
  return {counts,issues,latest};
}
