const CACHE='piano-alimentare-v14',PREFIX='piano-alimentare-',ASSETS=['./','./index.html','./styles.css?v=14','./app.js?v=14','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 event.respondWith(caches.open(CACHE).then(cache=>fetch(event.request).then(response=>{if(response.ok)event.waitUntil(cache.put(event.request,response.clone()));return response}).catch(async()=>{const cached=await cache.match(event.request);if(cached)return cached;if(event.request.mode==='navigate'){const fallback=await cache.match('./index.html');if(fallback)return fallback}return Response.error()})));
});
