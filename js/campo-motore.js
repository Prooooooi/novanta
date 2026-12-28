// Campo: regole del giorno, creazione della seduta e passi. Nessuna grafica.
import { ESERCIZI_CAMPO as E, PRONTE, FINTE, PRIMA, DOPO, cinesiniDi } from './campo-dati.js';
import { giornoDi, fatta } from './programma.js';
import { piuGiorni } from './tempo.js';

export const MAX_TIRI = 40, MAX_FORTI = 15, MAX_CIN = 20, SEC_PRIMA = 600, SEC_DOPO = 300;
export const GIORNATE = [['normale', 'Normale'], ['saltato', 'Allenamento di squadra saltato'], ['vacanza', 'Vacanza'], ['vigilia', 'Giorno prima della partita'], ['stanche', 'Gambe stanche']];
const TIRI_PESANTI = 20;
export const pesante = s => s.forti > 0 || s.tiri > TIRI_PESANTI;
export const campoDel = (d, k) => d.campo.sedute.find(s => s.data === k);

/* ---------- regole del giorno ---------- */
export function attivo(d, k) {
  if (d.riposi[k]) return false; if (fatta(d, k) || campoDel(d, k)) return true;
  return !!giornoDi(d, k).calcio && !['saltato', 'vacanza'].includes(d.campo.giorni[k]);
}
// blocco = oggi niente campo. Altrimenti i limiti: si possono solo stringere, mai allargare.
export function regole(d, oggi, { giorno = 'normale', insieme = false } = {}) {
  const G = giornoDi(d, oggi), vac = giorno === 'vacanza', no = (blocco, altro = {}) => ({ blocco, min: 0, tiri: 0, forti: 0, avvisi: [], ...altro });
  if (d.campo.botta === oggi) return no('Hai preso una botta alla testa. Oggi niente campo e niente scheda: fatti vedere da un medico prima di riprendere.', { grave: 1 });
  if (d.riposi[oggi]) return no('Oggi hai scelto il riposo. Il campo ti aspetta un altro giorno.');
  if (campoDel(d, oggi)) return no('Hai già fatto campo oggi. Ora recupera.', { fatto: 1 });
  if (G.calcio === 'Partita' && !vac) return no('Oggi c’è la partita: niente campo.');
  if (G.calcio && G.calcio !== 'Partita' && !vac && giorno !== 'saltato') return no('Oggi c’è l’allenamento di squadra: il campo non serve. Se è saltato, scegli “Allenamento di squadra saltato”.');
  if (vac && [1, 2, 3, 4, 5, 6].every(i => attivo(d, piuGiorni(oggi, -i)))) return no('Ti sei allenato sei giorni di fila. In vacanza serve almeno un giorno intero di riposo: è oggi.');
  const r = { blocco: '', min: 90, tiri: MAX_TIRI, forti: MAX_FORTI, scatti: true, leggera: false, sostituisce: null, insieme: false, avvisi: [] };
  const stringi = (min, tiri, testo) => { r.min = Math.min(r.min, min); r.tiri = Math.min(r.tiri, tiri); r.forti = 0; r.scatti = false; r.leggera = true; r.avvisi.push(testo); };
  const inPalestra = !!fatta(d, oggi) || d.corso?.data === oggi, s = G.seduta, partitaDomani = giornoDi(d, piuGiorni(oggi, 1)).calcio === 'Partita' && !vac;
  if (s === 'A' || s === 'B') {
    if (insieme || inPalestra) { r.insieme = true; stringi(30, 10, inPalestra ? `Hai già iniziato la seduta ${s}: al massimo 30 minuti di tecnica leggera, senza scatti né tiri forti.` : `Insieme alla seduta ${s}: al massimo 30 minuti di tecnica leggera, senza scatti né tiri forti.`); }
    else { r.sostituisce = s; r.avvisi.push(`Il campo prende il posto della seduta ${s}: oggi fai una delle due.`); }
  }
  if (s === 'C') {
    if (inPalestra && partitaDomani) return no('Hai già fatto la seduta C e domani giochi. Per oggi basta così.');
    if (inPalestra) { r.insieme = true; stringi(30, 10, 'Hai già fatto la seduta C: al massimo 30 minuti di tecnica leggera.'); }
    else { r.sostituisce = 'C'; r.avvisi.push('Se fai il campo, la seduta C è rimandata a sabato prossimo.'); }
  }
  if (partitaDomani || giorno === 'vigilia') stringi(40, 15, 'Domani giochi: massimo 40 minuti, tecnica leggera e 10-15 tiri facili.');
  if (giorno === 'stanche') stringi(45, 10, 'Gambe stanche: tecnica leggera, pochi tiri facili e niente scatti.');
  const ieri = campoDel(d, piuGiorni(oggi, -1)); if (ieri && pesante(ieri) && !r.leggera) { r.tiri = Math.min(r.tiri, 15); r.forti = 0; r.avvisi.push('Ieri hai tirato molto: oggi al massimo 15 tiri, nessuno a forza piena.'); }
  return r;
}

