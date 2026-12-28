// Dati salvati solo su questo telefono, con versione, migrazione e backup.
import { dataValida, oraValida } from './tempo.js';
import { ESERCIZI_CAMPO, TEMI } from './campo-dati.js';
import { CampoMotore } from './campo-motore.js';
export const VERSIONE = 3, CHIAVE = 'novanta';
export const vuoto = () => ({
  v: VERSIONE, pronto: false, inizio: null, cicli: [],
  orari: { lun: '', mer: '', ven: '', ritrovo: '', sveglia: '', letto: '' }, note: '',
  opz: { suoni: true, voce: true, recupero: 'scheda', spiegazioni: true, modo: 'video' },
  sedute: [], riposi: {}, pasti: {}, test: [], viste: [], premi: {}, corso: null, campo: campoVuoto()
});
export const campoVuoto = () => ({ opz: { piede: 'entrambi', minuti: 60, porta: true, muro: true, cin: 20, recinzione: false, debole: null, temi: [] }, sedute: [], livelli: {}, giorni: {}, botta: null, corso: null });
// Da ogni versione alla successiva. La versione 1 teneva suoni e voce fuori da "opz".
const MIGRA = { 1: d => { const { suoni, voce, ...altro } = d; return { ...altro, v: 2, opz: { ...(d.opz || {}), ...(typeof suoni === 'boolean' && { suoni }), ...(typeof voce === 'boolean' && { voce }) } }; }, 2: d => ({ ...d, v: 3, campo: undefined }) }; // la 3 aggiunge il campo

const testo = (x, n = 80) => typeof x === 'string' ? x.slice(0, n) : '', num = (x, a, b, f = 0) => Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : f;
const ogg = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, lista = x => Array.isArray(x) ? x : [], ID = /^[\w-]{1,40}$/;
export const LIMITE_NOTE = 4000;

// Ricostruisce i dati campo per campo: quello che non è valido viene scartato.
export function pulisci(d) {
  const b = vuoto(); d = ogg(d);
  for (let g = 0; g < 20 && d.v < VERSIONE; g++) d = MIGRA[d.v] ? MIGRA[d.v](d) : { ...d, v: VERSIONE };
  b.pronto = d.pronto === true && dataValida(d.inizio || ''); b.inizio = b.pronto ? d.inizio : null;
  b.cicli = lista(d.cicli).filter(c => dataValida(ogg(c).inizio || '') && dataValida(c.fine || '')).map(c => ({ inizio: c.inizio, fine: c.fine }));
  for (const k in b.orari) { const o = ogg(d.orari)[k]; b.orari[k] = typeof o === 'string' && oraValida(o) ? o : ''; }
  b.note = testo(d.note, LIMITE_NOTE);
  const o = ogg(d.opz); for (const k of ['suoni', 'voce', 'spiegazioni']) if (typeof o[k] === 'boolean') b.opz[k] = o[k];
  if (['scheda', '90'].includes(o.recupero)) b.opz.recupero = o.recupero; if (['video', 'ritmo'].includes(o.modo)) b.opz.modo = o.modo;
  b.sedute = lista(d.sedute).filter(s => dataValida(ogg(s).data || '') && ['A', 'B', 'C', 'M'].includes(s.seduta)).map(s => ({
    id: ID.test(s.id) ? s.id : 'i' + Math.random().toString(36).slice(2, 10), data: s.data, seduta: s.seduta, settimana: num(s.settimana, 1, 8, 1), modo: s.modo === 'ritmo' ? 'ritmo' : 'video',
    completa: s.completa === true, durata: num(s.durata, 0, 86400), saltate: num(s.saltate, 0, 999),
    serie: lista(s.serie).filter(x => ID.test(ogg(x).es)).map(x => ({ es: x.es, s: num(x.s, 1, 9, 1), r: num(x.r, 0, 999), u: ['rip', 's', 'm'].includes(x.u) ? x.u : 'rip', var: ['base', 'facile', 'difficile'].includes(x.var) ? x.var : 'base', el: typeof x.el === 'boolean' ? x.el : null, kg: Number.isFinite(x.kg) ? num(x.kg, 0, 50) : null }))
  }));
  for (const [k, x] of Object.entries(ogg(d.riposi))) if (dataValida(k) && ['stanchezza', 'dolore', 'febbre', 'malattia'].includes(x)) b.riposi[k] = x;
  for (const [k, x] of Object.entries(ogg(d.pasti))) if (dataValida(k)) { const g = {}; for (const [m, y] of Object.entries(ogg(x))) if (ID.test(m)) g[m] = { ok: ogg(y).ok === true, sc: num(ogg(y).sc, 0, 9) | 0 }; b.pasti[k] = g; }
  b.test = lista(d.test).filter(t => dataValida(ogg(t).data || '')).map(t => { const val = {}; for (const k of ['trazioni', 'dip', 'piegamenti', 'plank', 'salto']) if (Number.isFinite(ogg(t.val)[k])) val[k] = num(t.val[k], 0, k === 'plank' ? 90 : 400); return { id: ID.test(t.id) ? t.id : 't' + Math.random().toString(36).slice(2, 10), data: t.data, tipo: t.tipo === 'finale' ? 'finale' : 'iniziale', val, el: { trazioni: ogg(t.el).trazioni === true, dip: ogg(t.el).dip === true } }; });
  b.viste = [...new Set(lista(d.viste).filter(x => ID.test(x)))];
  for (const [k, x] of Object.entries(ogg(d.premi))) if (ID.test(k) && dataValida(x)) b.premi[k] = x;
  const c = ogg(d.corso); if (['A', 'B', 'C', 'M'].includes(c.seduta) && dataValida(c.data || '') && Number.isInteger(c.i) && c.i >= 0 && Array.isArray(c.fatte)) b.corso = c;
  b.campo = pulisciCampo(d.campo); return b;
}
const uno = (x, l, f = null) => l.includes(x) ? x : f;
function pulisciCampo(c) {
  const b = campoVuoto(); c = ogg(c); const o = ogg(c.opz);
  b.opz.piede = uno(o.piede, ['entrambi', 'destro', 'sinistro'], 'entrambi'); b.opz.minuti = uno(o.minuti, [30, 45, 60, 90], 60); b.opz.debole = uno(o.debole, ['destro', 'sinistro']); b.opz.cin = Math.round(num(o.cin, 0, 20, 20));
  for (const k of ['porta', 'muro', 'recinzione']) if (typeof o[k] === 'boolean') b.opz[k] = o[k]; b.opz.temi = [...new Set(lista(o.temi).filter(x => TEMI.some(t => t[0] === x)))];
  b.sedute = lista(c.sedute).filter(s => dataValida(ogg(s).data || '')).map(s => ({ id: ID.test(s.id) ? s.id : 'c' + Math.random().toString(36).slice(2, 10), data: s.data, nome: testo(s.nome, 40) || 'Campo', chiave: ID.test(s.chiave) ? s.chiave : 'libera', giorno: uno(s.giorno, ['normale', 'saltato', 'vacanza', 'vigilia', 'stanche'], 'normale'), sostituisce: uno(s.sostituisce, ['A', 'B', 'C']), insieme: s.insieme === true, durata: num(s.durata, 0, 86400), completa: s.completa === true, dolore: s.dolore === true, tiri: num(s.tiri, 0, 40), forti: num(s.forti, 0, 40),
    righe: lista(s.righe).filter(r => Object.hasOwn(ESERCIZI_CAMPO, ogg(r).es)).map(r => { const n = num(r.n, 0, 999); return { es: r.es, p: uno(r.p, ['d', 's', 'a']), et: r.et ? testo(r.et, 20) : null, n, u: r.u === 's' ? 's' : 'rip', ok: Number.isFinite(r.ok) ? num(r.ok, 0, n) : null, t: Number.isFinite(r.t) ? num(r.t, 0, 600) : null, tocchi: Number.isFinite(r.tocchi) ? num(r.tocchi, 0, 99) : null, gamba: uno(r.gamba, ['si', 'avolte', 'no']), lv: num(r.lv, 0, 5) | 0 }; }) }));
  for (const [k, x] of Object.entries(ogg(c.livelli))) if (Object.hasOwn(ESERCIZI_CAMPO, k)) b.livelli[k] = Math.min(ESERCIZI_CAMPO[k].livelli?.length || 0, num(x, 0, 5) | 0);
  for (const [k, x] of Object.entries(ogg(c.giorni))) if (dataValida(k) && ['saltato', 'vacanza'].includes(x)) b.giorni[k] = x;
  b.botta = typeof c.botta === 'string' && dataValida(c.botta) ? c.botta : null; if (dataValida(ogg(c.corso).data || '') && CampoMotore.valido(c.corso)) b.corso = c.corso; return b;
}

