import worker from './worker.mjs';
import files from 'waymark:embedded-assets';
function staticAssets(request){
  let path=new URL(request.url).pathname;
  if(path==='/')path='/index.html';
  if(path==='/prepare-admin'||path==='/prepare-admin/')path='/prepare-admin.html';
  // Match only bundled paths; never read a remote URL or the user's data here.
  if(!Object.hasOwn(files,path))return new Response('Not found',{status:404});
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  const [body,type,etag,binary]=files[path];
  const headers={'Content-Type':type,'Cache-Control':'public, max-age=0, must-revalidate','ETag':etag};
  const tags=(request.headers.get('If-None-Match')||'').split(',').map(value=>value.trim().replace(/^W\//,''));
  if(tags.includes('*')||tags.includes(etag))return new Response(null,{status:304,headers});
  return new Response(request.method==='HEAD'?null:binary?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers});
}
export default {scheduled:worker.scheduled,fetch(request,env){return worker.fetch(request,{...env,ASSETS:{fetch:staticAssets}});}};
