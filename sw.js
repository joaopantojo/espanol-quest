/* Modo offline: guarda o app no aparelho. Abre na hora pelo cache e, em segundo plano,
   busca a versão nova (que aparece na próxima abertura). Ao mudar arquivos, troque VERSION. */
const VERSION = "eq-9";
const FILES = [
  "./", "index.html", "manifest.json",
  "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png",
  ...["a0","a1","a2","b1","b1p","b2","c1","placement"].map(f => `data/${f}.js`)
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("gq-") && k.startsWith("eq-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
