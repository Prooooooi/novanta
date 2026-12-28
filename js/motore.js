// Motore della seduta: una fila di passi, un orologio, nessun accesso allo schermo.
// Il recupero segue l'orario di fine, tutto il resto il tempo che passa con l'app aperta.
import { SEDUTE, RISCALDAMENTO, ESERCIZI, serieDi } from './dati.js';
import { ANIM, durataRip, durataGiro } from './animazioni.js';

export const SPIEGA = 25, VIA = 10, CAMBIO = 5;
const LIB = 6;

export function variantiDi(es) { const e = ESERCIZI[es]; return ['base', ...(e.facile ? ['facile'] : []), ...(e.difficile ? ['difficile'] : [])]; }
export function varianteProposta(es, sett) { const e = ESERCIZI[es]; if ((sett <= 2 || sett >= 8) && e.facile && !e.facile.etichetta) return 'facile'; if ((sett === 6 || sett === 7) && e.difficile) return 'difficile'; return 'base'; }
export const animDi = (es, vr) => { const e = ESERCIZI[es]; return vr === 'facile' && e.facile ? e.facile.anim : vr === 'difficile' && e.animDifficile ? e.animDifficile : e.anim; };
export const pausaDi = (riga, recupero) => recupero === '90' ? (ESERCIZI[riga.es].due ? 120 : 90) : riga.pausa;

// Costruisce la fila completa. Ogni passo ha un riferimento b = blocco (esercizio della seduta).
export function piano({ seduta, settimana, recupero = 'scheda', modo = 'video', spiegazioni = true }) {
  const S = SEDUTE[seduta], video = modo === 'video', P = [], blocchi = [];
  const apri = (riga, tipo, extra = {}) => { blocchi.push({ ...riga, tipo, ...extra }); return blocchi.length - 1; };
  const avvio = (b, spiega = true) => { if (video) { if (spiega && spiegazioni) P.push({ t: 'spiega', b }); P.push({ t: 'via', b }); } };
  const serie = (b, s, tot) => {
    const e = ESERCIZI[blocchi[b].es], lati = !!e.lati && !(blocchi[b].tipo === 'lavoro' && 0);
    if (lati) { P.push({ t: 'serie', b, s, tot, lato: 0 }, { t: 'cambio', b, s, tot }, { t: 'serie', b, s, tot, lato: 1 }); } else P.push({ t: 'serie', b, s, tot, lato: null });
  };
  for (const r of RISCALDAMENTO) { const b = apri(r, 'riscaldamento'); avvio(b); serie(b, 1, 1); }
  if (seduta !== 'M') { // "Poi una serie leggera del primo esercizio"
    const r = S.esercizi[0], b = apri({ ...r, max: r.min }, 'leggera'); avvio(b); serie(b, 1, 1); P.push({ t: 'recupero', b, s: 1, tot: 1, sec: pausaDi(r, recupero) });
  }
  const righe = S.esercizi.map(r => ({ riga: r, n: serieDi(r, settimana) }));
  const ids = righe.map(({ riga }) => { if (riga.es === 'scatti') { const p = apri({ ...riga, serie: 2 }, 'prova'); return { p, b: apri(riga, 'lavoro') }; } return { b: apri(riga, 'lavoro') }; });
  if (S.giri) {
    const giri = righe[0].n;
    for (let g = 1; g <= giri; g++) righe.forEach(({ riga }, i) => { const b = ids[i].b; if (g === 1) avvio(b); serie(b, g, giri); if (g < giri || i < righe.length - 1) P.push({ t: 'recupero', b, s: g, tot: giri, sec: pausaDi(riga, recupero) }); });
  } else righe.forEach(({ riga, n }, i) => {
    const { b, p } = ids[i];
    if (p !== undefined) { avvio(p); for (let s = 1; s <= 2; s++) { serie(p, s, 2); P.push({ t: 'recupero', b: p, s, tot: 2, sec: pausaDi(riga, recupero) }); } if (video) P.push({ t: 'via', b }); }
    else avvio(b, i > 0 || !spiegazioni); // il primo esercizio è già stato spiegato con la serie leggera
    for (let s = 1; s <= n; s++) { serie(b, s, n); if (s < n || i < righe.length - 1) P.push({ t: 'recupero', b, s, tot: n, sec: pausaDi(riga, recupero) }); }
  });
  P.push({ t: 'fine', b: blocchi.length - 1 });
  return { passi: P, blocchi };
}

