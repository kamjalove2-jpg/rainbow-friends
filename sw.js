// 인터넷 없이도 열리게 한다. 파일을 고친 뒤에는 VERSION을 올려야 아이패드에 새 버전이 보인다.
const VERSION = 'rainbow-v2';
const ASSETS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/jua.woff2',
  ...['app', 'home', 'games', 'parent', 'ui', 'view', 'rig', 'pets', 'store', 'audio', 'db', 'data', 'nums', 'trace', 'ice'].map((n) => `js/${n}.js`),
  'voice/index.json', 'voice/mong.bin', 'voice/bolt.bin', 'voice/star.bin',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 같은 주소(github.io)의 다른 앱 캐시는 건드리지 않는다
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('rainbow-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});
