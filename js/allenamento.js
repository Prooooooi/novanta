// Schermata a tutto schermo dell'allenamento: "Segui il video" e "Vai al mio ritmo".
import { Motore, variantiDi } from './motore.js';
import { ESERCIZI, SEDUTE, obiettivo } from './dati.js';
import { ANIM, FRONTE } from './animazioni.js';
import { dipingi, dipingiSpiegazione, copione, durataCopione, scenaCopione, montaClip, picco } from './palco.js';
import { parla, zitto, suono, sblocca, opz } from './voce.js';
import { apriSpiegazione } from './spiegazione.js';
import { mmss, durata } from './tempo.js';
import { ico, h, $, foglio, conferma } from './util.js';

const NUMERI = ['', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici'];
const TIPO = { riscaldamento: 'Riscaldamento', leggera: 'Serie leggera', prova: 'Prova al 70%', lavoro: '' };

export function apriAllenamento({ config, corso, proposte, salvaCorso, vista, cambiaVoce, fine, esci }) {
  const evento = (t, x) => gestisci(t, x);
  let m = corso && Motore.ripristina(corso, { evento, proposte }), fronte = false, vivo = true, prima = 0, sig = '', scn = -1, blocco = 0, ultimoSalva = 0, clip = null, clipEs = '', dolore = false, chiuso = false, lampo = 0;
  const nuovo = !m; if (!m) m = new Motore(config, { evento, proposte });
  const el = document.createElement('section'); el.id = 'gara'; el.setAttribute('aria-label', 'Allenamento');
  el.innerHTML = `<header class="g-testa"><button class="tondo" data-a="esci" aria-label="Chiudi">${ico('chiudi')}</button><div class="g-dove"><b></b><span></span></div><button class="male" data-a="dolore">${ico('avviso')}Ho dolore</button></header>
    <div class="g-filo" aria-hidden="true"><i></i></div>
    <div class="palco"><canvas></canvas><span class="etichetta-scena"></span><div class="g-lato"><button class="tondo" data-a="voce"></button><button class="tondo" data-a="vista" aria-label="Cambia vista">${ico('vista')}</button></div><div class="g-ok" aria-hidden="true">${ico('spunta')}</div></div>
    <div class="g-info"></div><div class="g-azioni"></div>
    <nav class="g-nav" aria-label="Comandi del video"><button data-a="indietro" aria-label="Indietro">${ico('torna')}</button><button data-a="pausa" class="g-pausa"></button><button data-a="avanti" aria-label="Avanti">${ico('salta')}</button><button data-a="altro" aria-label="Altre azioni">${ico('altro')}</button></nav><div class="sr" aria-live="polite"></div>`;
  document.body.append(el); document.body.classList.add('in-gara');
  const cv = $('canvas', el), info = $('.g-info', el), az = $('.g-azioni', el);

  /* schermo acceso */
  let luce = null; const accendi = async () => { try { if (navigator.wakeLock && !document.hidden) luce = await navigator.wakeLock.request('screen'); } catch { luce = null; } };
  const persisti = () => { if (chiuso) return; ultimoSalva = performance.now(); salvaCorso(m.salvabile()); };

  function gestisci(t, x) {
    if (t === 'passo') {
      scn = -1; const e = m.es, b = m.blocco; persisti();
      $('.sr', el).textContent = x.t === 'recupero' ? 'Recupero' : `${e.nome}, ${obiettivo(b)}`;
      if (x.t === 'via') parla(`${m.blocco.tipo === 'lavoro' ? '' : TIPO[b.tipo] + '. '}${e.nome}. ${m.tempo ? m.target + ' secondi' : b.u === 'm' ? b.min + ' metri' : m.target + (e.lati ? ' per ' + e.lati : '')}. Mettiti in posizione.`);
      else if (x.t === 'cambio') parla('Cambia lato');
      else if (x.t === 'serie' && m.video) { if (!e.libero) { suono('ok'); parla('Via'); } else parla('Quando sei pronto, tocca Inizia'); }
      else if (x.t === 'recupero') { const testo = m.fatte.length === 1 ? ' Fermati quando ne faresti ancora due o tre bene.' : ''; parla(`Recupero, ${x.sec} secondi.${testo}`); }
    }
    if (t === 'rip') { const n = x % 100; parla(NUMERI[n] || String(n), 1.1); lampo = performance.now(); }
    if (t === 'secondo') { const r = m.target - x; if (r > 0 && r <= 3) parla(NUMERI[r]); else if (r > 3 && x % 10 === 0) parla(String(x)); }
    if (t === 'conto') { parla(NUMERI[x]); suono('tic'); }
    if (t === 'recupero') { if (x === 10) parla('Dieci secondi'); else { parla(NUMERI[x]); suono('tic'); } }
    if (t === 'fineRecupero') suono('fine');
    if (t === 'serie') { const o = $('.g-ok', el); o.classList.remove('su'); void o.offsetWidth; o.classList.add('su'); if (!m.video) suono('ok'); }
    if (t === 'salva') persisti();
    if (t === 'fine') { zitto(); suono('vince'); parla('Seduta finita. Bel lavoro.'); chiudi(true); }
  }

  function chiudi(completa) {
    if (chiuso) return; chiuso = true; vivo = false; luce?.release?.().catch(() => {}); document.removeEventListener('visibilitychange', visibile); removeEventListener('pagehide', persistiFuori); clip?.togli();
    const r = m.risultato(), previste = m.passi.filter(p => p.t === 'serie' && p.lato !== 1 && m.blocchi[p.b].tipo === 'lavoro').length;
    el.classList.add('via'); setTimeout(() => el.remove(), 180); document.body.classList.remove('in-gara');
    fine({ ...r, completa: completa && r.serie.length >= previste / 2 }, previste);
  }
  const persistiFuori = () => persisti();
  function visibile() {
    if (document.hidden) { m.nascosta(); zitto(); persisti(); } else { m.tornata(); prima = 0; accendi(); }
  }
  document.addEventListener('visibilitychange', visibile); addEventListener('pagehide', persistiFuori);

  const nomeEs = b => { const e = ESERCIZI[m.blocchi[b].es], s = m.scelte[b]; return s.vr === 'facile' && e.facile?.etichetta ? `${e.nome}: ${e.facile.etichetta.toLowerCase()}` : e.nome; };
  function prossimoB() { for (let k = m.i + 1; k < m.passi.length; k++) if (m.passi[k].t !== 'recupero' && m.passi[k].t !== 'fine') return m.passi[k]; return null; }
  const statoSerie = p => m.blocco.tipo === 'lavoro' ? `${SEDUTE[m.c.seduta].giri ? 'Giro' : 'Serie'} ${p.s} di ${p.tot}` : m.blocco.tipo === 'prova' ? `Prova ${p.s} di 2, al 70%` : TIPO[m.blocco.tipo];
  const latoTesto = p => p.lato === null || p.lato === undefined ? '' : m.es.lati === 'gamba' ? (p.lato ? 'Gamba sinistra' : 'Gamba destra') : (p.lato ? 'Lato sinistro' : 'Lato destro');

  // Ridisegna testi e pulsanti solo quando cambia lo stato
  function interfaccia() {
    const p = m.passo, e = m.es, b = m.blocco, s = m.scelta, k = [m.i, m.pausa, m.aperta, s.vr, s.el, s.kg, m.target, m.ultimaSerie?.r, m.puoUnaInPiu, opz.voce, fronte, m.fatte.length].join();
    if (k === sig) return; sig = k;
    const lav = m.blocchi.filter(q => q.tipo === 'lavoro'), n = lav.indexOf(b) + 1;
    $('.g-dove b', el).textContent = n ? `Esercizio ${n} di ${lav.length}` : TIPO[b.tipo];
    $('[data-a=voce]', el).innerHTML = ico(opz.voce ? 'voce' : 'muto'); $('[data-a=voce]', el).setAttribute('aria-label', opz.voce ? 'Spegni la voce' : 'Accendi la voce');
    const pz = $('.g-pausa', el); pz.innerHTML = ico(m.pausa ? 'play' : 'pausa') + `<span>${m.pausa ? 'Riprendi' : 'Pausa'}</span>`; el.classList.toggle('in-pausa', m.pausa);
    el.dataset.passo = p.t; $('[data-a=vista]', el).hidden = !FRONTE.has(m.anim());
    const ob = obiettivo(b), var_ = b.tipo === 'lavoro' && s.vr !== 'base' ? `<span class="targa">${s.vr === 'facile' ? e.facile.etichetta || 'Versione facile' : 'Più difficile'}</span>` : '';
    if (p.t === 'spiega') { info.innerHTML = `<h1>${h(e.nome)}</h1><p class="sottotitolo"></p>`; az.innerHTML = `<button class="bott primo" data-a="avanti">Salta la spiegazione</button>`; }
    else if (p.t === 'via') { info.innerHTML = `<h1>${h(nomeEs(p.b))}</h1><div class="riga-ob"><span>${ob}</span>${var_}</div><div class="enorme" data-n></div><p class="cue">Mettiti in posizione</p>`; az.innerHTML = `<button class="bott primo" data-a="avanti">Sono pronto</button>`; }
    else if (p.t === 'cambio') { info.innerHTML = `<h1>Cambia lato</h1><div class="riga-ob"><span>${m.es.lati === 'gamba' ? 'Ora la gamba sinistra' : 'Ora il lato sinistro'}</span></div><div class="enorme" data-n></div>`; az.innerHTML = `<button class="bott primo" data-a="avanti">Sono pronto</button>`; }
    else if (p.t === 'serie') {
      const u = m.tempo ? 'secondi' : b.u === 'm' ? 'metri' : 'ripetizioni', tocco = m.aTocco;
      const istr = s.vr === 'facile' && e.facile ? e.facile.testo : s.vr === 'difficile' ? e.difficile : e.come;
      info.innerHTML = `<h1>${h(nomeEs(p.b))}</h1><div class="riga-ob"><b>${statoSerie(p)}</b><span>${ob}</span>${latoTesto(p) ? `<span class="targa">${latoTesto(p)}</span>` : ''}${var_}</div>` +
        (tocco && b.u === 'rip' && !m.video ? `<div class="conta-g"><button data-a="meno" aria-label="Una in meno">−</button><div class="enorme">${m.target}</div><button data-a="piu" aria-label="Una in più">+</button></div><p class="cue">${u}</p>`
          : tocco && m.tempo ? `<div class="conta-g"><button data-a="meno" aria-label="Meno secondi">−</button><div class="enorme">${m.target}</div><button data-a="piu" aria-label="Più secondi">+</button></div><p class="cue"><span data-crono></span></p>`
          : `<div class="enorme" data-n></div><p class="cue" data-cue>${tocco ? u : ''}</p>`) +
        `<p class="istr">${h(istr)}</p>` + (tocco && !m.video && b.tipo === 'lavoro' ? regola(s) : '');
      az.innerHTML = tocco && m.video && !m.aperta ? `<button class="bott primo" data-a="inizia">Inizia</button>` : `<button class="bott primo" data-a="fatta">${tocco && m.video ? 'Finito' : p.lato === 0 ? 'Lato fatto' : 'Serie fatta'}</button>` + (m.puoUnaInPiu ? `<button class="bott stretto" data-a="unapiu">${m.tempo ? 'Altri 5 s' : 'Ancora una'}</button>` : '');
    } else if (p.t === 'recupero') {
      const q = prossimoB(), x = m.ultimaSerie, qb = q && m.blocchi[q.b];
      info.innerHTML = `<div class="riga-ob"><b>Recupero</b></div><div class="enorme" data-n></div>` + (x ? `<div class="fatte"><span>Fatte</span><div class="conta-p"><button data-a="meno" aria-label="Una in meno">−</button><output>${x.r}</output><button data-a="piu" aria-label="Una in più">+</button></div></div>${regola(x)}` : '') +
        (q ? `<p class="poi"><span>Prossimo</span> <b>${h(nomeEs(q.b))}</b> ${qb.tipo === 'lavoro' ? `${SEDUTE[m.c.seduta].giri ? 'giro' : 'serie'} ${q.s ?? 1}` : TIPO[qb.tipo].toLowerCase()}, ${obiettivo(qb)}</p>` : '');
      az.innerHTML = `<button class="bott stretto" data-a="r-">−15 s</button><button class="bott primo" data-a="avanti">Salta</button><button class="bott stretto" data-a="r+">+15 s</button>`;
    }
    const idc = p.t === 'recupero' && prossimoB() ? m.blocchi[prossimoB().b].es : b.es; if (idc !== clipEs) { clip?.togli(); clipEs = idc; clip = montaClip($('.palco', el), idc); } clip?.ferma(m.pausa);
  }
  const regola = x => (x.el !== null ? `<div class="attr"><span>Elastico</span><button class="scelta" data-a="el" aria-pressed="${x.el}">${x.el ? 'Sì' : 'No'}</button></div>` : '') + (x.kg !== null ? `<div class="attr"><span>Peso</span><div class="conta-p"><button data-a="kg-" aria-label="Meno peso">−</button><output>${x.kg} kg</output><button data-a="kg+" aria-label="Più peso">+</button></div></div>` : '');

  function pittura(ora) {
    const p = m.passo, g = fronte && FRONTE.has(m.anim()) ? 75 : undefined, et = $('.etichetta-scena', el); let e = '', err = false;
    if (p.t === 'spiega') {
      const c = copione(m.blocco.es), D = durataCopione(c), t = Math.min(m.t, D - .01), s = scenaCopione(c, t), n = c.indexOf(s); dipingiSpiegazione(cv, m.blocco.es, t, g); e = s.titolo; err = s.tipo === 'errore';
      if (n !== scn) { scn = n; $('.sottotitolo', info).textContent = s.testo; if (!m.pausa) parla(n ? s.testo : `${m.es.nome}. ${s.testo}`); }
      if (m.t >= D) { vista(m.blocco.es); m.prossimo(); }
    } else if (p.t === 'recupero') { const q = prossimoB(); if (q) { const a = m.anim(q.b); dipingi(cv, a, ANIM[a].suolo ? ora / 1600 : picco(a), { lato: q.lato || 0 }); e = 'Prossimo'; } }
    else {
      const a = m.anim(), A = ANIM[a], fermo = p.t !== 'serie', lato = p.t === 'cambio' ? 1 : p.lato || 0;
      const cue = dipingi(cv, a, fermo ? 0 : A.suolo ? m.t * .8 : m.t, { gradi: g, lato, lenta: m.lenta(), muscoli: p.t === 'serie' && !A.suolo ? A.muscoli : null, forza: .55 });
      if (p.t === 'serie' && !m.aTocco) { const c = $('[data-cue]', info); if (c && !m.tempo) { const n = `Ripetizione ${Math.min(m.target, m.conta + 1)} di ${m.target}`; const x = cue ? `${cue}` : n; if (c.textContent !== x) c.textContent = x; } else if (c) { const x = `di ${m.target} secondi`; if (c.textContent !== x) c.textContent = x; } }
    }
    if (et.textContent !== e) et.textContent = e; et.classList.toggle('err', err);
    const N = $('[data-n]', info); if (N) {
      const val = p.t === 'via' ? Math.max(0, Math.ceil(10 - m.t)) : p.t === 'cambio' ? Math.max(0, Math.ceil(5 - m.t)) : p.t === 'recupero' ? mmss(m.recupero) : m.aTocco ? m.target : m.tempo ? (m.target > 90 ? mmss(m.target - m.t) : m.conta) : m.conta;
      if (N.textContent !== String(val)) N.textContent = val; N.classList.toggle('batte', ora - lampo < 160 && p.t === 'serie');
    }
    const cr = $('[data-crono]', info); if (cr) cr.textContent = `secondi. Cronometro ${mmss(Math.floor(m.t))}`;
    const tot = m.stima(), resto = m.resto, d = $('.g-dove span', el), x = `Restano ${durata(resto)} su ${durata(tot)}`; if (d.textContent !== x) d.textContent = x;
    $('.g-filo i', el).style.transform = `scaleX(${Math.min(1, Math.max(0, 1 - resto / tot))})`;
  }
  requestAnimationFrame(function giro(q) {
    if (!vivo) return; requestAnimationFrame(giro);
    const dt = prima ? Math.min(5, (q - prima) / 1000) : 0; prima = q;
    if (blocco === 0) { m.avanza(dt); if (!vivo) return; }
    interfaccia(); pittura(q); interfaccia(); if (!vivo) return;
    if (q - ultimoSalva > 4000) persisti();
  });

  // Con un foglio aperto la seduta sta ferma
  const conFoglio = f => { const era = m.pausa; m.ferma(); blocco++; zitto(); f(() => { blocco--; if (!era && !dolore && vivo) m.riprendi(); prima = 0; }); };

  function hoDolore() {
    dolore = true; conFoglio(libera => {
      const d = foglio('Fermati', `<p class="forte">Fermati. Se il dolore resta, parlane con un adulto e con il medico.</p><div class="allerta grande">${ico('avviso')}<div><b>Capogiri o dolore al petto?</b><p>Fermati e chiedi subito aiuto. Se il dolore al petto non passa, svieni o respiri male, chiama il <a href="tel:112">112</a>.</p></div></div>
        <div class="pila"><button class="bott primo" data-f="termina">Termina e salva</button><button class="bott" data-f="salta">Salta questo esercizio</button><button class="bott" data-chiudi>È passato, torna alla seduta in pausa</button></div>`, { onclose: () => { dolore = true; libera(); dolore = false; } });
      d.addEventListener('click', ev => { const f = ev.target.closest('[data-f]')?.dataset.f; if (!f) return; if (f === 'termina') { d.close(); chiudi(false); } else { m.saltaEsercizio(); if (vivo) m.ferma(); d.close(); } });
    });
  }
  function altro() {
    conFoglio(libera => {
      const b = m.blocco, s = m.scelta, vs = b.tipo === 'lavoro' ? variantiDi(b.es) : ['base'], nomi = { base: 'Come da scheda', facile: m.es.facile?.etichetta || 'Più facile', difficile: 'Più difficile' };
      const d = foglio('Altre azioni', `${vs.length > 1 ? `<h3>Versione</h3><div class="gruppo" role="group" aria-label="Versione">${vs.map(v => `<button data-v="${v}" aria-pressed="${v === s.vr}">${nomi[v]}</button>`).join('')}</div>${m.c.settimana >= 6 && m.c.settimana <= 7 && m.es.difficile ? `<p class="nota">In queste settimane: ${h(m.es.difficile)}</p>` : ''}` : ''}
        <div class="elenco"><button data-f="spiega">Guarda la spiegazione</button><button data-f="annulla" ${m.fatte.length ? '' : 'disabled'}>Annulla l’ultima serie</button><button data-f="salta">Salta questo esercizio</button><button data-f="esci">Esci e riprendi dopo</button><button data-f="termina">Termina qui la seduta</button></div>`, { onclose: () => libera() });
      d.addEventListener('click', ev => {
        const v = ev.target.closest('[data-v]')?.dataset.v; if (v) { m.variante(v); d.close(); return; }
        const f = ev.target.closest('[data-f]')?.dataset.f; if (!f) return; const es = m.blocco.es;
        d.close();
        setTimeout(async () => {
          if (!vivo) return;
          if (f === 'spiega') conFoglio(l2 => apriSpiegazione(es, { onVista: q => q === 'voce' ? cambiaVoce() : vista(es), onclose: l2 }));
          if (f === 'annulla') m.annulla(); if (f === 'salta') m.saltaEsercizio(); if (f === 'esci') lascia(); if (f === 'termina') termina();
        }, 30);
      });
    });
  }
  const termina = () => conFoglio(async l => { const n = m.fatte.length; const ok = await conferma('Terminare la seduta?', n ? `Salvo le ${n} serie che hai fatto.` : 'Non hai ancora registrato serie: non verrà salvato niente.', 'Termina'); l(); if (ok) chiudi(false); });
  function lascia() { persisti(); if (chiuso) return; chiuso = true; vivo = false; zitto(); luce?.release?.().catch(() => {}); document.removeEventListener('visibilitychange', visibile); removeEventListener('pagehide', persistiFuori); clip?.togli(); el.remove(); document.body.classList.remove('in-gara'); esci(); }

  el.addEventListener('click', ev => {
    const a = ev.target.closest('[data-a]')?.dataset.a; if (!a || !vivo) return; sblocca(); const x = m.ultimaSerie;
    const cambiaS = f => { f(m.scelta); if (x) f(x); };
    if (a === 'dolore') hoDolore(); else if (a === 'esci') conFoglio(async l => { const ok = await conferma('Uscire dalla seduta?', 'Resta salvata: puoi riprenderla oggi dallo stesso punto.', 'Esci e riprendi dopo', { no: 'Continua ad allenarti' }); l(); if (ok) { m.ferma(); lascia(); } });
    else if (a === 'altro') altro(); else if (a === 'pausa') { if (m.pausa) { m.riprendi(); scn = -1; } else { m.ferma(); zitto(); } persisti(); }
    else if (a === 'avanti') { if (m.passo.t === 'serie' && m.passo.lato !== 0) suono('tic'); zitto(); m.prossimo(); } else if (a === 'indietro') { zitto(); m.indietro(); }
    else if (a === 'inizia') m.iniziaLibera(); else if (a === 'fatta') { m.riprendi(); m.serieFatta(); } else if (a === 'unapiu') m.unaInPiu();
    else if (a === 'meno') m.correggi(m.tempo && !x ? -5 : -1); else if (a === 'piu') m.correggi(m.tempo && !x ? 5 : 1);
    else if (a === 'el') { const n = !(x ?? m.scelta).el; cambiaS(q => { q.el = n; }); } else if (a === 'kg-') cambiaS(q => { q.kg = Math.max(0, q.kg - 1); }); else if (a === 'kg+') cambiaS(q => { q.kg = Math.min(20, q.kg + 1); });
    else if (a === 'r-') m.piuRecupero(-15); else if (a === 'r+') m.piuRecupero(15); else if (a === 'vista') fronte = !fronte; else if (a === 'voce') { opz.voce = !opz.voce; if (!opz.voce) zitto(); cambiaVoce(); }
    sig = '';
  });
  sblocca(); accendi(); if (nuovo) m.avvia(); else persisti();
  return m;
}