export class Motore {
  /* config: seduta, settimana, data, modo, recupero, spiegazioni. evento(tipo, dati) riceve ciò che succede. */
  constructor(config, { evento = () => {}, ora = () => Date.now(), proposte = () => null } = {}) {
    this.c = config; this.evento = evento; this.ora = ora;
    Object.assign(this, piano(config));
    this.i = 0; this.t = 0; this.pausa = false; this.fatte = []; this.saltate = 0; this.lavoro = 0; this.finito = false; this.fineRec = 0; this.restoRec = null; this.aperta = false; this.attesa = false;
    this.scelte = this.blocchi.map(b => {
      const vr = b.tipo === 'lavoro' ? varianteProposta(b.es, config.settimana) : b.tipo === 'leggera' && ESERCIZI[b.es].facile ? 'facile' : 'base', e = ESERCIZI[b.es];
      const u = b.tipo === 'lavoro' ? proposte(b.es, vr) : null;
      return { vr, r: u && b.min !== b.max ? Math.min(b.max, Math.max(b.min, u.r)) : b.min, el: e.elastico ? (u?.el ?? true) : null, kg: b.tipo !== 'lavoro' ? null : u?.kg ?? (vr === 'difficile' && e.kgDifficile != null ? e.kgDifficile : e.kg ?? null) };
    });
    this.obiet = null;
  }
  get passo() { return this.passi[this.i]; }
  get blocco() { return this.blocchi[this.passo.b]; }
  get scelta() { return this.scelte[this.passo.b]; }
  get es() { return ESERCIZI[this.blocco.es]; }
  get video() { return this.c.modo === 'video'; }
  anim(b = this.passo.b) { return animDi(this.blocchi[b].es, this.scelte[b].vr); }
  lenta(b = this.passo.b) { return this.scelte[b].vr === 'difficile'; }
  secRip(b = this.passo.b) { return this.es && ESERCIZI[this.blocchi[b].es].secRip || durataRip(this.anim(b), this.lenta(b)); }
  // Le serie a tocco: sempre in "Al mio ritmo", e per salti e scatti anche nel video.
  get aTocco() { return this.passo.t === 'serie' && (!this.video || !!this.es.libero); }
  get target() { return this.obiet ?? this.scelta.r; }
  get tempo() { return this.blocco.u === 's'; }
  get secSerie() { return this.tempo ? this.target : this.target * this.secRip(); }
  get conta() { return this.tempo ? Math.min(this.target, Math.floor(this.t + 1e-6)) : Math.min(this.target, Math.floor(this.t / this.secRip() + 1e-6)); }
  get recupero() { return this.restoRec ?? Math.max(0, (this.fineRec - this.ora()) / 1000); }

  stimaPasso(p) {
    const b = this.blocchi[p.b], e = ESERCIZI[b.es];
    switch (p.t) {
      case 'spiega': return SPIEGA; case 'via': return VIA; case 'cambio': return CAMBIO; case 'recupero': return p.sec;
      case 'serie': return e.libero ? (b.u === 'm' ? LIB + 6 : b.min * e.secRip) : b.u === 's' ? this.scelte[p.b].r : this.scelte[p.b].r * this.secRip(p.b);
      default: return 0;
    }
  }
  stima(da = 0) { let s = 0; for (let k = da; k < this.passi.length; k++) s += this.stimaPasso(this.passi[k]); return s; }
  get resto() { const p = this.passo; if (p.t === 'fine') return 0; const q = p.t === 'recupero' ? this.recupero : p.t === 'serie' && !this.aTocco ? Math.max(0, this.secSerie - this.t) : Math.max(0, this.stimaPasso(p) - this.t); return q + this.stima(this.i + 1); }

