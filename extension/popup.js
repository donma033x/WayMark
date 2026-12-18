const $=id=>document.getElementById(id);
const origin=$('origin'), error=$('error');
let active;
function show(message){error.textContent=message;error.hidden=false;}
function endpoint(raw){
  const host=new URL(raw);
  const local=['localhost','127.0.0.1','[::1]'].includes(host.hostname);
  if((host.protocol!=='https:'&&!(local&&host.protocol==='http:'))||host.username||host.password||host.pathname!=='/'||host.search||host.hash)throw Error('请输入路标的 HTTPS 首页地址，不含子路径。');
  return host.origin;
}
async function init(){
  const [saved,tabs]=await Promise.all([chrome.storage.local.get('origin'),chrome.tabs.query({active:true,currentWindow:true})]);
  origin.value=saved.origin||'';active=tabs[0];$('page').textContent=active?.title||'当前网页';
}
init().catch(()=>show('不能读取当前网页。'));
document.querySelector('form').addEventListener('submit',async event=>{
  event.preventDefault();error.hidden=true;
  try{
    const site=endpoint(origin.value.trim());
    if(!active?.url||!/^https?:\/\//i.test(active.url)||active.url.length>2000)throw Error('这个页面不是可收藏的网页。');
    const article=new URL(active.url);if(article.username||article.password)throw Error('请勿收藏含凭据的地址。');
    const fragment=new URLSearchParams({'waymark-share':article.href,title:(active.title||'').slice(0,90),save:event.submitter.value});
    await chrome.storage.local.set({origin:site});
    await chrome.tabs.create({url:`${site}/#${fragment}`});window.close();
  }catch(err){show(err.message||'暂时无法打开路标。');}
});
