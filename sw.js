const C='hydracore-v2',F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('hydracore-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
/* newest version from the internet first; the saved copy if offline or slower than 3 s */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(C).then(async c=>{
    const saved=()=>c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok){await c.put(e.request,r.clone());return r;}return (await saved())||r;});
    e.waitUntil(net.catch(()=>{}));
    const slow=new Promise(res=>setTimeout(async()=>{const hit=await saved();if(hit)res(hit);},3000));
    return Promise.race([net,slow]).catch(async()=>(await saved())||Response.error());
  }));});
