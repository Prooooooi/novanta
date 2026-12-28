// Calcoli sul programma: settimana, giorno, serie di giorni, record, premi.
import { PROGRAMMA, SETTIMANE, ESERCIZI } from './dati.js';
import { premiCampo } from './campo-motore.js';
import { giorniTra, giornoSett, piuGiorni } from './tempo.js';

export function giornoDi(d, k) {
  const g = giornoSett(k), n = d.inizio ? giorniTra(d.inizio, k) : -1, p = PROGRAMMA[g];
  const stato = n < 0 ? 'prima' : n >= SETTIMANE * 7 ? 'finito' : 'attivo';
  return { data: k, g, n, stato, settimana: stato === 'attivo' ? Math.floor(n / 7) + 1 : null, calcio: p.calcio, seduta: stato === 'attivo' ? p.seduta : null };
}
export const fatta = (d, k) => d.sedute.find(s => s.data === k && s.serie.length);
export function esito(d, k, oggi) {
  const g = giornoDi(d, k);
  if (d.riposi[k]) return 'riposo';
  if (!g.seduta) return 'ok';
  if (fatta(d, k) || d.campo?.sedute.some(s => s.data === k && s.sostituisce)) return 'ok'; // il campo al posto della seduta vale
  return k === oggi ? 'attesa' : 'perso';
}
const periodi = (d, oggi) => [...d.cicli, ...(d.inizio ? [{ inizio: d.inizio, fine: piuGiorni(d.inizio, SETTIMANE * 7 - 1) }] : [])].map(c => ({ inizio: c.inizio, fine: c.fine < oggi ? c.fine : oggi })).filter(c => c.inizio <= c.fine);
// Giorni di fila seguiti: riposo e calcio contano, oggi non penalizza finché non è finito.
export function serieGiorni(d, oggi) {
  let ora = 0, totale = 0, migliore = 0;
  for (const c of periodi(d, oggi)) {
    const vecchio = c.inizio !== d.inizio, dd = vecchio ? { ...d, inizio: c.inizio } : d;
    for (let k = c.inizio; k <= c.fine; k = piuGiorni(k, 1)) { const e = esito(dd, k, oggi); if (e === 'perso') ora = 0; else if (e !== 'attesa') { ora++; totale++; migliore = Math.max(migliore, ora); } }
  }
  return { ora, totale, migliore };
}
export function record(d) {
  const o = {}, metti = (k, nome, r, u, data) => { if (r > 0 && (!o[k] || r > o[k].r)) o[k] = { nome, r, u, data }; };
  for (const s of d.sedute) for (const x of s.serie) {
    const e = ESERCIZI[x.es]; if (!e || x.u === 'm' || e.libero) continue;
    if (x.var === 'facile') { if (x.es === 'dip') metti('piegamenti', ESERCIZI.piegamenti.nome, x.r, x.u, s.data); if (x.es === 'rematore') metti('rematoreElastico', ESERCIZI.rematoreElastico.nome, x.r, x.u, s.data); continue; }
    const base = e.nome.replace(' con elastico', ''); if (e.elastico) metti(x.es + (x.el ? '-el' : ''), `${base} ${x.el ? 'con' : 'senza'} elastico`, x.r, x.u, s.data); else metti(x.es, e.nome, x.r, x.u, s.data);
  }
  for (const t of d.test) for (const [k, r] of Object.entries(t.val)) {
    const el = t.el[k]; if (k === 'trazioni' || k === 'dip') metti(k + (el ? '-el' : ''), `${k === 'dip' ? 'Dip' : 'Trazioni'} ${el ? 'con' : 'senza'} elastico`, r, 'rip', t.data);
    else metti(k === 'salto' ? 'salto' : k, k === 'salto' ? 'Salto in lungo' : ESERCIZI[k].nome, r, k === 'plank' ? 's' : k === 'salto' ? 'cm' : 'rip', t.data);
  }
  return Object.values(o);
}
export function nuoviPremi(d, oggi) {
  const s = serieGiorni(d, oggi), v = d.viste.filter(x => ESERCIZI[x]).length, c = d.sedute.filter(x => x.completa);
  const ok = { prima: c.length > 0, test: d.test.length > 0, g7: s.totale >= 7, g28: s.totale >= 28, g56: s.totale >= 56, riposo: Object.keys(d.riposi).length > 0, recupero: c.some(x => x.saltate === 0), tecnica: v >= 10, maestro: v >= Object.keys(ESERCIZI).length, ...premiCampo(d) };
  const nuovi = Object.keys(ok).filter(k => ok[k] && !d.premi[k]); for (const k of nuovi) d.premi[k] = oggi; return nuovi;
}
// Ultime ripetizioni fatte nella stessa versione dell'esercizio.
export function ultima(d, es, variante) { for (let i = d.sedute.length - 1; i >= 0; i--) { const x = d.sedute[i].serie.filter(q => q.es === es && q.var === variante && q.r > 0); if (x.length) return x[x.length - 1]; } return null; }
