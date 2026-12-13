// Pages are always fetched fresh from the network (so redirects and updates never get stuck on an old copy).
// Only images, styles and scripts are kept for offline use. Bump the cache name to force a refresh.
const C='sonia-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||e.request.mode==='navigate')return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok&&r.type==='basic'&&!r.redirected){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}
    return r;
  }).catch(()=>caches.match(e.request)));
});
