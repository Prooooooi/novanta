// Schermate dell'app.
import { GIORNI, GIORNI_CORTI, SETTIMANE, PROGRAMMA, FASI, ESERCIZI, RISCALDAMENTO, SEDUTE, PAUSA_TESTO, REGOLE, SICUREZZA, CONSIGLI, TEST, PREMI, serieDi, obiettivo, pastiDi } from './dati.js';
import * as A from './archivio.js';
import { chiave, piuGiorni, giornoSett, prossimoMartedi, dataValida, minuti, lunga, corta, durata, giorniTra } from './tempo.js';
import { giornoDi, esito, fatta, serieGiorni, record, nuoviPremi, ultima } from './programma.js';
import { Motore } from './motore.js';
import { dipingi, picco } from './palco.js';
import { opz, sblocca } from './voce.js';
import { apriSpiegazione } from './spiegazione.js';
import { apriAllenamento } from './allenamento.js';
import { creaCampo } from './campo.js';
import { h, $, ico, foglio, conferma, avviso, passoN, attivaContatori } from './util.js';

const app = $('#app'); let d = A.carica(), scheda = 'oggi', scelta = null, oggi = chiave(), inGara = false;
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent), daHome = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; let continua = false;
const salva = () => { if (!A.salva()) avviso(A.problema); };
const applicaOpz = () => { opz.voce = d.opz.voce; opz.suoni = d.opz.suoni; };
const premia = () => { const n = nuoviPremi(d, oggi); salva(); return n; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const uTesto = (r, u) => u === 's' ? `${r} s` : u === 'cm' ? `${r} cm` : u === 'm' ? `${r} m` : `${r}`;

const premiHtml = n => n.length ? `<ul class="premi">${n.map(k => PREMI.find(p => p.id === k)).map(p => `<li class="si">${ico('premio')}<div><b>${p.nome}</b><small>${p.testo}</small></div></li>`).join('')}</ul>` : '';
const campo = creaCampo({ d: () => d, oggi: () => oggi, adesso: () => chiave(), salva, disegna: () => disegna(), uid, note: () => apriNote(), premiHtml, vista: es => vistaSpiegazione(es), voce: () => applicaOpz(), voceCambiata: () => { d.opz.voce = opz.voce; salva(); },
  testata: (t, s) => `<header class="testata"><div><h1>${t}</h1><p>${s}</p></div>${ingr()}</header>`, inizio: () => { inGara = true; aggiornaBanner(); }, fine: () => { inGara = false; giornata(); const n = premia(); disegna(); aggiornaBanner(); return n; } });

/* ---------- la settimana come linea di campo ---------- */
function linea(k) {
  const g = giornoSett(k), lun = piuGiorni(k, -g), X = i => 24 + i * 50.5, y = 40; let s = '';
  for (let i = 0; i < 7; i++) {
    const q = piuGiorni(lun, i), p = giornoDi(d, q), e = q <= k && p.stato === 'attivo' ? esito(d, q, k) : '', x = X(i), si = i < g && e === 'ok' || i === g && (!!fatta(d, q) || esito(d, q, k) === 'ok');
    s += `<text x="${x}" y="78" class="${i === g ? 'ora' : ''}">${GIORNI_CORTI[i]}</text><text x="${x}" y="94" class="sotto">${p.calcio ? (p.calcio === 'Partita' ? 'Partita' : 'Calcio') : `Seduta ${PROGRAMMA[i].seduta}`}</text>`;
    if (i !== g) s += e === 'riposo' ? `<circle cx="${x}" cy="${y}" r="8" class="nodo riposo"/><path d="M${x - 3.5} ${y}h7" class="segno"/>` : e === 'perso' ? `<circle cx="${x}" cy="${y}" r="8" class="nodo"/>` : `<circle cx="${x}" cy="${y}" r="8" class="nodo ${si ? 'si' : ''}"/>${si ? `<path d="M${x - 3.6} ${y + .3}l2.600 2.600 4.600-5" class="segno scuro"/>` : ''}`;
  }
  const x = X(g);
  s += `<g class="palla"><circle cx="${x}" cy="${y}" r="17"/><path class="pent" d="M${x} ${y - 6.500}l6.200 4.500-2.400 7.300h-7.600l-2.400-7.300z"/><path class="cuci" d="M${x} ${y - 6.500}V${y - 16}M${x + 6.200} ${y - 2}l9-3M${x + 3.800} ${y + 5.300}l5.600 7.700M${x - 3.800} ${y + 5.300}l-5.600 7.700M${x - 6.200} ${y - 2}l-9-3"/></g>`;
  return `<svg class="linea" viewBox="0 0 351 100" role="img" aria-label="Oggi è ${GIORNI[g].toLowerCase()}. ${[0, 1, 2, 3, 4, 5, 6].map(i => `${GIORNI[i]}: ${PROGRAMMA[i].calcio || SEDUTE[PROGRAMMA[i].seduta].nome}`).join('. ')}."><path class="campo" d="M1 ${y}H350M1 14V66M350 14V66M1 22h14v36H1M350 22h-14v36h14"/><circle class="campo" cx="${X(3)}" cy="${y}" r="24"/>${s}</svg>`;
}

/* ---------- Oggi ---------- */
const oreCalcio = { 0: 'lun', 2: 'mer', 4: 'ven', 6: 'ritrovo' };
function prossimoCalcio() {
  const ora = new Date(), adesso = ora.getHours() * 60 + ora.getMinutes();
  for (let i = 0; i < 8; i++) { const k = piuGiorni(oggi, i), g = giornoSett(k), c = PROGRAMMA[g].calcio; if (!c) continue; const o = d.orari[oreCalcio[g]]; if (i === 0 && adesso > (o ? minuti(o) : 21 * 60)) continue; return { nome: c, quando: i === 0 ? 'Oggi' : i === 1 ? 'Domani' : GIORNI[g], ora: o, ritrovo: g === 6 }; }
}
function prossimoPasto() {
  const o = new Date().getHours(), stato = d.pasti[oggi] || {};
  for (const p of pastiDi(giornoSett(oggi))) if (o < p.fino && !stato[p.id]?.ok) return { p, sc: p.scelte[stato[p.id]?.sc || 0] || p.scelte[0], domani: false };
  const p = pastiDi(giornoSett(piuGiorni(oggi, 1)))[0]; return { p, sc: p.scelte[0], domani: true };
}
function config(seduta, sett) { return { seduta, settimana: sett, data: oggi, modo: d.opz.modo, recupero: d.opz.recupero, spiegazioni: d.opz.spiegazioni }; }
const proposte = (es, vr) => ultima(d, es, vr);
const minutiStima = c => durata(new Motore(c, { proposte }).stima());

function vOggi() {
  const G = giornoDi(d, oggi), rip = d.riposi[oggi], f = fatta(d, oggi), corso = d.corso, sg = serieGiorni(d, oggi); let c = '';
  if (corso && corso.data !== oggi) c = `<section class="blocco"><p class="occhiello">Seduta di ${h(lunga(corso.data))}</p><h2 class="maxi">Lasciata a metà</h2><p class="testo">Hai registrato ${corso.fatte.length} serie. Vuoi tenerle nello storico?</p><div class="pila"><button class="bott primo" data-a="vecchia-si">Salva quello che ho fatto</button><button class="bott" data-a="vecchia-no">Elimina</button></div></section>`;
  else if (rip) c = `<section class="blocco"><p class="occhiello">Oggi riposo</p><h2 class="maxi">${rip === 'febbre' || rip === 'malattia' ? 'Pensa a guarire' : 'Recupera bene'}</h2>${rip === 'febbre' || rip === 'malattia' ? `<p class="allerta">${ico('avviso')}<span>Non allenarti e avvisa il medico.</span></p>` : rip === 'dolore' ? `<p class="allerta">${ico('avviso')}<span>Se il dolore resta, parlane con un adulto e con il medico.</span></p>` : ''}<p class="testo">Il riposo fa parte del programma: la tua serie di giorni continua.</p><button class="bott" data-a="annulla-riposo">Annulla il riposo</button></section>`;
  else if (campo.perOggi()) c = campo.perOggi();
  else if (G.stato === 'prima') c = `<section class="blocco"><p class="occhiello">Si comincia</p><h2 class="maxi">${h(lunga(d.inizio))}</h2><p class="testo">${giorniTra(oggi, d.inizio) === 1 ? 'Manca un giorno.' : `Mancano ${giorniTra(oggi, d.inizio)} giorni.`} Intanto guarda le spiegazioni degli esercizi e controlla la macchina.</p><button class="bott primo" data-a="vai-scheda">Guarda la scheda</button></section>`;
  else if (G.stato === 'finito') c = riepilogo(G);
  else if (corso) { const S = SEDUTE[corso.seduta]; c = `<section class="blocco"><p class="occhiello">In corso, serie registrate: ${corso.fatte.length}</p><h2 class="maxi">${S.nome}</h2><p class="testo">${S.titolo}. Riparti da dove eri rimasto.</p><button class="bott primo" data-a="riprendi">Riprendi allenamento</button></section>`; }
  else if (f) c = `<section class="blocco"><p class="occhiello fatto">${ico('spunta')}Seduta salvata</p><h2 class="maxi">${SEDUTE[f.seduta].nome}</h2><p class="testo">${f.serie.length} serie in ${durata(f.durata)}. ${G.calcio ? 'Ora tieni energia per il calcio.' : 'Ora mangia e recupera.'}</p><button class="bott" data-a="apri-seduta" data-id="${f.id}">Rivedi le serie</button></section>`;
  else if (G.seduta) {
    const S = SEDUTE[G.seduta], ser = [...new Set(S.esercizi.map(r => serieDi(r, G.settimana)))].sort();
    c = `<section class="blocco"><p class="occhiello">${S.titolo}</p><h2 class="maxi">${S.nome}</h2><dl class="numeri"><div><dt>Esercizi</dt><dd>${S.esercizi.length}</dd></div><div><dt>${S.giri ? 'Giri' : 'Serie'}</dt><dd>${ser.length > 1 ? `${ser[0]}-${ser[ser.length - 1]}` : ser[0]}</dd></div><div><dt>Durata, circa</dt><dd>${minutiStima(config(G.seduta, G.settimana)).replace(' min', '<small> min</small>')}</dd></div></dl>${S.nota ? `<p class="testo">${S.nota}</p>` : ''}<button class="bott primo grande" data-a="inizia">Inizia allenamento</button></section>`;
  } else c = `<section class="blocco"><p class="occhiello">${G.calcio}</p><h2 class="maxi">${G.calcio === 'Partita' ? 'Oggi partita' : 'Oggi calcio'}, nessuna scheda</h2><p class="testo">${G.calcio === 'Partita' ? 'Dai tutto in campo. Nel pomeriggio, se vuoi, una camminata.' : 'Hai già giocato domenica: oggi basta l’allenamento con la squadra.'}</p></section>`;

  let test = ''; const ultimoFine = d.test.some(t => t.tipo === 'finale' && t.data >= (d.inizio || '')), primo = d.test.some(t => t.tipo === 'iniziale' && t.data >= piuGiorni(d.inizio, -7));
  if (G.stato === 'attivo' && !rip && G.settimana === 1 && !primo) test = ['Test iniziale', 'Fallo nella prima seduta, da riposato.', 'iniziale'];
  if ((G.n >= 53) && !rip && !ultimoFine) test = ['Test finale', 'Fallo da riposato e confrontalo con quello iniziale.', 'finale'];
  const pp = prossimoPasto(), pc = prossimoCalcio(), fase = G.settimana && FASI.find(x => G.settimana >= x.da && G.settimana <= x.a);
  let sonno = ''; if (d.orari.letto) { const ore = d.orari.sveglia ? ((minuti(d.orari.sveglia) - minuti(d.orari.letto) + 1440) % 1440) / 60 : null; sonno = `<div class="riga">${ico('luna')}<div><span>Stasera a letto</span><b>${d.orari.letto}</b>${ore !== null ? `<small>${ore >= 8 ? `${String(Math.round(ore * 10) / 10).replace('.', ',')} ore di sonno` : 'Meno di 8 ore: anticipa di 15 minuti ogni 3 o 4 giorni'}</small>` : ''}</div></div>`; }
  return `<header class="testata"><div><h1>${GIORNI[G.g]}</h1><p>${G.settimana ? `Settimana ${G.settimana} di ${SETTIMANE}` : G.stato === 'prima' ? 'Il programma non è ancora iniziato' : 'Programma completato'}</p></div>${ingr()}</header>${linea(oggi)}${A.problema ? `<p class="allerta">${ico('avviso')}<span>${h(A.problema)}</span></p>` : ''}${c}
  ${test ? `<button class="riga tocca" data-a="test" data-tipo="${test[2]}">${ico('progressi')}<div><span>${test[1]}</span><b>${test[0]}</b></div>${ico('avanti', 'fr')}</button>` : ''}
  <div class="righe"><button class="riga tocca" data-a="vai-pasti">${ico('pasti')}<div><span>Prossimo pasto${pp.domani ? ', domani' : ''}</span><b>${h(pp.p.nome)}</b><small>${h(pp.sc)}</small></div>${ico('avanti', 'fr')}</button>
  <div class="riga">${ico('pallone')}<div><span>Prossimo impegno di calcio</span><b>${pc.nome}, ${pc.quando.toLowerCase()}</b><small>${pc.ora ? `${pc.ritrovo ? 'Ritrovo alle' : 'Alle'} ${pc.ora}` : 'Aggiungi l’orario nelle impostazioni'}</small></div></div>${sonno}
  ${G.stato === 'prima' ? '' : `<button class="riga tocca" data-a="vai-progressi">${ico('premio')}<div><span>Giorni di fila</span><b>${sg.ora} ${sg.ora === 1 ? 'giorno' : 'giorni'}</b><small>Riposo e calcio contano</small></div>${ico('avanti', 'fr')}</button>`}</div>
  ${fase ? `<p class="nota">${fase.titolo}: ${fase.testo}</p>` : ''}${G.stato === 'attivo' && !rip && !f ? '<button class="link" data-a="riposo">Oggi riposo</button>' : ''}`;
}
const ingr = () => `<button class="tondo" data-a="impostazioni" aria-label="Impostazioni">${ico('ingranaggio')}</button>`;
function riepilogo(G) {
  const S = d.sedute.filter(s => s.data >= d.inizio && s.data <= piuGiorni(d.inizio, 55)), t0 = d.test.filter(t => t.tipo === 'iniziale' && t.data >= piuGiorni(d.inizio, -7)).at(-1), t1 = d.test.filter(t => t.tipo === 'finale' && t.data >= d.inizio).at(-1);
  const righe = t0 && t1 ? TEST.filter(t => t0.val[t.id] !== undefined && t1.val[t.id] !== undefined).map(t => `<tr><th>${t.nome}${t.elastico && t0.el[t.id] !== t1.el[t.id] ? ` <small>(prima ${t0.el[t.id] ? 'con' : 'senza'}, ora ${t1.el[t.id] ? 'con' : 'senza'} elastico)</small>` : ''}</th><td>${uTesto(t0.val[t.id], t.u)}</td><td>${uTesto(t1.val[t.id], t.u)}</td></tr>`).join('') : '';
  return `<section class="blocco"><p class="occhiello">Riepilogo</p><h2 class="maxi">8 settimane finite</h2><dl class="numeri"><div><dt>Sedute</dt><dd>${S.length}</dd></div><div><dt>Serie</dt><dd>${S.reduce((n, s) => n + s.serie.length, 0)}</dd></div><div><dt>Giorni seguiti</dt><dd>${serieGiorni({ ...d, cicli: [] }, piuGiorni(d.inizio, 55)).totale}</dd></div></dl>${righe ? `<table class="tab"><thead><tr><th>Test</th><td>Inizio</td><td>Fine</td></tr></thead><tbody>${righe}</tbody></table>` : '<p class="testo">Fai il test finale per confrontarlo con quello iniziale.</p>'}<p class="testo">Puoi ricominciare dalla settimana 1 con le stesse serie, oppure fermarti qui. Storico e record restano.</p><button class="bott primo" data-a="ricomincia">Ricomincia il programma</button></section>`;
}

/* ---------- Scheda ---------- */
const mini = (es, vr) => `<canvas class="mini" data-mini="${ESERCIZI[es].anim}" aria-hidden="true"></canvas>`;
function vScheda() {
  const G = giornoDi(d, oggi), sett = G.settimana || 1, s = scelta || G.seduta || 'A', S = SEDUTE[s], gg = PROGRAMMA.map((p, i) => p.seduta === s ? GIORNI[i].toLowerCase() : '').filter(Boolean).join(' e ');
  const rig = (r, n) => `<button class="es" data-a="es" data-es="${r.es}">${mini(r.es)}<div><b>${h(ESERCIZI[r.es].nome)}</b><span>${n ? `${n} x ` : ''}${obiettivo(r)}</span>${n ? `<small>Pausa ${PAUSA_TESTO[r.es] || (r.pausa === 120 ? '2 min' : r.pausa + ' s')}${ESERCIZI[r.es].nota ? `. ${ESERCIZI[r.es].nota}` : ''}</small>` : ''}</div>${ico('avanti', 'fr')}</button>`;
  return `<header class="testata"><div><h1>Scheda</h1><p>${G.settimana ? `Serie della settimana ${sett} di ${SETTIMANE}` : 'Serie della settimana 1'}</p></div>${ingr()}</header>
  <div class="gruppo" role="group" aria-label="Seduta">${['A', 'B', 'C', 'M'].map(x => `<button data-a="seduta" data-s="${x}" aria-pressed="${x === s}">${x === 'M' ? 'Mini' : x}</button>`).join('')}</div>
  <h2 class="maxi">${S.titolo}</h2><p class="testo">${gg[0].toUpperCase() + gg.slice(1)}. ${S.giri ? `${serieDi(S.esercizi[0], sett)} giri, 30 secondi di pausa tra gli esercizi. ` : ''}${S.nota || ''}</p>
  <div class="lista">${S.esercizi.map(r => rig(r, serieDi(r, sett))).join('')}</div>
  <details><summary>Riscaldamento, 8-10 minuti, sempre</summary><div class="lista">${RISCALDAMENTO.map(r => rig(r, 0)).join('')}</div>${s === 'M' ? '' : `<p class="testo">Poi una serie leggera del primo esercizio: ${ESERCIZI[S.esercizi[0].es].nome.toLowerCase()}.</p>`}</details>
  <details><summary>Le 8 settimane</summary><table class="tab"><tbody>${FASI.map(f => `<tr class="${sett >= f.da && sett <= f.a && G.settimana ? 'ora' : ''}"><th>${f.da === f.a ? f.da : `${f.da}-${f.a}`}</th><td class="sx"><b>${f.titolo}</b><br>${f.testo}</td></tr>`).join('')}</tbody></table></details>
  <details><summary>Quanto spingere</summary><ul>${REGOLE.map(x => `<li>${x}</li>`).join('')}</ul></details><details><summary>Sicurezza</summary><ul>${SICUREZZA.map(x => `<li>${x}</li>`).join('')}</ul></details>
  <details><summary>Consigli</summary><dl class="consigli">${CONSIGLI.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>`;
}

/* ---------- Pasti ---------- */
function vPasti() {
  const g = giornoSett(oggi), st = d.pasti[oggi] || {};
  return `<header class="testata"><div><h1>Pasti</h1><p>${h(lunga(oggi))}</p></div>${ingr()}</header>
  <button class="riga tocca salute" data-a="note">${ico('avviso')}<div><b>Controlla le tue note di salute</b><small>${d.note ? 'Restano solo su questo telefono' : 'Sono vuote: toccale per scriverle'}</small></div>${ico('avanti', 'fr')}</button>
  <div class="pasti">${pastiDi(g).map(p => { const x = st[p.id] || {}, sc = p.scelte[x.sc || 0] || p.scelte[0]; return `<article class="${x.ok ? 'ok' : ''}"><button class="casella" data-a="pasto" data-id="${p.id}" role="checkbox" aria-checked="${!!x.ok}" aria-label="${h(p.nome)}">${ico('spunta')}</button><div><h2>${h(p.nome)}</h2><p>${h(sc)}${p.due ? '. <b>Due panini</b>' : ''}</p>${p.nota ? `<small>${h(p.nota)}</small>` : ''}${p.dettagli ? `<small>${h(p.dettagli)}</small>` : ''}${p.scelte.length > 1 ? `<button class="link sin" data-a="cambia" data-id="${p.id}">Cambia</button>` : ''}</div></article>`; }).join('')}</div>
  <p class="forte centro">Se hai ancora fame, mangia di più.</p><p class="nota centro">Soprattutto pasta, riso, pane e frutta. Le spunte sono facoltative.</p>`;
}

/* ---------- Progressi ---------- */
function grafico(titolo, u, punti) {
  const W = 326, H = punti.length === 1 ? 84 : 118, sx = 14, dx = 34, su = 26, giu = 24, max = Math.max(...punti.map(p => p.v)) * 1.1 || 1, X = i => punti.length === 1 ? W / 2 : sx + i * (W - sx - dx) / (punti.length - 1), Y = v => su + (H - su - giu) * (1 - v / max);
  const nomi = punti.length <= 5 ? punti.map((_, i) => i) : [0, punti.length - 1];
  return `<figure><figcaption><b>${h(titolo)}</b><span>${u}</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${h(titolo)}: ${punti.map(p => `${corta(p.k)} ${p.v} ${u}`).join(', ')}"><path class="base" d="M0 ${H - giu}H${W}"/>${punti.length > 1 ? `<path class="serie" d="${punti.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('')}"/>` : ''}${punti.map((p, i) => `<g tabindex="0" class="pt"><title>${corta(p.k)}: ${p.v} ${u}</title><circle class="tocco" cx="${X(i)}" cy="${Y(p.v)}" r="20"/><circle class="punto" cx="${X(i)}" cy="${Y(p.v)}" r="5"/><text class="val ${nomi.includes(i) ? 'fisso' : ''}" x="${X(i)}" y="${Y(p.v) - 11}">${p.v}</text>${nomi.includes(i) ? `<text class="dt" x="${Math.min(W - 26, Math.max(26, X(i)))}" y="${H - 6}">${corta(p.k).replace(/ \d{4}$/, '')}</text>` : ''}</g>`).join('')}</svg></figure>`;
}
function vProgressi() {
  const sg = serieGiorni(d, oggi), T = [...d.test].sort((a, b) => a.data < b.data ? -1 : 1), R = record(d), G = []; const un = { rip: 'ripetizioni', s: 'secondi', cm: 'cm' };
  for (const t of TEST) for (const el of t.elastico ? [true, false] : [null]) { const p = T.filter(x => x.val[t.id] !== undefined && (el === null || x.el[t.id] === el)).map(x => ({ k: x.data, v: x.val[t.id] })); if (p.length) G.push(grafico(t.nome + (el === null ? '' : el ? ', con elastico' : ', senza elastico'), un[t.u], p)); }
  const st = [...d.sedute].sort((a, b) => a.data < b.data ? 1 : -1);
  return `<header class="testata"><div><h1>Progressi</h1><p>Solo dati veri, solo tuoi</p></div>${ingr()}</header>
  <dl class="numeri largo"><div><dt>Giorni di fila</dt><dd>${sg.ora}</dd></div><div><dt>Record di giorni</dt><dd>${sg.migliore}</dd></div><div><dt>Sedute</dt><dd>${d.sedute.length}</dd></div></dl>
  <h2 class="sez">Test</h2>${G.length ? `<div class="grafici">${G.join('')}</div><button class="bott" data-a="test" data-tipo="${T.some(t => t.tipo === 'iniziale') ? 'finale' : 'iniziale'}">Nuovo test</button><div class="elenco">${T.reverse().map(t => `<button data-a="apri-test" data-id="${t.id}"><b>Test ${t.tipo}</b><span>${corta(t.data)}</span></button>`).join('')}</div>` : `<div class="invito"><p class="testo">Fai il primo test: ti serve come punto di partenza per vedere quanto migliori.</p><button class="bott primo" data-a="test" data-tipo="iniziale">Fai il primo test</button></div>`}
  ${campo.progressi()}
  <h2 class="sez">Record personali</h2>${R.length ? `<table class="tab"><tbody>${R.map(r => `<tr><th>${h(r.nome)}<br><small>${corta(r.data)}</small></th><td class="grosso">${uTesto(r.r, r.u)}</td></tr>`).join('')}</tbody></table>` : '<p class="testo">I record arrivano con la prima seduta o con il primo test.</p>'}
  <h2 class="sez">Storico</h2>${st.length ? `<div class="elenco">${st.map(s => `<button data-a="apri-seduta" data-id="${s.id}"><b>${SEDUTE[s.seduta].nome}</b><span>${corta(s.data)}, ${s.serie.length} serie</span></button>`).join('')}</div>` : '<p class="testo">Qui trovi le sedute salvate. Puoi correggerle quando vuoi.</p>'}
  <h2 class="sez">Premi</h2><ul class="premi">${PREMI.map(p => `<li class="${d.premi[p.id] ? 'si' : ''}">${ico('premio')}<div><b>${p.nome}</b><small>${p.testo}</small></div>${d.premi[p.id] ? `<span>${corta(d.premi[p.id])}</span>` : ''}</li>`).join('')}</ul>`;
}

/* ---------- primo avvio ---------- */
const campiOrari = o => `<div class="campi">${[['lun', 'Calcio il lunedì'], ['mer', 'Calcio il mercoledì'], ['ven', 'Calcio il venerdì'], ['ritrovo', 'Ritrovo per la partita, domenica'], ['sveglia', 'Sveglia'], ['letto', 'A letto']].map(([k, n]) => `<label><span>${n}</span><input type="time" name="${k}" value="${o[k]}"></label>`).join('')}</div>`;
function vSafari() {
  return `<div class="avvio"><img src="icone/icona-180.png" width="84" height="84" alt=""><h1>Novanta</h1><p class="testo">Aggiungi l’app alla schermata Home, così si apre a tutto schermo e funziona anche senza rete.</p><ol class="passi"><li>${ico('condividi')}<span>Tocca <b>Condividi</b> in Safari</span></li><li><span class="piu">+</span><span>Scegli <b>Aggiungi alla schermata Home</b></span></li><li><img src="icone/icona-180.png" width="24" height="24" alt=""><span>Apri <b>Novanta</b> dalla nuova icona</span></li></ol><p class="allerta">${ico('avviso')}<span>Inserisci i tuoi dati solo dopo averla aperta dall’icona: Safari e l’app possono avere memorie separate.</span></p><button class="link" data-a="continua">Continua qui, solo per provare</button></div>`;
}
function vAvvio() {
  return `<form class="avvio" id="f-avvio"><img src="icone/icona-180.png" width="84" height="84" alt=""><h1>Novanta</h1><p class="testo">Otto settimane, un passo alla volta. Ti serve solo la data di inizio: il resto puoi aggiungerlo anche dopo.</p>${!daHome && !iPhone ? '<p class="nota">Su iPhone, apri il sito in Safari e aggiungilo alla schermata Home.</p>' : ''}
  <h2 class="sez">Inizio del programma</h2><div class="campi"><label><span>Prima seduta, di martedì</span><input type="date" name="inizio" required value="${prossimoMartedi(oggi)}"></label></div>
  <h2 class="sez">I tuoi orari</h2>${campiOrari(d.orari)}<h2 class="sez">Note di salute, facoltative</h2><label class="area"><textarea name="note" rows="4" maxlength="${A.LIMITE_NOTE}"></textarea><small>Resta solo su questo telefono</small></label>
  <button class="bott primo grande" type="submit">Iniziamo</button><button class="link" type="button" data-a="importa">Ho già un backup</button><p class="nota centro">Programma informativo: non sostituisce il medico.</p></form>`;
}

/* ---------- fogli ---------- */
function apriNote() { const f = foglio('Note di salute', `<label class="area"><textarea rows="9" maxlength="${A.LIMITE_NOTE}" placeholder="Scrivi qui quello che devi ricordare">${h(d.note)}</textarea><small>Resta solo su questo telefono</small></label><button class="bott primo" data-s>Salva</button>`, { classe: 'alto' }); $('[data-s]', f).onclick = () => { d.note = $('textarea', f).value; salva(); f.close(); disegna(); }; }
function impostazioni() {
  const o = d.opz, sw = (k, n, s = '') => `<label class="interr"><span>${n}${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" role="switch" name="${k}" ${o[k] ? 'checked' : ''}></label>`;
  const f = foglio('Impostazioni', `<h3>Programma</h3><div class="campi"><label><span>Data di inizio</span><input type="date" name="inizio" value="${d.inizio}"></label></div><h3>Orari</h3>${campiOrari(d.orari)}
  <h3>Allenamento</h3>${sw('suoni', 'Suoni', 'Solo con l’app aperta')}${sw('voce', 'Voce')}${sw('spiegazioni', 'Spiegazioni nel video', 'Prima di ogni esercizio')}<p class="nota sin">Recupero</p><div class="gruppo" role="group" aria-label="Recupero"><button data-r="scheda" aria-pressed="${o.recupero === 'scheda'}">Come da scheda</button><button data-r="90" aria-pressed="${o.recupero === '90'}">Sempre 90 secondi</button></div><p class="nota sin">Trazioni e dip restano a 2 minuti.</p>
  <h3>Dati</h3><div class="elenco"><button data-f="note">Note di salute</button><button data-f="esporta">Esporta backup</button><button data-f="importa">Importa backup</button><button data-f="cancella" class="rosso">Cancella tutti i dati</button></div><p class="nota sin">Il backup contiene anche le note di salute: conservalo in un posto privato.</p><p class="nota sin">Programma informativo: non sostituisce il medico.</p>`, { classe: 'alto', onclose: () => disegna() });
  f.addEventListener('change', e => {
    const { name, value, checked, type } = e.target;
    if (type === 'checkbox') o[name] = checked; else if (name === 'inizio') { if (dataValida(value)) d.inizio = value; else { e.target.value = d.inizio; avviso('Scegli una data valida.'); return; } } else if (name in d.orari) d.orari[name] = value;
    applicaOpz(); salva();
  });
  f.addEventListener('click', async e => {
    const r = e.target.closest('[data-r]'); if (r) { o.recupero = r.dataset.r; salva(); f.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b === r)); }
    const k = e.target.closest('[data-f]')?.dataset.f; if (!k) return;
    if (k === 'note') { f.close(); apriNote(); } if (k === 'esporta') esportaFile(); if (k === 'importa') { if (await importaFile()) f.close(); }
    if (k === 'cancella' && await conferma('Cancellare tutti i dati?', 'Perdi sedute, test, orari e note. Se vuoi conservarli, esporta prima un backup.', 'Continua', { pericolo: true }) && await conferma('Sei sicuro?', 'Dopo questa conferma i dati non si possono recuperare.', 'Cancella tutto', { pericolo: true })) { A.cancella(); d = A.dati; applicaOpz(); scheda = 'oggi'; f.close(); disegna(); }
  });
}
async function esportaFile() {
  const nome = `novanta-backup-${oggi}.json`, file = new File([A.esporta()], nome, { type: 'application/json' });
  if (iPhone && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== 'AbortError') avviso('Backup non esportato. Riprova.'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); avviso('Backup esportato');
}
const importaFile = () => new Promise(ok => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.id = 'file-backup'; i.hidden = true; document.body.append(i);
  i.oncancel = () => { i.remove(); ok(false); };
  i.onchange = async () => {
    try { const f = i.files[0]; i.remove(); if (!f) return ok(false); if (f.size > 8e6) throw new Error('Il file è troppo grande per essere un backup.'); const n = A.leggiBackup(await f.text());
      if (!await conferma('Sostituire i dati?', `Il backup contiene ${n.sedute.length} sedute e ${n.test.length} test. I dati che hai ora nell’app verranno sostituiti.`, 'Sostituisci')) return ok(false);
      A.sostituisci(n); d = A.dati; applicaOpz(); disegna(); avviso('Backup importato'); ok(true);
    } catch (e) { avviso(e.message); ok(false); }
  }; i.click();
});
function apriRiposo() {
  const f = foglio('Oggi riposo', `<p class="testo">Perché ti fermi? La serie di giorni non si azzera.</p><div class="elenco">${[['stanchezza', 'Sono stanco'], ['dolore', 'Ho dolore'], ['febbre', 'Ho la febbre'], ['malattia', 'Sono malato o ho un’infezione']].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>`);
  f.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { d.riposi[oggi] = k; const n = premia(); f.close(); disegna(); if (n.length) avviso(`Premio: ${PREMI.find(p => p.id === n[0]).nome}`); } });
}
function apriAvvio() {
  const G = giornoDi(d, oggi), c = () => minutiStima(config(G.seduta, G.settimana));
  const f = foglio(SEDUTE[G.seduta].nome, `<div class="modi"><button data-m="video" aria-pressed="${d.opz.modo === 'video'}">${ico('play')}<b>Segui il video</b><span>Fa tutto da solo: conta, dà il ritmo e fa partire le pause.</span></button><button data-m="ritmo" aria-pressed="${d.opz.modo === 'ritmo'}">${ico('spunta')}<b>Vai al mio ritmo</b><span>Tocchi tu quando hai finito ogni serie.</span></button></div><p class="testo">Fermati quando ne faresti ancora 2 o 3 bene. Mai arrivare a cedere.</p><p class="nota sin" data-d></p><button class="bott primo grande" data-via>Comincia dal riscaldamento</button>`);
  const agg = () => { $('[data-d]', f).textContent = `Durata stimata: ${c()}, riscaldamento compreso.`; }; agg();
  f.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { d.opz.modo = m.dataset.m; salva(); f.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b === m)); agg(); } if (e.target.closest('[data-via]')) { sblocca(); f.close(); gara(config(G.seduta, G.settimana)); } });
}
function vistaSpiegazione(es) { if (!d.viste.includes(es)) { d.viste.push(es); salva(); } }
function gara(cfg, corso) {
  inGara = true; aggiornaBanner();
  const ok = apriAllenamento({ config: cfg, corso, proposte, vista: vistaSpiegazione, cambiaVoce: () => { d.opz.voce = opz.voce; salva(); }, salvaCorso: c => { d.corso = c; salva(); },
    esci: () => { inGara = false; giornata(); disegna(); aggiornaBanner(); },
    fine: (r, previste) => {
      inGara = false; d.corso = null; giornata(); if (r.serie.length) d.sedute.push({ id: uid(), ...r }); const n = premia(); disegna(); aggiornaBanner();
      if (r.serie.length) { const s = d.sedute.at(-1); foglio(r.completa ? 'Seduta finita' : 'Seduta salvata', `<div class="fischio">${ico('spunta')}</div><dl class="numeri"><div><dt>Serie</dt><dd>${r.serie.length}<small> su ${previste}</small></dd></div><div><dt>Durata</dt><dd>${r.durata < 60 ? '&lt;1' : Math.round(r.durata / 60)}<small> min</small></dd></div></dl>${n.length ? `<ul class="premi">${n.map(k => PREMI.find(p => p.id === k)).map(p => `<li class="si">${ico('premio')}<div><b>${p.nome}</b><small>${p.testo}</small></div></li>`).join('')}</ul>` : ''}${tabSerie(s)}<button class="bott primo" data-chiudi>Fatto</button>`, { classe: 'alto fine' }); }
      else avviso('Nessuna serie registrata: non ho salvato la seduta.');
    } });
  return ok;
}
const raggruppa = s => { const g = []; for (const x of s.serie) { const u = g.find(q => q.es === x.es); u ? u.x.push(x) : g.push({ es: x.es, x: [x] }); } return g; };
const tabSerie = s => `<table class="tab"><tbody>${raggruppa(s).map(g => `<tr><th>${h(ESERCIZI[g.es]?.nome || g.es)}${g.x[0].el !== null ? `<br><small>${g.x.every(q => q.el) ? 'con elastico' : g.x.some(q => q.el) ? 'in parte con elastico' : 'senza elastico'}</small>` : ''}${g.x[0].kg ? `<br><small>${g.x[0].kg} kg</small>` : ''}</th><td>${g.x.map(q => q.r).join(', ')}${g.x[0].u === 'rip' ? '' : ' ' + g.x[0].u}</td></tr>`).join('')}</tbody></table>`;
function apriSeduta(id) {
  const s = d.sedute.find(x => x.id === id); if (!s) return; const n = structuredClone(s.serie);
  const f = foglio(SEDUTE[s.seduta].nome, `<p class="testo">${h(lunga(s.data))}, settimana ${s.settimana}. Durata: ${durata(s.durata)}.</p>${raggruppa({ serie: n.map((x, i) => ({ ...x, i })) }).map(g => `<h3>${h(ESERCIZI[g.es]?.nome || g.es)}</h3>${g.x.map(x => `<div class="attr"><span>${SEDUTE[s.seduta].giri ? 'Giro' : 'Serie'} ${x.s}</span>${x.el !== null ? `<button class="scelta" data-el="${x.i}" aria-pressed="${x.el}">Elastico: ${x.el ? 'sì' : 'no'}</button>` : ''}${x.kg !== null ? passoN('k' + x.i, x.kg, { max: 20, u: 'kg', nome: 'Peso' }) : ''}${passoN('r' + x.i, x.r, { max: 200, u: x.u === 'rip' ? '' : x.u, nome: 'Quantità' })}</div>`).join('')}`).join('')}<div class="pila"><button class="bott primo" data-s>Salva le modifiche</button><button class="bott pericolo" data-x>Elimina la seduta</button></div>`, { classe: 'alto' });
  attivaContatori(f, (k, v) => { n[+k.slice(1)][k[0] === 'r' ? 'r' : 'kg'] = v; });
  f.addEventListener('click', async e => {
    const b = e.target.closest('[data-el]'); if (b) { const x = n[+b.dataset.el]; x.el = !x.el; b.setAttribute('aria-pressed', x.el); b.textContent = `Elastico: ${x.el ? 'sì' : 'no'}`; }
    if (e.target.closest('[data-s]')) { s.serie = n.filter(x => x.r > 0); if (!s.serie.length) d.sedute = d.sedute.filter(x => x !== s); salva(); f.close(); disegna(); }
    if (e.target.closest('[data-x]') && await conferma('Eliminare la seduta?', 'Sparisce dallo storico e dai record.', 'Elimina', { pericolo: true })) { d.sedute = d.sedute.filter(x => x !== s); salva(); f.close(); disegna(); }
  });
}
function apriTest(tipo, id) {
  const v = id && d.test.find(t => t.id === id), t = v ? structuredClone(v) : { id: uid(), data: oggi, tipo, val: {}, el: { trazioni: true, dip: true } };
  const f = foglio(v ? `Test ${t.tipo}` : 'Test', `<div class="gruppo" role="group" aria-label="Tipo di test">${['iniziale', 'finale'].map(x => `<button data-t="${x}" aria-pressed="${x === t.tipo}">${x[0].toUpperCase() + x.slice(1)}</button>`).join('')}</div><p class="testo">Prima riscaldati e recupera bene tra una prova e l’altra. Fermati quando la tecnica peggiora. Lascia vuote le prove che non fai.</p>
  <div class="campi">${TEST.map(q => `<div class="prova"><label><span>${q.nome}${q.nota ? `<small>${q.nota}</small>` : ''}</span><input type="number" inputmode="numeric" min="0" max="${q.max}" name="${q.id}" value="${t.val[q.id] ?? ''}" placeholder="${q.u === 'rip' ? 'numero' : q.u === 's' ? 'secondi' : 'cm'}"></label>${q.elastico ? `<label class="interr"><span>Con elastico</span><input type="checkbox" role="switch" name="el-${q.id}" ${t.el[q.id] ? 'checked' : ''}></label>` : ''}</div>`).join('')}<label><span>Data</span><input type="date" name="data" max="${oggi}" value="${t.data}"></label></div>
  <div class="pila"><button class="bott primo" data-s>Salva il test</button>${v ? '<button class="bott pericolo" data-x>Elimina il test</button>' : ''}</div>`, { classe: 'alto' });
  f.addEventListener('click', async e => {
    const b = e.target.closest('[data-t]'); if (b) { t.tipo = b.dataset.t; f.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    if (e.target.closest('[data-x]') && await conferma('Eliminare il test?', 'Sparisce dai grafici e dai record.', 'Elimina', { pericolo: true })) { d.test = d.test.filter(x => x.id !== t.id); salva(); f.close(); disegna(); }
    if (e.target.closest('[data-s]')) {
      const val = {}; for (const q of TEST) { const x = $(`[name=${q.id}]`, f), s = x.value.trim(); if (!s && !x.validity.badInput) continue; const n = Number(s); if (x.validity.badInput || !Number.isInteger(n) || n < 0 || n > q.max) { avviso(`${q.nome}: scrivi un numero intero da 0 a ${q.max}.`); x.focus(); return; } val[q.id] = n; if (q.elastico) t.el[q.id] = $(`[name=el-${q.id}]`, f).checked; }
      if (!Object.keys(val).length) { avviso('Scrivi il risultato di almeno una prova.'); return; }
      const k = $('[name=data]', f).value; if (!dataValida(k) || k > oggi) { avviso('Scegli una data valida, non futura.'); return; }
      t.data = k; t.val = val; d.test = [...d.test.filter(x => x.id !== t.id), t]; const n = premia(); f.close(); disegna(); avviso(n.length ? `Test salvato. Premio: ${PREMI.find(p => p.id === n[0]).nome}` : 'Test salvato');
    }
  });
}
function cambiaPasto(id) {
  const p = pastiDi(giornoSett(oggi)).find(x => x.id === id), x = d.pasti[oggi]?.[id] || {};
  const f = foglio(p.nome, `<p class="testo">Scegli un’alternativa della tua scheda.</p><div class="elenco">${p.scelte.map((s, i) => `<button data-i="${i}" aria-pressed="${i === (x.sc || 0)}">${h(s)}</button>`).join('')}</div>`);
  f.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { (d.pasti[oggi] ||= {})[id] = { ok: !!x.ok, sc: +b.dataset.i }; salva(); f.close(); disegna(); } });
}
function ricomincia() {
  const f = foglio('Ricomincia', `<p class="testo">Riparti dalla settimana 1, con le serie della scheda. Il carico non aumenta da solo. Storico e record restano.</p><div class="campi"><label><span>Nuova data di inizio</span><input type="date" name="i" value="${prossimoMartedi(oggi)}"></label></div><button class="bott primo" data-s>Ricomincia</button>`);
  $('[data-s]', f).onclick = () => { const k = $('[name=i]', f).value; if (!dataValida(k) || k < oggi) { avviso('Scegli una data da oggi in poi.'); return; } d.cicli.push({ inizio: d.inizio, fine: piuGiorni(d.inizio, SETTIMANE * 7 - 1) }); d.inizio = k; salva(); f.close(); disegna(); };
}

