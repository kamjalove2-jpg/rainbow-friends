// 인터넷 없이도 열리게 한다. 파일을 고친 뒤에는 VERSION을 올려야 아이패드에 새 버전이 보인다.
const VERSION = 'rainbow-v5';
const VOICE = 'rainbow-voice'; // 목소리 파일은 이름에 내용 표시가 붙어 있어 버전이 바뀌어도 다시 받지 않는다
const ASSETS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/jua.woff2',
  ...['app', 'home', 'games', 'parent', 'ui', 'view', 'rig', 'pets', 'store', 'audio', 'db', 'data', 'nums', 'trace', 'ice', 'pets2', 'draw'].map((n) => `js/${n}.js`),
  'voice/index.json',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 같은 주소(github.io)의 다른 앱 캐시는 건드리지 않는다
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('rainbow-') && k !== VERSION && k !== VOICE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (/\/voice\/[^/]+\.bin$/.test(new URL(e.request.url).pathname)) { e.respondWith(caches.open(VOICE).then(async (c) => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) await c.put(e.request, r.clone()); return r; })); return; }
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});
