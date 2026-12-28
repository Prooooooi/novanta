// Il palco: disegna una scena su canvas, o la clip reale se esiste. Contiene anche il copione delle spiegazioni.
import { disegna } from './figura.js';
import { ANIM, scena, inquadra, durataGiro } from './animazioni.js';
import { ESERCIZI } from './dati.js';

export function dipingi(cv, id, t, { gradi, lato = 0, lenta = false, muscoli = null, errore = false, forza = .9 } = {}) {
  const r = cv.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k);
  if (!w || !h) return ''; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, r.width, r.height);
  const a = ANIM[id], g = gradi ?? (errore && a.erroreGradi || a.gradi), q = scena(id, t, { lenta, lato: a.alterna ? 0 : lato, errore });
  disegna(c, { x: 0, y: 0, w: r.width, h: r.height }, q.j, q.att, { gradi: g, inq: inquadra(id, g, a.alterna ? 0 : lato), muscoli, forza, suolo: q.suolo, alfa: q.alfa, sbagliato: errore });
  return q.testo;
}

// Momento più significativo del movimento: serve per le miniature.
export function picco(id) { const f = ANIM[id].fasi; return f.length === 4 && ANIM[id].specchio ? f[0].sec + f[1].sec - .001 : id === 'salto' ? 1.2 : f[0].sec - .001; }

export function copione(es) {
  const e = ESERCIZI[es], P = [['inizio', 'Posizione iniziale', e.inizio + (e.avviso ? ' ' + e.avviso : '')], ['movimento', 'Movimento', e.movimento], ['muscoli', 'Muscoli usati', e.muscoli], ['errore', 'Errore comune', e.errore]];
  if (e.facile) P.push(['facile', e.facile.etichetta ? 'Alternativa' : 'Versione facile', e.facile.testo]);
  const v = P.map(([tipo, titolo, testo]) => ({ tipo, titolo, testo, sec: Math.max(tipo === 'movimento' ? 6 : 4, testo.length / 14 + 1) }));
  const tot = v.reduce((t, x) => t + x.sec, 0), k = tot < 20 ? 20 / tot : tot > 30 ? 30 / tot : 1; let da = 0;
  return v.map(x => { const y = { ...x, sec: x.sec * k, da }; da += y.sec; return y; });
}
export const durataCopione = c => c[c.length - 1].da + c[c.length - 1].sec;
export const scenaCopione = (c, t) => c.findLast(x => t >= x.da - 1e-6) || c[0];

export function dipingiSpiegazione(cv, es, t, gradi) {
  const e = ESERCIZI[es], c = copione(es), s = scenaCopione(c, t), x = t - s.da, a = ANIM[e.anim];
  if (s.tipo === 'inizio') dipingi(cv, e.anim, 0, { gradi });
  else if (s.tipo === 'movimento') dipingi(cv, e.anim, a.suolo ? x * .5 : x * .75, { gradi });
  else if (s.tipo === 'muscoli') dipingi(cv, e.anim, picco(e.anim), { gradi, muscoli: a.muscoli, forza: .62 + .33 * Math.sin(x * 4) });
  else if (s.tipo === 'errore') dipingi(cv, e.anim, a.taglio || a.tenuta ? picco(e.anim) + (a.taglio ? .6 : 0) : Math.min(picco(e.anim), x * .8), { gradi, errore: true });
  else dipingi(cv, e.facile.anim, x * .85, { gradi: undefined });
  return s;
}

/* Clip reali facoltative: media/<id>.mp4. Le cerca il service worker, così un file mancante non dà errori. */
const clip = new Map();
export async function cercaClip(id) {
  if (clip.has(id)) return clip.get(id); if (!navigator.serviceWorker?.controller) return null;
  let u = null; try { const r = await fetch(`media/${id}.mp4?esiste`); u = (await r.json()).esiste ? `media/${id}.mp4` : null; } catch { return null; }
  clip.set(id, u); return u;
}
export function montaClip(box, id) {
  let vivo = true, v = null;
  cercaClip(id).then(u => { if (!u || !vivo) return; v = document.createElement('video'); v.muted = v.playsInline = v.loop = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.className = 'clip'; v.src = u; v.onerror = () => { v?.remove(); v = null; clip.set(id, null); }; v.oncanplay = () => box.classList.add('con-clip'); box.append(v); v.play().catch(() => {}); });
  return { togli() { vivo = false; v?.remove(); box.classList.remove('con-clip'); }, ferma(p) { if (!v) return; if (p) v.pause(); else if (v.paused) v.play().catch(() => {}); }, velocita(x) { if (v) v.playbackRate = x; } };
}
