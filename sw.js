// Macht die App offline nutzbar. Bei jeder Änderung an der App VERSION hochzählen,
// sonst behalten Geräte die alte Fassung.
const VERSION='sternentaucher-4';
const FILES=['./','style.css','world.js','art.js','tasks.js','app.js','manifest.webmanifest','fonts/lexend.woff2','fonts/bagel.woff2','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Löst eine neue Fassung eine alte ab, laden offene Seiten einmal neu.
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(n=>n.startsWith('sternentaucher-')&&n!==VERSION);
 await Promise.all(old.map(n=>caches.delete(n)));await self.clients.claim();
 if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(VERSION).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
