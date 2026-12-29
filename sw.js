const C='ship-v13',F=["./", "ship.json", "manifest.json", "icon-180.png", "icon-512.png", "font-b500.woff2", "font-b600.woff2", "font-b700.woff2", "font-c700.woff2", "deck-4.webp", "deck-5.webp", "deck-6.webp", "deck-7.webp", "deck-8.webp", "deck-9.webp", "deck-10.webp", "deck-11.webp", "deck-12.webp", "deck-14.webp", "deck-15.webp", "deck-16.webp", "deck-17.webp", "deck-18.webp", "deck-19.webp", "deck-20.webp"];
// Only the page itself is downloaded on an update; plans, fonts and icons are copied from the version already on the phone.
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C);
  await Promise.all(F.map(async u=>{
    const old=u==='./'||u==='ship.json'?null:await caches.match(u);
    if(old)return c.put(u,old);
    for(let i=0;;i++)try{const r=await fetch(new Request(u,{cache:'reload'}));if(!r.ok)throw 0;return await c.put(u,r)}catch(x){if(i>=3)throw x;await new Promise(r=>setTimeout(r,800*(i+1)))}
  }));
  await self.skipWaiting();
})()));
// When a new version replaces an old one, refresh the open pages so it shows straight away.
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(x=>x.startsWith('ship-')&&x!==C);
  await Promise.all(old.map(x=>caches.delete(x)));
  await self.clients.claim();
  if(old.length)for(const w of await self.clients.matchAll({type:'window'}))try{w.navigate(w.url).catch(()=>{})}catch{}
})()));
// The page: newest from the internet if it answers within 3 seconds, otherwise the saved one. Everything else: saved first.
async function page(){
  const c=await caches.open(C),saved=await c.match('./');
  const net=fetch(new Request('./',{cache:'no-cache'})).then(async r=>{if(!r.ok)throw 0;await c.put('./',r.clone());return r});
  if(!saved)return net;
  net.catch(()=>{});
  return Promise.race([net.catch(()=>saved.clone()),new Promise(r=>setTimeout(()=>r(saved.clone()),3000))]);
}
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(e.request.mode==='navigate'?page():caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
