// Cambia VERSIONE a ogni pubblicazione: è ciò che fa comparire "Aggiornamento pronto".
const VERSIONE = '1.1.0', CACHE = 'novanta-' + VERSIONE, CLIP = 'novanta-clip';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'css/stile.css', 'font/barlow-condensed-600.woff2', 'font/barlow-condensed-700.woff2', 'icone/icona-180.png', 'icone/icona-192.png', 'icone/icona-512.png',
  ...['app', 'allenamento', 'animazioni', 'archivio', 'campo', 'campo-dati', 'campo-gara', 'campo-motore', 'campo-schema', 'campo-tecnica', 'campo-video', 'dati', 'figura', 'motore', 'palco', 'programma', 'spiegazione', 'tempo', 'util', 'voce'].map(x => `js/${x}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('novanta-') && x !== CACHE && x !== CLIP).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'attiva') self.skipWaiting(); });

// Clip facoltative: la pagina chiede se esistono e il file viene tenuto anche per l'uso senza rete.
async function esisteClip(u) {
  const pulito = u.origin + u.pathname, c = await caches.open(CLIP); let si = false;
  try { const r = await fetch(pulito, { cache: 'no-cache' }); si = r.ok && !/text\/html/.test(r.headers.get('content-type') || ''); if (si) await c.put(pulito, r); else if (r.status === 404) await c.delete(pulito); } catch { si = !!await c.match(pulito); }
  return new Response(JSON.stringify({ esiste: si }), { headers: { 'content-type': 'application/json' } });
}
async function daiClip(q) { // Safari chiede i video a pezzi
  const r = await (await caches.open(CLIP)).match(q.url); if (!r) return fetch(q);
  const b = await r.blob(), m = /bytes=(\d+)-(\d*)/.exec(q.headers.get('range') || ''); if (!m) return new Response(b, { headers: { 'content-type': 'video/mp4' } });
  const da = +m[1], a = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
  return new Response(b.slice(da, a + 1), { status: 206, headers: { 'content-type': 'video/mp4', 'content-range': `bytes ${da}-${a}/${b.size}`, 'accept-ranges': 'bytes', 'content-length': a - da + 1 } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/media\/[\w-]+\.mp4$/.test(u.pathname)) { e.respondWith(u.search === '?esiste' ? esisteClip(u) : daiClip(e.request)); return; }
  e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
