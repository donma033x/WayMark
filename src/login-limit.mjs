const enc=new TextEncoder();
const perMinute=10;
export async function allowLoginAttempt(request,env,kind){
  const raw=request.headers.get('CF-Connecting-IP')??'';
  const address=/^[a-f0-9.:]{3,64}$/i.test(raw)?raw:'unknown';
  if(env.LOGIN_LIMIT){
    return (await env.LOGIN_LIMIT.limit({key:`waymark:${kind}:${address}`})).success;
  }
  const encoded=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(`${kind}:${address}`)));
  const bucket=Array.from(encoded,b=>b.toString(16).padStart(2,'0')).join('');
  const window=Math.floor(Date.now()/60000);
  const statements=await env.DB.batch([
    env.DB.prepare('DELETE FROM login_rate_limits WHERE window < ?').bind(window-3),
    env.DB.prepare(`INSERT INTO login_rate_limits (bucket,window,hits) VALUES(?,?,1)
      ON CONFLICT(bucket,window) DO UPDATE SET hits=login_rate_limits.hits+1
      WHERE login_rate_limits.hits<? RETURNING hits`).bind(bucket,window,perMinute),
  ]);
  return (statements[1].results?.length??0)>0;
}
