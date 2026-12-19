// GitHub Pages cannot send the headers that multi-threaded Stockfish needs, so this service worker adds them to our own files.
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.cache==='only-if-cached'&&r.mode!=='same-origin'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(a=>{if(!a.status||a.type==='opaque')return a;const h=new Headers(a.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','same-origin');
    return new Response([204,205,304].includes(a.status)?null:a.body,{status:a.status,statusText:a.statusText,headers:h})}))});
