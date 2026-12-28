// Video degli esercizi in campo: montaggio, esercizio, tecnica, giusto e sbagliato. Usa il lettore di spiegazione.js.
import { ESERCIZI_CAMPO as E, FINTE, PIEDE, schemaDi, scrivi } from './campo-dati.js';
import { disegnaSchema, preparaTela, totaleCinesini, durataMosse } from './campo-schema.js';
import { dipingiCorpo, dipingiPiede } from './campo-tecnica.js';
import { apriSpiegazione } from './spiegazione.js';
import { h } from './util.js';

export function copioneCampo(es, { piede = 'd', lv = 0, finta = null } = {}) {
  const e = E[es], s = schemaDi(es, { piede, lv, finta }), F = e.finte && FINTE.find(f => f.id === (finta || 'corpo')), W = t => scrivi(t, piede), n = totaleCinesini(s), o = [];
  s.gruppi.forEach((g, i) => o.push({ tipo: 'monta', titolo: 'Montaggio', testo: g.testo + '.' + (i === s.gruppi.length - 1 ? ` In tutto ${n === 1 ? 'un cinesino' : n + ' cinesini'}.` : ''), i }));
  if (!s.gruppi.length) o.push({ tipo: 'monta', titolo: 'Montaggio', testo: 'Nessun cinesino. Mettiti a 5 m dalla porta.', i: 0 });
  o.push({ tipo: 'esercizio', titolo: 'Esercizio', testo: W(e.cosa), min: durataMosse(s) + .6 });
  if (F) o.push({ tipo: 'corpo', titolo: F.nome, testo: W(F.testo), tec: F.id });
  if (e.tec.length > 1) e.tec.forEach((t, i) => o.push({ tipo: 'corpo', titolo: e.tecNomi[i], testo: W(e.chiavi[i] || e.chiavi[1]), tec: t }));
  else e.chiavi.forEach((c, i) => o.push({ tipo: i === 1 ? 'piede' : 'corpo', titolo: i === 1 ? 'Da vicino' : 'Tecnica', testo: W(c), tec: F ? F.id : e.tec[0] }));
  for (const [k, t] of e.errori) o.push({ tipo: 'confronto', titolo: 'Errore', testo: W(t), tec: F ? F.id : e.tec[0], errore: k });
  let da = 0; return o.map(x => { const sec = Math.max(4.6, x.min || 0, x.testo.length / 13 + 1.2), y = { ...x, sec, da }; da += sec; return y; });
}
export function disegnaVideo(cv, es, x, s, t) {
  const q = preparaTela(cv); if (!q) return; const { c, area } = q, { piede = 'd' } = x, v = t - s.da, sotto = { ...area, y: 24, h: area.h - 24 }; // lo schema sta sotto il titolo della scena
  if (s.tipo === 'monta') disegnaSchema(c, sotto, schemaDi(es, x), { montati: s.i + Math.min(.999, v / (s.sec * .55)) });
  else if (s.tipo === 'esercizio') { const sc = schemaDi(es, x); disegnaSchema(c, sotto, sc, { tempo: v % (durataMosse(sc) + .6), quote: false }); }
  else if (s.tipo === 'corpo') dipingiCorpo(c, area, s.tec, v * .62, { piede });
  else if (s.tipo === 'piede') dipingiPiede(c, area, s.tec, v * .42, { piede });
  else { const m = area.w / 2; dipingiCorpo(c, { ...area, w: m }, s.tec, v * .5, { piede, segno: 'si' }); dipingiCorpo(c, { ...area, x: m, w: m }, s.tec, v * .5, { piede, errore: s.errore, segno: 'no' }); c.fillStyle = 'rgba(159,176,198,.4)'; c.fillRect(m - .5, 34, 1, area.h - 44); }
}
export function fonteCampo(es, x = {}) {
  const e = E[es], c = copioneCampo(es, x), s = schemaDi(es, x), p = x.piede || 'd', W = t => scrivi(t, p), n = totaleCinesini(s);
  return { id: es, nome: e.nome, copione: c, fronte: false, disegna: (cv, t) => disegnaVideo(cv, es, x, c.findLast(q => t >= q.da - 1e-6) || c[0], t), sopra: e.senzaPiede ? '' : `<p class="nota piede-ora">Piede: <b>${PIEDE[p]}</b></p>`,
    testi: `<h3>Cosa fai</h3><p>${h(W(e.cosa))}</p><h3>Montaggio, ${n === 1 ? '1 cinesino' : n + ' cinesini'}</h3>${s.gruppi.length ? `<ul class="punti">${s.gruppi.map(g => `<li>${h(g.testo)}</li>`).join('')}</ul>` : '<p>Non servono cinesini.</p>'}<p class="nota sin">Un passo lungo vale circa 1 metro.</p><h3>Punti chiave</h3><ul class="punti">${e.chiavi.map(k => `<li>${h(W(k))}</li>`).join('')}</ul><h3>Errori comuni</h3><ul class="punti">${e.errori.map(k => `<li>${h(k[1])}</li>`).join('')}</ul>${e.livelli ? `<h3>Più difficile</h3><p>${e.livelli.map(l => l.testo).join('. Poi: ')}.</p>` : ''}` };
}
export const apriVideoCampo = (es, x, opz) => apriSpiegazione(fonteCampo(es, x), opz);
