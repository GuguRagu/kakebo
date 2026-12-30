// Kakebo si apre sempre dalla copia salvata, quindi subito e anche con segnale scarso. I dati delle spese non passano da qui.
// A ogni pubblicazione va cambiata VERSIONE: i file nuovi vengono scaricati tutti insieme, mai mescolati con i vecchi.
const VERSIONE = "2026-12-30-4";
const CACHE = "kakebo-app-" + VERSIONE, LETTORE = "kakebo-lettore-1";
const FILES = ["./", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./ocr/scontrino.js", "./ocr/categorie.js", "./banca.js", "./alimenti.js", "./conti.js", "./ridurre.js", "./copia.js", "./font/zen-400.woff2", "./font/zen-500.woff2", "./font/zen-700.woff2", "./font/zen-900.woff2", "./edo.css", "./edo.js", "./font/shippori-800.woff2"];
const pesante = u => /\/ocr\/.*(tesseract|worker|traineddata)/.test(u);
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  // Conserva il lettore di scontrini già scaricato (circa 6 MB) passando da una versione all'altra.
  const lettore = await caches.open(LETTORE);
  for (const n of (await caches.keys()).filter(n => n.startsWith("kakebo-") && n !== CACHE && n !== LETTORE)) {
    const c = await caches.open(n); for (const r of await c.keys()) if (pesante(r.url) && !(await lettore.match(r))) await lettore.put(r, await c.match(r));
    await caches.delete(n);
  }
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    if (pesante(r.url)) { const c = await caches.open(LETTORE), h = await c.match(r); if (h) return h; const x = await fetch(r); if (x.ok) await c.put(r, x.clone()); return x; }
    const h = await (await caches.open(CACHE)).match(r.mode === "navigate" ? "./" : r, { ignoreSearch: true });
    return h || fetch(r);
  })());
});
