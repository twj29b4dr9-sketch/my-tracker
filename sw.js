// Offline cache for My tracker v2. build_v2.py writes the version into CACHE.
const CACHE='mytracker-202612221123';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
// coming from the old app (cache my2027-*): take over at once, no banner. Later updates wait for her tap.
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>caches.keys()).then(k=>{if(k.some(n=>n.startsWith('my2027-')))return self.skipWaiting()}))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
// network first (with a 4 second limit), then the saved copy, so a new version arrives as soon as there is internet
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(new Promise(res=>{let done=false;const fallback=()=>caches.match(q).then(m=>m||caches.match('./index.html'));
    const t=setTimeout(()=>{if(!done){done=true;fallback().then(m=>res(m||fetch(q)))}},4000);
    fetch(q).then(r=>{clearTimeout(t);if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(q,cp))}if(!done){done=true;res(r)}})
      .catch(()=>{clearTimeout(t);if(!done){done=true;fallback().then(m=>res(m||Response.error()))}})}))});
