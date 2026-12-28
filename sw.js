// Offline-Betrieb: alles kommt aus dem Speicher. Eine neue Version (neue Nummer in CACHE) wird im Hintergrund
// vollständig geladen und dann auf einmal ausgetauscht. So mischen sich nie alte und neue Dateien.
const CACHE = 'turnhalle-39';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png',
  'fonts/archivo-latin-wdth-normal.woff2',
  ...['three.js', 'trainer.js', 'stage.js', 'muscles.js', 'life.js', 'moves.js', 'steps.js', 'band.js', 'welt.js', 'dress.js', 'info.json', 'male.glb', 'mask-male.jpg', 'female.glb', 'mask-female.jpg'].map(f => '3d/' + f), 'voice/index.json', 'voice/frau.mp3', 'voice/mann.mp3',
  ...'hampel wandsitz liege crunch stufe knie dips plank knielauf ausfall liegerot seit burpee berg bruecke superman rad beinheben seitaus boxen vier waden sprung armkreis beuge katze kobra kind seitbeuge hueft hund klimm negativ haengen hangknie dreher bandzieh rudern einbein rplank deadbug seitli seitre einli einre kopf nackseit yheben seitheb liegeeng liegeerh tap bul bulli bulre vorrud kreuz drueck pike body jubel'.split(' ').map(i => `3d/img/${i}.jpg`),
  ...Array.from({ length: 15 }, (_, i) => `welt/${i + 1}.webp`),
  // Bilder der schwereren Stufen: Übung und Zahl der Stufen
  ...'ausfall:3 bandzieh:3 beinheben:2 berg:2 bruecke:3 bul:3 bulli:3 bulre:3 burpee:2 deadbug:2 drueck:3 einbein:3 einli:3 einre:3 klimm:2 knie:3 knielauf:2 kreuz:3 liege:3 liegeeng:3 liegeerh:2 liegerot:2 negativ:2 pike:3 plank:3 rplank:2 rudern:3 seit:2 seitheb:2 seitli:2 seitre:2 sprung:2 stufe:3 superman:2 tap:2 vier:2 vorrud:3 waden:2 yheben:2'.split(' ').flatMap(x => { const [i, n] = x.split(':'); return Array.from({ length: +n }, (_, j) => `3d/img/${i}_${j + 1}.jpg`); })];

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
