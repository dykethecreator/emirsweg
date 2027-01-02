/* Emirs Weg · BU DOSYA SİLİNMEZ ve değiştirilmez. Derleme de dokunmaz.
   Uygulama Ocak 2027'ye kadar internetsiz de açılıyordu. O sürümlerin servis çalışanı telefonda kurulu kalmış olabilir: sayfayı
   kendi önbelleğinden verir. Tarayıcı her açılışta bu adresteki dosyaya bakar ve bunu eskisinin yerine kurar; bu da uygulamanın
   önbelleklerini siler, sonra kendi kaydını kaldırır. Dosya silinirse eski çalışan telefonda kalır ve eski sayfayı gösterebilir. */
const clean=async()=>{for(const k of await caches.keys())if(k.startsWith('emirsweg-'))await caches.delete(k);};/* adres ortak: başka uygulamanın önbelleğine dokunulmaz */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clean().then(()=>self.registration.unregister())));
