// Sanasto muutti omaan osoitteeseensa. Tämä poistaa vanhan tallennetun version puhelimista.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("sanasto-")).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll({ type: "window" }))
    .then(list => list.forEach(c => c.navigate(c.url))));
});
