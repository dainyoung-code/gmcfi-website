// Sanasto-sovelluksen service worker. Versio ja tiedostolista täytetään julkaisussa (vite.config.js).
const CACHE = "sanasto-__VERSION__";
const FILES = __FILES__;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("sanasto-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    if (url.pathname.replace(/\/$/, "") !== "/sanasto") return;
    // Uusin versio netistä; jos yhteys puuttuu tai on hyvin hidas, puhelimeen tallennettu.
    const saved = () => caches.match("/sanasto");
    const slow = new Promise(r => setTimeout(r, 3000)).then(saved);
    const net = fetch(e.request).then(r => (r.ok ? r : saved().then(s => s || r)));
    e.respondWith(Promise.race([net, slow.then(s => s || net)]).catch(() => saved().then(s => s || Response.error())));
    return;
  }
  if (FILES.includes(url.pathname)) e.respondWith(caches.match(url.pathname).then(r => r || fetch(e.request)));
});
