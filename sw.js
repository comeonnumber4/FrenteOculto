// Guarda el juego en el dispositivo para abrirlo sin conexión.
// Con conexión siempre pide primero la versión nueva, así que basta con volver a subir index.html.
const CAJA='frente-oculto-v3',BASE=['./','manifest.json','icono.png?v=2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CAJA).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('frente-oculto-')&&k!==CAJA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // la letra: guardada si ya se tiene
  e.respondWith(caches.match(q).then(r=>r||fetch(q).then(n=>{const c=n.clone();e.waitUntil(caches.open(CAJA).then(k=>k.put(q,c)));return n})));return}
 if(u.origin!==location.origin)return;
 const clave=q.mode==='navigate'?'./':q;
 e.respondWith((async()=>{const caja=await caches.open(CAJA),guardado=await caja.match(clave);
  const red=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await caja.put(clave,r.clone());return r});
  if(!guardado)return red;
  e.waitUntil(red.catch(()=>{}));
  return Promise.race([red.then(r=>r.ok?r:guardado).catch(()=>guardado),new Promise(s=>setTimeout(()=>s(guardado),4000))])})())});
