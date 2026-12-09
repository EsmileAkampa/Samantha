const C='samantha-v2',F=['/','/index.html','/css/shared.css','/css/customer.css','/js/shared.js','/js/customer.js','/pages/customer/home.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
