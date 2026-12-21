/* Offline shell. Answers live in the browser's own storage and never enter this cache. */
importScripts('assets/release.js');
const {version,files}=self.ACEC_RELEASE,PREFIX='ac-ec:'+new URL(self.registration.scope).pathname+':',CACHE=PREFIX+version;
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope)||url.pathname.includes('/api/'))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),home=new URL('index.html',self.registration.scope).href,page=url.origin+url.pathname;
  // A page opens from the cache by its own name (index.html, classic.html); any other address opens the battery.
  if(event.request.mode==='navigate')return await cache.match(page.endsWith('.html')?page:home)||await cache.match(home)||fetch(event.request);
  return await cache.match(page)||fetch(event.request);})());});
