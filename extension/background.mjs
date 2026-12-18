import {article,endpoint,handoff} from './handoff.mjs';
const ID='waymark-save-page';
chrome.runtime.onInstalled.addListener(()=>{
  chrome.contextMenus.removeAll(()=>{
    chrome.contextMenus.create({id:ID,title:'存到路标',contexts:['page','link','selection','image','video','audio','editable'],documentUrlPatterns:['https://*/*','http://*/*']});
  });
});
export async function saveCurrentPage(info,tab){
  if(info.menuItemId!==ID)return;
  let page;
  try{page=article(info.pageUrl,tab?.url===info.pageUrl?tab.title:'');}catch{return;}
  const {origin}=await chrome.storage.local.get('origin');
  let target;
  try{target=endpoint(origin);}catch{}
  if(target){await chrome.tabs.create({url:handoff(target,page,'bookmark')});return;}
  const fragment=new URLSearchParams({url:page.url,title:page.title});
  await chrome.tabs.create({url:`${chrome.runtime.getURL('popup.html')}#${fragment}`});
}
chrome.contextMenus.onClicked.addListener((info,tab)=>{saveCurrentPage(info,tab).catch(()=>{});});
