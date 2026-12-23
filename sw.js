// La app busca siempre la versión nueva; sin internet usa la guardada. Los audios se guardan una sola vez.
const APP='app-1',AUD='audio-1',FILES=['./','index.html','datos.js','dibujos.js','audio.js','app.js','manifest.webmanifest','icono-180.png','icono-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(app|audio)-/.test(n)&&n!=APP&&n!=AUD).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
 if(u.pathname.endsWith('.mp3')){if(r.headers.has('range'))return;return e.respondWith(caches.open(AUD).then(async c=>await c.match(r.url)||fetch(r).then(x=>{if(x.status==200)c.put(r.url,x.clone());return x})))}
 if(u.origin!=location.origin&&!/fonts\.g/.test(u.host))return;
 e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(APP).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode=='navigate'?caches.match('index.html'):Response.error()))))});