/* ---------- creazione ---------- */
export const secTiro = c => c.recinzione ? 30 : 45;
export const piediDi = c => c.piede === 'destro' ? ['d'] : c.piede === 'sinistro' ? ['s'] : c.debole === 'destro' ? ['d', 's'] : ['s', 'd'];
// Perché un esercizio oggi non si può fare. '' = si può.
export function motivo(es, c, r) {
  const e = E[es]; if (e.porta && !c.porta) return 'serve la porta'; if (e.muro && !c.muro) return 'serve il muro';
  const n = cinesiniDi(es), n1 = e.tiro ? Math.max(n, cinesiniDi('accompagna-gamba')) : n; if (n1 > Math.min(MAX_CIN, c.cin)) return `servono ${n1} cinesini`;
  if (e.scatto && !r.scatti) return 'oggi niente scatti'; if (r.leggera && !e.leggero) return 'oggi solo tecnica leggera'; if (e.forza === 3 && !r.forti) return 'oggi niente tiri forti'; return '';
}
// dose = { serie, rip } per piede. Restituisce l'elenco delle serie, nell'ordine in cui si fanno.
export function serieDi(es, dose, piedi, rapporto, { petto = true } = {}) {
  const e = E[es], out = []; if (e.senzaPiede) return [{ p: null, n: dose.rip }];
  if (e.modi) { const m = rapporto === 's' ? [['s', 2], ['d', 1]] : piedi.length === 2 ? [[piedi[0], dose.modo ?? dose.rip], [piedi[1], dose.modo ?? dose.rip], ['a', dose.modo ?? dose.rip]] : [[piedi[0], dose.rip]]; return m.map(([p, n]) => e.tempo ? { p, n: 0, tempo: rapporto === 's' ? n * 60 : piedi.length === 2 ? e.tempo : 150 } : { p, n }); }
  let per = piedi.map(p => [p, dose.serie, dose.rip]);
  if (rapporto === 's' && piedi.length === 2) per = dose.serie > 1 ? [['s', 2, dose.rip], ['d', 1, dose.rip]] : [['s', 1, Math.floor(dose.rip / 2) * 2], ['d', 1, Math.floor(dose.rip / 2)]];
  if (e.lato) for (const [p, s, n] of per) for (let i = 0; i < s; i++) out.push({ p, n });
  else for (let i = 0; i < Math.max(...per.map(x => x[1])); i++) for (const [p, s, n] of per) if (i < s) out.push({ p, n });
  if (e.petto && petto) for (let i = 0; i < Math.max(1, dose.serie); i++) out.push({ p: null, n: e.petto, et: 'Petto' });
  return out;
}
export const ripetizioni = b => b.serie.reduce((t, s) => t + (s.tempo ? s.tempo / 10 : s.n), 0);
export const tiriDi = b => E[b.es].tiro ? b.serie.reduce((t, s) => t + s.n, 0) : 0;
export const fortiDi = b => E[b.es].forza === 3 ? tiriDi(b) : 0;
export const conta = bl => ({ tiri: bl.reduce((t, b) => t + tiriDi(b), 0), forti: bl.reduce((t, b) => t + fortiDi(b), 0), testa: bl.reduce((t, b) => t + (b.es === 'colpo-testa' ? b.serie[0].n : 0), 0) });
export const chiaveMontaggio = b => { const e = E[b.es]; return (e.monta || b.es) + (b.lv || 0) + (e.lato ? b.serie[0].p + (b.finta === 'sterzata') : ''); };
export function secBlocco(b, c, prima) {
  const e = E[b.es], cin = cinesiniDi(b.es); let t = 30 + (prima && chiaveMontaggio(prima) === chiaveMontaggio(b) ? 10 : 20 + 8 * cin);
  b.serie.forEach((s, i) => { t += s.tempo || s.n * (e.tiro ? secTiro(c) + (e.corsa ? 5 : 0) : e.sec); if (i < b.serie.length - 1) t += e.pausa; if (e.lato && i && b.serie[i - 1].p !== s.p) t += 10 + 6 * cin; }); return t;
}
export const secSeduta = (bl, c) => SEC_PRIMA + SEC_DOPO + bl.reduce((t, b, i) => t + secBlocco(b, c, bl[i - 1]), 0);