/* ---------- disegno e comandi ---------- */
const VISTE = { oggi: vOggi, scheda: vScheda, campo: () => campo.vista(), pasti: vPasti, progressi: vProgressi };
function miniature() { const o = new IntersectionObserver(v => { for (const x of v) if (x.isIntersecting) { const id = x.target.dataset.mini; dipingi(x.target, id, picco(id)); o.unobserve(x.target); } }); app.querySelectorAll('[data-mini]').forEach(c => o.observe(c)); }
function disegna(su) {
  const pronto = d.pronto, nav = $('#nav'); nav.hidden = !pronto;
  const aperti = !su && [...app.querySelectorAll('details')].map(x => x.open), alto = scrollY;
  app.innerHTML = pronto ? VISTE[scheda]() : iPhone && !daHome && !continua ? vSafari() : vAvvio();
  app.dataset.vista = pronto ? scheda : 'avvio'; nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.v === scheda ? 'page' : 'false'));
  if (aperti && scheda === 'campo') { app.querySelectorAll('details').forEach((x, i, l) => { if (l.length === aperti.length) x.open = aperti[i]; }); scrollTo(0, alto); }
  miniature(); if (pronto && scheda === 'campo') campo.dopoDisegno(app); if (su) { scrollTo(0, 0); app.classList.remove('entra'); void app.offsetWidth; app.classList.add('entra'); }
}
const vai = v => { scheda = v; disegna(true); };
$('#nav').innerHTML = [['oggi', 'Oggi'], ['scheda', 'Scheda'], ['campo', 'Campo'], ['pasti', 'Pasti'], ['progressi', 'Progressi']].map(([k, n]) => `<button data-v="${k}">${ico(k)}<span>${n}</span></button>`).join('');
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { giornata(); vai(b.dataset.v); } });
app.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target), i = f.get('inizio'); if (!dataValida(i)) { avviso('Scegli la data di inizio.'); return; } d.inizio = i; for (const k in d.orari) d.orari[k] = f.get(k) || ''; d.note = f.get('note') || ''; d.pronto = true; salva(); navigator.storage?.persist?.().catch(() => {}); vai('oggi'); });
app.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, id = b.dataset.id;
  if (giornata()) { disegna(true); return; } // è passata la mezzanotte: prima si aggiorna la schermata
  if (a.startsWith('campo-')) { campo.azione(a, b); return; }
  ({
    impostazioni, note: apriNote, riposo: apriRiposo, inizia: apriAvvio, ricomincia, continua: () => { continua = true; disegna(true); }, importa: importaFile,
    'vai-scheda': () => vai('scheda'), 'vai-pasti': () => vai('pasti'), 'vai-progressi': () => vai('progressi'),
    'annulla-riposo': () => { delete d.riposi[oggi]; salva(); disegna(); }, riprendi: () => { sblocca(); gara(config(d.corso.seduta, d.corso.settimana), d.corso); },
    'vecchia-si': () => { const c = d.corso, m = Motore.ripristina(c); if (m && m.fatte.length) d.sedute.push({ id: uid(), ...m.risultato(), completa: false }); d.corso = null; premia(); disegna(); }, 'vecchia-no': () => { d.corso = null; salva(); disegna(); },
    'apri-seduta': () => apriSeduta(id), test: () => apriTest(b.dataset.tipo), 'apri-test': () => apriTest(null, id), seduta: () => { scelta = b.dataset.s; disegna(); }, es: () => { applicaOpz(); apriSpiegazione(b.dataset.es, { onVista: q => { if (q === 'voce') { d.opz.voce = opz.voce; salva(); } else { vistaSpiegazione(b.dataset.es); premia(); } } }); },
    pasto: () => { const g = d.pasti[oggi] ||= {}, x = g[id] || { sc: 0 }; g[id] = { sc: x.sc || 0, ok: !x.ok }; salva(); disegna(); $(`.casella[data-id=${id}]`)?.focus({ preventScroll: true }); }, cambia: () => cambiaPasto(id)
  })[a]?.();
});
app.addEventListener('change', e => campo.interruttore(e)); attivaContatori(app, (k, v) => campo.contatore(k, v));
// Cambio di giorno: a mezzanotte, al ritorno nell'app e prima di ogni azione
function giornata() { const k = chiave(); if (k === oggi) return false; oggi = k; if (d.pronto) premia(); return true; }
const controlla = () => { if (!inGara && !$('dialog[open]') && giornata()) disegna(true); };
setInterval(controlla, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !inGara && !$('dialog[open]') && d.pronto) { if (giornata()) disegna(true); else if (scheda === 'oggi') disegna(); } });

/* ---------- aggiornamenti ---------- */
let inAttesa = null, scelto = false;
function aggiornaBanner() { $('#agg').hidden = !(inAttesa && !inGara); }
$('#agg button').onclick = () => { scelto = true; inAttesa?.postMessage('attiva'); };
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (scelto && !inGara) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(r => {
    const guarda = w => { if (!w) return; const s = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { inAttesa = w; aggiornaBanner(); } }; s(); w.addEventListener('statechange', s); };
    guarda(r.waiting); guarda(r.installing); r.addEventListener('updatefound', () => guarda(r.installing));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}
applicaOpz(); if (d.pronto) premia(); disegna();
