// Permite instalar o Radar como aplicativo. Não guarda cópias: tudo continua sempre atualizado.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
