const CACHE='piano-alimentare-v10',PREFIX='piano-alimentare-',ASSETS=['./','./index.html','./styles.css','./app.js','./diary.js','./diary-backup.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin||!new URL(event.request.url).pathname.startsWith(new URL(self.registration.scope).pathname))return;
 event.respondWith(caches.open(CACHE).then(cache=>fetch(event.request).then(response=>{if(response.ok)event.waitUntil(cache.put(event.request,response.clone()));return response}).catch(()=>cache.match(event.request).then(cached=>cached||Promise.reject(new Error('Offline'))))));
});
