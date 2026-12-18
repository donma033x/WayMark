const byId=id=>document.getElementById(id);
const password=byId('setup-password'), error=byId('setup-error'), result=byId('setup-output'), value=byId('setup-value');
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
let generation=0;
function clear(){generation++;password.value='';value.value='';result.hidden=true;error.hidden=true;}
password.addEventListener('input',()=>{generation++;value.value='';result.hidden=true;error.hidden=true;});
password.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();byId('setup-generate').click();}});
byId('setup-generate').addEventListener('click',async()=>{
  const input=password.value;
  const revision=++generation;
  error.hidden=true;result.hidden=true;value.value='';
  if(!isSecureContext||!globalThis.crypto?.subtle||input.length<24||input.length>300||/[\r\n]/u.test(input)){
    error.textContent='请用 HTTPS 打开页面，并输入至少 24 位的随机密码。';error.hidden=false;return;
  }
  try {
    const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
    const hash=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${salt}:${input}`))));
    if(revision!==generation)return;
    password.value='';value.value=`${salt}.${hash}`;result.hidden=false;value.select();
  }catch{error.textContent='无法在此浏览器生成校验值。';error.hidden=false;}
});
byId('setup-copy').addEventListener('click',async()=>{if(result.hidden||!value.value)return;try{await navigator.clipboard.writeText(value.value);byId('setup-status').textContent='校验值已复制。请将它填到 Cloudflare 的 ADMIN_VERIFIER 密钥。';}catch{value.select();byId('setup-status').textContent='浏览器没有允许自动复制。请复制已选中的校验值。';}});
window.addEventListener('pagehide',clear);
