// Kakebo offline: prima la rete, poi la copia salvata. I dati delle spese non passano da qui.
const CACHE = "kakebo-v2";
const FILES = ["./", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./ocr/scontrino.js", "./ocr/categorie.js", "./banca.js", "./alimenti.js", "./conti.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("kakebo-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  // I file del lettore pesano circa 6 MB e non cambiano: si usa la copia salvata.
  if (r.url.includes("/ocr/") && !/(scontrino|categorie)\.js$/.test(r.url)) {
    e.respondWith(caches.open(CACHE).then(async c => (await c.match(r)) || fetch(r).then(async x => { if (x.ok) await c.put(r, x.clone()); return x; })));
    return;
  }
  const key = r.mode === "navigate" ? "./" : r;
  // "no-cache": gli aggiornamenti arrivano subito, senza aspettare la cache del browser.
  e.respondWith(fetch(r.mode === "navigate" ? r.url : r, { cache: "no-cache" }).then(x => {
    if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, y))); }
    return x;
  }).catch(async () => (await (await caches.open(CACHE)).match(key)) || Response.error()));
});