const ORD = { tecnica: 0, velocita: 1, tiri: 2 };
// Prima la tecnica, poi la velocità, poi i tiri. Vicini gli esercizi con gli stessi cinesini.
export function ordina(bl) {
  const v = bl.map((b, i) => ({ b, i })); v.sort((x, y) => ORD[E[x.b.es].fase] - ORD[E[y.b.es].fase] || (E[y.b.es].primo || 0) - (E[x.b.es].primo || 0) || (E[x.b.es].senzaPiede || 0) - (E[y.b.es].senzaPiede || 0) || x.i - y.i);
  const o = v.map(x => x.b); for (let i = 0; i < o.length; i++) { const m = E[o[i].es].monta; if (!m) continue; const k = o.findIndex((b, q) => q > i + 1 && E[b.es].monta === m); if (k > 0) o.splice(i + 1, 0, o.splice(k, 1)[0]); } return o;
}
let cont = 0;
function blocco(es, dose, piedi, c, altro = {}) { return { id: `b${Date.now().toString(36)}${cont++}`, es, dose: { ...dose }, piedi: [...piedi], rapporto: c.rapporto || null, lv: c.livelli?.[es] || 0, serie: serieDi(es, dose, piedi, c.rapporto), ...altro }; }
const rifai = b => { b.serie = serieDi(b.es, b.dose, b.piedi, b.rapporto); return b; };
const minima = (e, rapporto) => ({ serie: e.serieMin, rip: e.tiro ? Math.max(e.ripMin, rapporto && e.ripMin < 5 ? 4 : 3) : e.ripMin || e.rip });