export let dati = vuoto();
export let problema = '';
export function carica() {
  try { const t = localStorage.getItem(CHIAVE); if (t) dati = pulisci(JSON.parse(t)); }
  catch { try { const t = localStorage.getItem(CHIAVE); if (t) localStorage.setItem(CHIAVE + '-rotto', t); } catch { /* memoria non disponibile */ } dati = vuoto(); problema = 'I dati salvati non si aprono. Se hai un backup, importalo dalle impostazioni.'; }
  return dati;
}
export function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(dati)); problema = ''; return true; } catch { problema = 'Il telefono non riesce a salvare i dati. Libera spazio ed esporta un backup.'; return false; } }
export function sostituisci(nuovi) { dati = nuovi; return salva(); }
export function cancella() { dati = vuoto(); try { localStorage.removeItem(CHIAVE); localStorage.removeItem(CHIAVE + '-rotto'); } catch { /* niente da cancellare */ } }

export const esporta = () => JSON.stringify({ app: 'novanta', esportato: new Date().toISOString(), dati: { ...dati, corso: null, campo: { ...dati.campo, corso: null } } }, null, 1);
export function leggiBackup(t) {
  let d; try { d = JSON.parse(t); } catch { throw new Error('Il file non è un backup leggibile.'); }
  if (!d || d.app !== 'novanta' || typeof d.dati !== 'object' || !d.dati) throw new Error('Questo file non è un backup di Novanta.');
  if (!Number.isInteger(d.dati.v) || d.dati.v < 1) throw new Error('Nel backup manca il numero di versione.');
  if (d.dati.v > VERSIONE) throw new Error('Il backup viene da una versione più nuova dell’app. Aggiorna l’app e riprova.');
  if (!d.dati.pronto || !dataValida(d.dati.inizio || '')) throw new Error('Nel backup manca la data di inizio del programma.');
  return pulisci(d.dati);
}
