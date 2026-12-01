// Intranet IEMA — Service Worker
// Versão do cache: atualizar ao fazer deploy
const CACHE_NAME = 'intranet-iema-v1';
const STATIC_ASSETS = [
  './',
  './index.html',
];

// Instala e faz cache dos assets principais
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Ativa e remove caches antigos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Estratégia: Network first, fallback para cache
self.addEventListener('fetch', (event) => {
  // Ignorar requisições que não sejam GET
  if (event.request.method !== 'GET') return;

  // Ignorar requisições para o PocketBase (dados devem ser frescos)
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/') || url.port === '8090') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Salvar no cache se for resposta válida
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clone);
          });
        }
        return response;
      })
      .catch(() => {
        // Sem internet: retornar do cache
        return caches.match(event.request).then((cached) => {
          if (cached) return cached;
          // Para navegação, retornar index.html do cache
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});

// Notificação de atualização disponível
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
