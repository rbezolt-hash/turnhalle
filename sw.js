// Offline-Betrieb: alles kommt aus dem Speicher. Eine neue Version (neue Nummer in CACHE) wird im Hintergrund
// vollständig geladen und dann auf einmal ausgetauscht. So mischen sich nie alte und neue Dateien.
const CACHE = 'turnhalle-28';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png',
  'fonts/archivo-latin-wdth-normal.woff2',
  ...['three.js', 'trainer.js', 'stage.js', 'muscles.js', 'life.js', 'moves.js', 'dress.js', 'info.json', 'male.glb', 'mask-male.jpg', 'female.glb', 'mask-female.jpg'].map(f => '3d/' + f), 'voice/index.json', 'voice/frau.mp3', 'voice/mann.mp3',
  ...'hampel wandsitz liege crunch stufe knie dips plank knielauf ausfall liegerot seit burpee berg bruecke superman rad beinheben seitaus boxen vier waden sprung armkreis beuge katze kobra kind seitbeuge hueft hund klimm negativ haengen hangknie dreher bandzieh rudern einbein rplank deadbug seitli seitre einli einre kopf nackseit yheben seitheb liegeeng liegeerh tap bul bulli bulre vorrud kreuz drueck pike body jubel'.split(' ').map(i => `3d/img/${i}.jpg`)];

// Nur echte App-Dateien speichern, nie eine Umleitung.
const good = r => r.ok && !r.redirected && r.type === 'basic';

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map(async f => {
    const r = await fetch(f, { cache: 'reload', credentials: 'same-origin' });
    if (!good(r)) throw new Error('Nicht ladbar: ' + f);
    await cache.put(f, r);
  }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    if (hit) return hit;
    const r = await fetch(e.request);
    if (good(r)) await cache.put(key, r.clone());
    return r;
  })());
});
