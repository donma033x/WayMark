// Web Share Target is network-only. Never cache the share URL, its form data,
// bookmark pages, or authenticated responses in a service worker.
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method==='POST'&&url.origin===self.location.origin&&url.pathname==='/share-target')event.respondWith(fetch(event.request));
});
