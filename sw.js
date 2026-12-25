const CACHE_NAME='droid-kasir-v48';
const FILES=['./','./index.html','./lacak.html','./config.js','./qr.js','./mobile.css','./mobile.js','./nota.js','./peran.js','./fitur.js','./ttd.js','./qris.js','./tema.js','./jual.js','./katalog.js','./beli.js','./wa.js','./approle.js','./update.js','./garansi.js','./notagbr.js','./demo.html','./demo.js','./tertib.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE_NAME).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 // halaman & config: ambil versi terbaru dulu, cache hanya sebagai cadangan offline
 if(r.mode==='navigate'||/\/(index\.html|lacak\.html|config\.js|tertib\.js|mobile\.css|mobile\.js|demo\.js|nota\.js|peran\.js|fitur\.js|ttd\.js|qris\.js|tema\.js|jual\.js|katalog\.js|beli\.js|wa\.js|approle\.js|update\.js|notagbr\.js|garansi\.js|admin\.html)$/.test(u.pathname)||u.pathname.endsWith('/')){
  e.respondWith(fetch(r.mode==='navigate'?r:r.url,{cache:'no-cache'}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE_NAME).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(u.pathname.endsWith('lacak.html')?Response.error():caches.match('./index.html')))));return}
 e.respondWith(caches.match(r).then(c=>c||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE_NAME).then(x=>x.put(r,cp))}return res})))});
