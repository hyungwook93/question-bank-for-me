/* 오프라인 실행용 서비스 워커: 프로그램 파일만 캐시합니다. 사용자의 문제 기록은 다루지 않습니다. */
const CACHE = 'kisa-bank-v10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'lib/xlsx.full.min.js', 'lib/pdf.min.js', 'lib/pdf.worker.min.js', 'lib/cmaps.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin) return;
  // 공용 문제(data/)는 항상 최신을 받아옴 (앱이 분석 결과를 따로 저장하므로 캐시하지 않음)
  if(url.pathname.includes('/data/')) return;
  // 화면(index.html)은 네트워크 우선 → 업데이트가 바로 반영되고, 오프라인이면 캐시 사용
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('index.html', cp)); return r; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
