/**
 * Network-First Service Worker (GitHub Pages 최신 버전 즉시 반영용)
 * - 같은 출처(origin) 요청은 항상 네트워크에서 최신 버전을 먼저 확인(cache: 'no-store')합니다.
 * - 오프라인일 때만 캐시를 폴백으로 사용합니다.
 */
const CACHE_NAME = 'church-stage-v55-0';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 외부 도메인(Firebase SDK/RTDB 등)은 가로채지 않고 브라우저 기본 처리에 맡김
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((networkRes) => {
        if (networkRes && networkRes.ok) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() => caches.match(req))
  );
});
