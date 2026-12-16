// Visor de notas PAI: funciona sin conexión.
// La página se pide primero a la red (para recibir mejoras) y, si no hay, se usa la copia guardada.
// Las librerías de Excel y PDF no cambian: se sirven de la copia guardada.
const CACHE = "notas-pai-v12";
const FILES = ["./", "index.html", "xlsx.js", "jspdf.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
const STATIC = /\/(xlsx|jspdf|pdf\.min|pdf\.worker\.min)\.js$|\.png$/;
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  /* La página se pide sin usar la copia del navegador, para que las mejoras lleguen al momento */
  const fromNet = () => fetch(STATIC.test(url.pathname) ? e.request : new Request(url.href, { cache: "no-cache" })).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; });
  if (STATIC.test(url.pathname)) { e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fromNet())); return; }
  e.respondWith(fromNet().catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});