/* c = { modo: 'temi' | 'pronta', temi, pronta, piede, minuti, porta, muro, cin, recinzione, debole, finta, livelli } */
export function crea(c, r) {
  const T = Math.min(c.minuti, r.min) * 60, esclusi = [], P = c.modo === 'pronta' ? PRONTE[c.pronta] : null; c = { ...c, rapporto: P?.rapporto || null };
  let lista = P ? P.lista.map(([es, p]) => [es, p === 2 ? piediDi({ ...c, piede: 'entrambi', ...(P.rapporto && { debole: 'sinistro' }) }) : [p]]) : c.temi.flatMap(t => Object.keys(E).filter(k => E[k].temi.includes(t)).map(k => [k, piediDi(c)]));
  lista = lista.filter(([es], i) => lista.findIndex(q => q[0] === es) === i);
  if (!P) { const giro = []; for (let i = 0; giro.length < lista.length; i++) for (const t of c.temi) { const q = lista.filter(([es]) => E[es].temi.find(x => c.temi.includes(x)) === t)[i]; if (q) giro.push(q); } lista = giro; } // un esercizio per tema, poi i secondi
  lista = lista.filter(([es]) => { const m = motivo(es, c, r); if (m) esclusi.push({ es, motivo: m }); return !m; });
  const tot = bl => secSeduta(ordina(bl), c), sta = bl => { const n = conta(bl); return tot(bl) <= T && n.tiri <= r.tiri && n.forti <= r.forti && n.testa <= 5; };
  let bl = []; const altroDi = es => E[es].finte ? { finta: c.finta || FINTE[0].id } : {};
  const primo = () => blocco('accompagna-gamba', { serie: 1, rip: 5 }, piediDi({ ...c, piede: P ? 'entrambi' : c.piede }), { ...c, rapporto: null }, { riscalda: 1 });
  const metti = l => { for (const [es, p] of l) {
    const e = E[es], b = blocco(es, minima(e, c.rapporto), p, c, altroDi(es)); if (es === 'accompagna-gamba') b.riscalda = 1; if (bl.some(x => x.es === es)) continue;
    const prova = [...bl, ...(e.tiro && es !== 'accompagna-gamba' && !bl.some(x => x.es === 'accompagna-gamba') ? [primo()] : []), b]; if (sta(prova)) bl = prova; else esclusi.push({ es, motivo: conta(prova).tiri > r.tiri ? 'supera i tiri di oggi' : 'non c’è tempo' });
  } };
  // aumenta le dosi, un passo per volta, finché c'è tempo e i limiti lo permettono
  const cresci = () => { for (let cambiato = true, g = 0; cambiato && g < 60; g++) { cambiato = false; for (const b of bl) { const e = E[b.es]; if (b.riscalda && !(P && c.pronta === 'gamba')) continue; const v = structuredClone(b.dose); if (b.dose.rip < e.rip) b.dose.rip++; else if (b.dose.serie < e.serie) b.dose.serie++; else continue; rifai(b); if (sta(bl)) cambiato = true; else { b.dose = v; rifai(b); } } } };
  const base = P?.base ? P.lista.slice(0, P.base).map(x => x[0]) : null; metti(lista.filter(([es]) => !base || base.includes(es))); cresci(); // prima gli esercizi centrali, poi quelli in più
  if (base) for (const q of lista.filter(([es]) => !base.includes(es))) { metti([q]); cresci(); }
  bl = ordina(bl); return { nome: P ? P.nome : 'Seduta libera', chiave: P ? c.pronta : 'libera', blocchi: bl, esclusi, secondi: bl.length ? tot(bl) : 0, minuti: T / 60, limiti: { tiri: r.tiri, forti: r.forti, min: r.min, scatti: r.scatti, leggera: r.leggera }, cfg: { piede: c.piede, porta: c.porta, muro: c.muro, cin: c.cin, recinzione: c.recinzione, debole: c.debole, rapporto: c.rapporto, livelli: c.livelli || {} } };
}
// Dopo una modifica: riduce le ripetizioni finché tutto sta nei limiti. Se non basta, toglie l'ultimo aggiunto.
export function rientra(s, fatti = { tiri: 0, forti: 0, sec: 0 }) {
  const L = s.limiti, T = Math.min(s.minuti, L.min) * 60; let bl = s.blocchi;
  for (let g = 0; g < 400; g++) {
    const n = conta(bl), t = secSeduta(bl, s.cfg), forti = n.forti + fatti.forti > L.forti, troppi = n.tiri + fatti.tiri > L.tiri; if (!forti && !troppi && t <= T + 1) break;
    const cand = bl.filter(b => !b.bloccato && !(b.riscalda && b.dose.serie === 1) && (!forti || fortiDi(b)) && (forti || !troppi || tiriDi(b))).filter(b => b.dose.serie > E[b.es].serieMin || b.dose.rip > (E[b.es].tiro ? 1 : E[b.es].ripMin || E[b.es].rip)).sort((a, b) => ripetizioni(b) - ripetizioni(a))[0];
    if (!cand) { const via = bl.findLast(b => !b.bloccato && !b.riscalda && (!forti || fortiDi(b)) && (forti || !troppi || tiriDi(b))); if (!via) break; bl = bl.filter(b => b !== via); continue; }
    if (cand.dose.serie > E[cand.es].serieMin) cand.dose.serie--; else cand.dose.rip--; rifai(cand);
  }
  if (!bl.some(b => tiriDi(b) && !b.riscalda) && s.chiave !== 'gamba') bl = bl.filter(b => !b.riscalda || b.bloccato);
  s.blocchi = bl; s.secondi = bl.length ? secSeduta(bl, s.cfg) : 0; return s;
}
export const alternative = (s, b, r) => Object.keys(E).filter(k => k !== 'accompagna-gamba' && !s.blocchi.some(x => x.es === k) && E[k].fase === E[b.es].fase && (!E[k].tiro || s.blocchi.some(x => x.es === 'accompagna-gamba')) && !motivo(k, s.cfg, r));
export function nuovoBlocco(s, es, vecchio, finta) { const e = E[es], b = blocco(es, { serie: e.serie, rip: e.rip }, vecchio.piedi.length ? vecchio.piedi : piediDi(s.cfg), s.cfg, e.finte ? { finta: finta || FINTE[0].id } : {}); if (e.senzaPiede) b.piedi = vecchio.piedi; return b; }
export function sostituisci(s, i, es, finta) { s.blocchi[i] = nuovoBlocco(s, es, s.blocchi[i], finta); return rientra(s); }
export function togli(s, i) { s.blocchi.splice(i, 1); return rientra(s); }
export const puoSpostare = (s, i, v) => { const a = s.blocchi[i], b = s.blocchi[i + v]; return !!a && !!b && E[a.es].fase === E[b.es].fase && !a.riscalda && !b.riscalda; };
export function sposta(s, i, v) { if (puoSpostare(s, i, v)) [s.blocchi[i], s.blocchi[i + v]] = [s.blocchi[i + v], s.blocchi[i]]; return rientra(s); }

