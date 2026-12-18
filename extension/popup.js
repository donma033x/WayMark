import {article,endpoint,handoff} from './handoff.mjs';
const $=id=>document.getElementById(id);
const origin=$('origin'), error=$('error');
let active;
function show(message){error.textContent=message;error.hidden=false;}
async function init(){
  const captured=new URLSearchParams(location.hash.slice(1));
  const [saved,tabs]=await Promise.all([chrome.storage.local.get('origin'),captured.has('url')?[]:chrome.tabs.query({active:true,currentWindow:true})]);
  origin.value=saved.origin||'';active=captured.has('url')?article(captured.get('url'),captured.get('title')):tabs[0];$('page').textContent=active?.title||active?.url||'当前网页';
}
init().catch(()=>show('不能读取当前网页。'));
document.querySelector('form').addEventListener('submit',async event=>{
  event.preventDefault();error.hidden=true;
  try{
    const site=endpoint(origin.value.trim());
    const target=handoff(site,active??{},event.submitter.value);
    await chrome.storage.local.set({origin:site});
    await chrome.tabs.create({url:target});window.close();
  }catch(err){show(err.message||'暂时无法打开路标。');}
});
