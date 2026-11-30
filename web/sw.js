const cacheName='mill-ppr-demo-1';
const shell=['./','index.html','style.css','app.js','data.js','ui.js','art.js','engineer.js','shift.js','admin.js','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','vendor/qrcode.js','vendor/qr-scanner.min.js','vendor/qr-scanner-worker.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mill-ppr-demo-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request))||fetch(e.request)));});
