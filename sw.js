// Emirs Weg – çevrimdışı önbellek (sürüm c512526c)
const VERSION='emirsweg-c512526c';
// Ağ bu sürede (ms) yanıt vermezse kayıtlı sürüm açılır; indirme arkada sürer, yeni sürüm sonraki açılışta gelir
const WAIT=3500;
const PAGE='./index.html',EXTRA=['./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
const ROOT=new URL('./',self.location).pathname;
const isPage=u=>u.origin===location.origin&&(u.pathname===ROOT||u.pathname===ROOT+'index.html');

// Yalnız tam inmiş gerçek sayfa saklanır (sonunda __BUILD_OK var): hata sayfası ya da yarım dosya önbelleği bozamaz
async function keepPage(r){
  if(!r.ok)return false;
  const t=await r.clone().text();if(!t.includes('__BUILD_OK'))return false;
  await (await caches.open(VERSION)).put(PAGE,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));return true;
}
// no-cache: GitHub Pages sayfayı 10 dakika tarayıcıda tutar; sunucuya "değişti mi" diye sorulur, güncelleme gecikmez
const getPage=()=>fetch(PAGE,{cache:'no-cache'});

// index.html zorunlu; ikonlar ve manifest eksikse kurulum yine de tamamlansın
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    if(!await keepPage(await getPage()))throw new Error('sayfa alınamadı');
    const c=await caches.open(VERSION);await Promise.all(EXTRA.map(f=>c.add(f).catch(()=>{})));
  })());
  self.skipWaiting();
});
// iki uygulama aynı adreste: yalnız KENDİ eski önbelleklerini sil, diğer uygulamanınkine dokunma
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k.startsWith(VERSION.replace(/[0-9a-f]+$/,''))).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});

async function page(e){
  const own=await caches.open(VERSION),cached=await own.match(PAGE)||await caches.match(PAGE);
  const net=getPage().then(async r=>await keepPage(r)||!cached?r:null);
  e.waitUntil(net.catch(()=>{}));
  if(!cached)return net;
  return await Promise.race([net.catch(()=>null),new Promise(ok=>setTimeout(ok,WAIT))])||cached;
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);if(url.origin!==location.origin)return;
  if(isPage(url)){e.respondWith(page(e));return;}
  if(e.request.mode==='navigate')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok&&EXTRA.some(f=>new URL(f,self.location).pathname===url.pathname)){const cp=r.clone();caches.open(VERSION).then(c=>c.put(e.request,cp));}return r;})));
});
