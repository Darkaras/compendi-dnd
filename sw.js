// Service worker dei Compendi D&D: rende il sito utilizzabile offline.
const CACHE='compendi-c75becc7fe';
const FILE=['index.html', 'dm.html', 'schede.html', 'pdf-lib.min.js', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png', 'icona-maskable-512.png', 'apple-touch-icon.png'];
const CFIG='figure-mostri-2decca11';
const FIGURE=['mostri-1.js', 'mostri-2.js', 'mostri-3.js', 'mostri-4.js', 'mostri-5.js', 'mostri-6.js', 'mostri-7.js', 'mostri-8.js', 'mostri-9.js', 'mostri-10.js'];
async function figure(){const c=await caches.open(CFIG);for(const f of FIGURE){const u='./'+f+'?v=2decca11';if(!await c.match(u))try{await c.add(u)}catch(e){}}}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILE.map(f=>'./'+f))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('compendi-')&&k!==CACHE).map(k=>caches.delete(k))))
 .then(()=>caches.keys()).then(ks=>Promise.all(ks.filter(k=>k.startsWith('figure-mostri-')&&k!==CFIG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));figure()});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/\/mostri-\d+\.js$/.test(u.pathname)){e.respondWith(caches.open(CFIG).then(async c=>(await c.match(r))||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x})));return}
 e.respondWith(caches.open(CACHE).then(async c=>{
  const chiave=u.pathname.endsWith('/')?new Request('./index.html'):r;
  const vecchio=await c.match(chiave,{ignoreSearch:true});
  const nuovo=fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic')c.put(chiave,res.clone());return res}).catch(()=>null);
  if(vecchio){e.waitUntil(nuovo);return vecchio}
  return (await nuovo)||new Response('Sei offline e questa pagina non è ancora stata salvata.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }));
});
