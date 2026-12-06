/* SW V5 - OFFLINE A VIE - Stock / PMS / Maintenance / Conduite - meme systeme */
const CACHE='releve-v5-a-vie';
const CORE=['./','./index.html','./manifest.json','./icon-thermometre.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // Firebase / Google : reseau d'abord, sinon cache si deja vu, jamais de blocage offline
  if(url.hostname.includes('firebase')||url.hostname.includes('gstatic')||url.hostname.includes('googleapis')){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone(); caches.open(CACHE).then(cache=>cache.put(e.request,c)); return r;}).catch(()=>caches.match(e.request)));
    return;
  }
  // Fichiers locaux : cache d'abord -> marche meme apres fermeture navigateur + mode avion
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone(); caches.open(CACHE).then(cache=>cache.put(e.request,c));} return r;}).catch(()=>hit);
    return hit||net;
  }));
});
