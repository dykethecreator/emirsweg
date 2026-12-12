// Emirs Weg – offline önbellek (sürüm e4d7a247)
const VERSION='emirsweg-e4d7a247';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
// index.html zorunlu; diğerleri (ikonlar, manifest) eksikse kurulum yine de tamamlansın
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.add('./index.html').then(()=>Promise.all(FILES.filter(f=>f!=='./index.html').map(f=>c.add(f).catch(()=>{}))))));self.skipWaiting();});
// iki uygulama aynı adreste: yalnız KENDİ eski önbelleklerini sil, diğer uygulamanınkine dokunma
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k.startsWith(VERSION.replace(/[0-9a-f]+$/,''))).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  // Sayfanın kendisi: önce ağ (güncelleme gelsin), yoksa önbellek
  if(e.request.mode==='navigate'||url.pathname.endsWith('index.html')){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put('./index.html',cp));return r;}).catch(()=>caches.match('./index.html')));return;}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok&&url.origin===location.origin){const cp=r.clone();caches.open(VERSION).then(c=>c.put(e.request,cp));}return r;})));
});
