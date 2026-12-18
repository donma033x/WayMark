export function endpoint(raw){
  const host=new URL(raw);
  const local=['localhost','127.0.0.1','[::1]'].includes(host.hostname);
  if((host.protocol!=='https:'&&!(local&&host.protocol==='http:'))||host.username||host.password||host.pathname!=='/'||host.search||host.hash)throw Error('请输入路标的 HTTPS 首页地址，不含子路径。');
  return host.origin;
}
export function article(raw,title=''){
  if(typeof raw!=='string'||!/^https?:\/\//i.test(raw)||raw.length>2000)throw Error('这个页面不是可收藏的网页。');
  const page=new URL(raw);
  if(page.username||page.password)throw Error('请勿收藏含凭据的地址。');
  return {url:page.href,title:typeof title==='string'?title.slice(0,90):''};
}
export function handoff(origin,input,mode){
  const page=article(input.url,input.title);
  const fragment=new URLSearchParams({'waymark-share':page.url,title:page.title,save:mode==='later'?'later':'bookmark'});
  return `${endpoint(origin)}/#${fragment}`;
}
