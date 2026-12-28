/* keeps the app on the phone: serve the saved copy first, refresh it when online */
const C='chordpad-v1';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.all(['./','index.html'].map(u=>
    fetch(u,{cache:'reload'}).then(r=>{if(!r.ok)throw new Error(u);return c.put(u,r)})
  ))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const url=e.request.url.split(/[?#]/)[0];
  if(e.request.method!=='GET'||!url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(C).then(c=>c.match(url).then(hit=>{
    const net=fetch(url,{cache:'no-cache'}).then(r=>{
      if(r.ok&&!r.redirected)c.put(url,r.clone());
      return r;
    });
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  })));
});
