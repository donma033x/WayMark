const install=document.querySelector('#install-app');
const guide=document.querySelector('#install-dialog');
const standalone=matchMedia('(display-mode: standalone)');
let pending;
function refresh(){install.hidden=standalone.matches||navigator.standalone===true;}
refresh();standalone.addEventListener('change',refresh);
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pending=event;});
window.addEventListener('appinstalled',()=>{pending=null;install.hidden=true;});
install.addEventListener('click',async()=>{
  if(pending){const request=pending;pending=null;try{await request.prompt();return;}catch{}}
  guide.showModal();
});
guide.querySelector('.close').addEventListener('click',()=>guide.close());

if('serviceWorker' in navigator)navigator.serviceWorker.register('/share-worker.js').catch(()=>{});