/* ---------- seduta in corso ---------- */
const passiDi = b => {
  if (b.sec) return [{ t: 'tempo' }]; const e = E[b.es], o = []; b.serie.forEach((s, i) => { if (!i || e.lato && b.serie[i - 1].p !== s.p) o.push({ t: 'monta', s: i, cambio: i > 0 }); o.push({ t: 'serie', s: i }); const ultima = i === b.serie.length - 1; if (e.misura || !ultima) o.push({ t: ultima || e.misura ? 'esito' : 'pausa', s: i, sec: ultima ? 0 : e.pausa, misura: !!e.misura, gamba: !!e.tiro && !e.breve && !b.serie.slice(i + 1).some(q => q.p === s.p) }); }); return o;
};
export class CampoMotore {
  constructor(x, corso) {
    Object.assign(this, corso ? structuredClone(corso) : { v: 1, data: x.data, giorno: x.giorno, sostituisce: x.sostituisce, insieme: x.insieme, seduta: x.seduta, blocchi: [...PRIMA(x.seduta.cfg.muro), ...x.seduta.blocchi, ...DOPO], b: 0, k: 0, t: 0, conta: 0, durata: 0, righe: [], proposti: [] });
    this.pausa = false;
  }
  static valido(c) { return !!c && c.v === 1 && Array.isArray(c.blocchi) && Array.isArray(c.righe) && c.blocchi.length > 0 && c.blocchi.every(b => b && (b.sec > 0 || E[b.es] && Array.isArray(b.serie) && b.serie.length)) && c.b >= 0 && c.b < c.blocchi.length && !!passiDi(c.blocchi[c.b])[c.k] && !!c.seduta?.limiti && !!c.seduta?.cfg; }
  salvabile() { const { pausa, ...x } = this; return structuredClone(x); }
  get blocco() { return this.blocchi[this.b]; } get es() { return E[this.blocco?.es]; } get passi() { return passiDi(this.blocco); } get passo() { return this.fine ? { t: 'fine' } : this.passi[this.k]; } get serie() { return this.blocco.serie?.[this.passo.s]; }
  get resto() { return this.passo.t === 'tempo' ? Math.max(0, this.blocco.sec - this.t) : ['esito', 'pausa'].includes(this.passo.t) ? Math.max(0, this.passo.sec - this.t) : this.serie?.tempo ? Math.max(0, this.serie.tempo - this.t) : 0; }
  avanza(dt) { if (this.pausa || this.fine) return; this.t += dt; this.durata += dt; }
  vai() { this.t = 0; this.conta = 0; if (this.k < this.passi.length - 1) this.k++; else if (this.b < this.blocchi.length - 1) { this.b++; this.k = 0; } else this.fine = true; }
  piu() { const n = this.serie.n; if (this.passo.t === 'serie' && this.conta < n) this.conta++; return this.conta; }
  // "Fatto": se hai contato, vale il conteggio; altrimenti tutta la serie.
  fatto() {
    const p = this.passo; if (p.t !== 'serie') { this.vai(); return; } const s = this.serie, b = this.blocco;
    this.righe.push({ b: b.id, es: b.es, i: p.s, p: s.p, et: s.et || null, n: s.tempo ? Math.min(s.tempo, Math.round(this.t)) : this.conta || s.n, max: s.tempo || s.n, u: s.tempo ? 's' : 'rip', ok: null, t: null, tocchi: null, gamba: null, lv: b.lv || 0 }); this.vai();
  }
  get riga() { return this.righe.at(-1); }
  annulla() { if (this.passo.t === 'serie' && this.conta) { this.conta--; return true; } const r = this.righe.at(-1); if (!r) return false; const b = this.blocchi.findIndex(x => x.id === r.b); if (b < 0) return false; this.righe.pop(); this.b = b; this.k = passiDi(this.blocchi[b]).findIndex(p => p.t === 'serie' && p.s === r.i); this.t = 0; this.conta = 0; this.fine = false; return true; }
  saltaBlocco() { this.t = 0; this.conta = 0; if (this.b < this.blocchi.length - 1) { this.b++; this.k = 0; } else this.fine = true; }
  get fatti() { const o = { tiri: 0, forti: 0 }; for (const r of this.righe) if (E[r.es].tiro) { o.tiri += r.n; if (E[r.es].forza === 3) o.forti += r.n; } return o; }
  // Cambia l'esercizio in corso. I tiri già fatti contano nei limiti.
  cambia(es, finta) {
    const L = this.seduta.limiti, F = this.fatti, dopo = this.blocchi.slice(this.b + 1).filter(b => !b.sec), n = conta(dopo), nuovo = nuovoBlocco({ cfg: this.seduta.cfg }, es, this.blocco, finta), T = Math.max(secBlocco(this.blocco, this.seduta.cfg), 240);
    for (let g = 0; g < 60; g++) { const t = conta([nuovo]); if (F.tiri + n.tiri + t.tiri <= L.tiri && F.forti + n.forti + t.forti <= L.forti && secBlocco(nuovo, this.seduta.cfg) <= T) break; const e = E[es]; if (nuovo.dose.serie > e.serieMin) nuovo.dose.serie--; else if (nuovo.dose.rip > 1 && (e.tiro || nuovo.dose.rip > (e.ripMin || 3))) nuovo.dose.rip--; else { if (F.tiri + n.tiri + t.tiri > L.tiri || F.forti + n.forti + t.forti > L.forti) return false; break; } rifai(nuovo); }
    this.blocchi[this.b] = nuovo; this.k = 0; this.t = 0; this.conta = 0; return true;
  }
  stima() { let t = 0; this.blocchi.forEach((b, i) => { if (i < this.b) return; const s = b.sec || secBlocco(b, this.seduta.cfg, this.blocchi[i - 1]?.serie ? this.blocchi[i - 1] : null); t += i === this.b ? s * (1 - this.k / passiDi(b).length) : s; }); return t; }
  risultato(completa, dolore = false) { const righe = this.righe.filter(r => r.n > 0).map(({ b, i, max, ...r }) => r), F = this.fatti; return { data: this.data, nome: this.seduta.nome, chiave: this.seduta.chiave, giorno: this.giorno, sostituisce: this.sostituisce, insieme: this.insieme, durata: Math.round(this.durata), completa: completa === true, dolore, tiri: F.tiri, forti: F.forti, righe }; }
}