  avvia() { this.entra(); }
  entra(p = this.passo) {
    this.t = 0; this.obiet = null; this.aperta = false; this.restoRec = null; this.attesa = false;
    if (p.t === 'serie' && p.lato === 1) { const u = this.tieni; if (u && u.b === p.b && u.s === p.s) this.obiet = Math.max(1, u.r); }
    if (p.t === 'recupero') this.fineRec = this.ora() + p.sec * 1000;
    if (p.t === 'fine') { this.finito = true; this.evento('fine'); return; }
    this.evento('passo', p);
  }
  vai(i) { this.i = Math.max(0, Math.min(this.passi.length - 1, i)); this.pausa = false; this.entra(); }

  // dt = secondi passati davvero dall'ultimo giro, con l'app aperta
  avanza(dt) {
    if (this.pausa || this.finito) return;
    const p = this.passo; this.lavoro += dt;
    if (p.t === 'recupero') {
      const r = Math.ceil(this.recupero), prima = this.ultimoR ?? 99; this.ultimoR = r;
      if (r <= 0) { this.evento('fineRecupero'); this.ultimoR = undefined; this.vai(this.i + 1); return; }
      if (r !== prima && (r === 10 || r <= 3) && p.sec > r) this.evento('recupero', r); return;
    }
    this.ultimoR = undefined;
    if (this.attesa || p.t === 'serie' && this.aTocco && this.video && !this.aperta) { return; }
    const prima = this.t; this.t += dt;
    const limite = p.t === 'spiega' ? SPIEGA : p.t === 'via' ? VIA : p.t === 'cambio' ? CAMBIO : null;
    if (limite !== null) {
      if (p.t !== 'spiega') { const a = Math.ceil(limite - prima), b = Math.ceil(limite - this.t); if (b !== a && b <= 3 && b > 0) this.evento('conto', b); }
      if (p.t !== 'spiega' && this.t >= limite) this.vai(this.i + 1); // la spiegazione la chiude chi la mostra, con prossimo()
      return;
    }
    if (this.aTocco) return;
    const c0 = this.tempo ? Math.floor(prima + 1e-6) : Math.floor(prima / this.secRip() + 1e-6), c1 = this.conta;
    if (c1 > c0) this.evento(this.tempo ? 'secondo' : 'rip', c1);
    if (this.t >= this.secSerie - 1e-6) this.serieFatta(this.target);
  }
  iniziaLibera() { if (this.passo.t === 'serie') { this.aperta = true; this.t = 0; this.evento('apri'); } }
  // Chiude la serie (o il lato) con le ripetizioni date
  serieFatta(r) {
    const p = this.passo, b = this.blocco; if (p.t !== 'serie') return;
    if (r === undefined) r = this.aTocco ? this.target : this.conta;
    if (p.lato === 0) { this.tieni = { b: p.b, s: p.s, r }; if (!this.video) { this.vai(this.i + 2); return; } if (r < 1) { this.vai(this.i + 3); this.evento('salva'); return; } this.vai(this.i + 1); return; }
    if (p.lato === 1 && this.tieni?.b === p.b && this.tieni.s === p.s) r = Math.min(r, this.tieni.r);
    if (b.tipo === 'lavoro') {
      this.fatte = this.fatte.filter(x => !(x.b === p.b && x.s === p.s));
      if (r > 0) this.fatte.push({ b: p.b, es: b.es, s: p.s, r, u: b.u, var: this.scelta.vr, el: this.scelta.el, kg: this.scelta.kg });
      if (r > 0 && b.min !== b.max) this.scelta.r = Math.min(b.max, Math.max(b.min, r));
    }
    this.evento('serie', r); this.vai(this.i + 1);
  }
  get ultimaSerie() { const p = this.passo; return p.t === 'recupero' ? this.fatte.find(x => x.b === p.b && x.s === p.s) : null; }
  correggi(d) { const x = this.ultimaSerie; if (x) { x.r = Math.max(1, x.r + d); const b = this.blocchi[x.b]; if (b.min !== b.max) this.scelte[x.b].r = Math.min(b.max, Math.max(b.min, x.r)); } else if (this.passo.t === 'serie') this.obiet = Math.max(1, this.target + d); }
  get puoUnaInPiu() { const b = this.blocco; return this.passo.t === 'serie' && this.passo.lato !== 1 && !this.aTocco && this.target < b.max; }
  unaInPiu() { if (this.puoUnaInPiu) this.obiet = Math.min(this.blocco.max, this.target + (this.tempo ? 5 : 1)); }
  variante(v) { const s = this.scelta, e = this.es; s.vr = v; if (e.kgDifficile != null) s.kg = v === 'difficile' ? e.kgDifficile : e.kg; if (this.passo.t === 'serie') this.t = 0; }
  prossimo() { // avanti di un passo; una serie saltata non viene registrata
    const p = this.passo; if (p.t === 'fine') return;
    if (p.t === 'recupero' && this.recupero > 1) this.saltate++;
    if (p.t === 'serie' && p.lato === 0) { this.vai(this.i + 3); return; }
    this.vai(this.i + 1);
  }
  indietro() { let k = this.i - 1; if (this.t > 3 && this.passo.t !== 'recupero') k = this.i; else while (k > 0 && ['recupero', 'cambio'].includes(this.passi[k].t)) k--; if (this.passi[k]?.lato === 1 && !this.video) k -= 2; this.vai(k); }
  saltaEsercizio() { const b = this.passo.b, S = SEDUTE[this.c.seduta]; let k = this.i + 1;
    if (S.giri && this.blocco.tipo === 'lavoro') { while (k < this.passi.length - 1 && this.passi[k].b === b) k++; }
    else while (k < this.passi.length - 1 && this.passi[k].b === b) k++;
    this.vai(k); }
  // Torna alla serie appena registrata e la cancella
  annulla() { const x = this.fatte.pop(); if (!x) return false; const k = this.passi.findIndex(p => p.t === 'serie' && p.b === x.b && p.s === x.s); this.vai(k); this.evento('salva'); return true; }
  piuRecupero(s) { if (this.passo.t !== 'recupero') return; if (s < 0) this.saltate += .5; if (this.restoRec !== null) this.restoRec = Math.max(0, this.restoRec + s); else this.fineRec = Math.max(this.ora(), this.fineRec + s * 1000); this.ultimoR = undefined; }
  ferma() { if (this.pausa) return; if (this.passo.t === 'recupero') this.restoRec = Math.max(0, (this.fineRec - this.ora()) / 1000); this.pausa = true; }
  riprendi() { if (this.restoRec !== null) { this.fineRec = this.ora() + this.restoRec * 1000; this.restoRec = null; } this.pausa = false; }
  // App nascosta: il recupero continua, il resto si ferma
  nascosta() { if (this.passo.t !== 'recupero') this.ferma(); }
  // Al ritorno: se il recupero è finito nel frattempo, ci si ferma prima della serie
  tornata() { if (this.passo.t === 'recupero' && !this.pausa && this.recupero <= 0) { this.vai(this.i + 1); if (this.passo.t !== 'fine') this.ferma(); return true; } return false; }

