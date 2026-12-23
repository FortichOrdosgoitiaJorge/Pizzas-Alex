/* Service worker mínimo: permite instalar Meseras y Cocina como app.
   No guarda nada en caché: siempre pide la versión más nueva a internet. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request));
});