/* ---------- progressi ---------- */
export function perPiede(d, es, p, lv) { const o = []; for (const s of d.campo.sedute) { const r = s.righe.filter(x => x.es === es && x.p === p && x.ok !== null && (lv === undefined || x.lv === lv)); if (r.length) o.push({ data: s.data, ok: r.reduce((t, x) => t + x.ok, 0), n: r.reduce((t, x) => t + x.n, 0) }); } return o; }
// Più di 7 su 10 in due sedute di fila allo stesso livello, con ogni piede allenato: si può alzare una sola cosa.
export function propostaDi(d, es) {
  const L = E[es]?.livelli, lv = d.campo.livelli[es] || 0; if (!L || lv >= L.length) return null; const v = ['d', 's'].map(p => perPiede(d, es, p, lv)).filter(x => x.length); if (!v.length) return null;
  return v.every(x => x.length >= 2 && x.slice(-2).every(q => q.n >= 3 && q.ok / q.n > .7)) ? { lv: lv + 1, testo: L[lv].testo } : null;
}
export const fintaDiOggi = d => FINTE[d.campo.sedute.filter(s => s.righe.some(r => r.es === 'uno-contro-uno')).length % FINTE.length].id;
export function premiCampo(d) {
  const S = d.campo.sedute, sett = new Set(S.map(s => Math.floor(Date.UTC(...s.data.split('-').map((x, i) => i === 1 ? x - 1 : +x)) / 6048e5))), g = S.map(s => s.righe.filter(r => r.gamba)).filter(x => x.length);
  const cop = (min, q) => Object.keys(E).some(es => { const a = perPiede(d, es, 'd'), b = perPiede(d, es, 's'); return q(a.filter(x => x.n >= min), b.filter(x => x.n >= min)); });
  return { campoMira: cop(5, (a, b) => [...a, ...b].some(x => x.ok / x.n >= .8)), campoPiedi: cop(5, (a, b) => a.some(x => x.ok / x.n >= .6) && b.some(x => x.ok / x.n >= .6)), campoGamba: g.filter(x => x.every(r => r.gamba === 'si')).length >= 2, campoCostanza: sett.size >= 4 };
}