  salvabile() { return { ...this.c, i: this.i, t: this.t, scelte: this.scelte, fatte: this.fatte, saltate: this.saltate, lavoro: this.lavoro, tieni: this.tieni || null, obiet: this.obiet, fineRec: this.fineRec, restoRec: this.restoRec }; }
  static ripristina(s, opz) {
    const m = new Motore({ seduta: s.seduta, settimana: s.settimana, data: s.data, modo: s.modo, recupero: s.recupero, spiegazioni: s.spiegazioni }, opz);
    if (s.i >= m.passi.length || !Array.isArray(s.scelte) || s.scelte.length !== m.blocchi.length) return null;
    m.i = s.i; m.t = +s.t || 0; m.scelte = s.scelte; m.fatte = s.fatte; m.saltate = +s.saltate || 0; m.lavoro = +s.lavoro || 0; m.tieni = s.tieni; m.obiet = s.obiet ?? null; m.fineRec = +s.fineRec || 0; m.restoRec = s.restoRec ?? null;
    if (m.passo.t === 'recupero' && m.restoRec === null) { if (m.recupero <= 0) { m.vai(m.i + 1); m.ferma(); } } else m.pausa = true;
    return m;
  }
  risultato() { return { data: this.c.data, seduta: this.c.seduta, settimana: this.c.settimana, modo: this.c.modo, durata: Math.round(this.lavoro), saltate: Math.floor(this.saltate), serie: [...this.fatte].sort((a, b) => a.b - b.b || a.s - b.s).map(({ b, ...x }) => x) }; }
}
