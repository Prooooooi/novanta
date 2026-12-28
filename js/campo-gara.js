// Modalità campo: testi grandi, contrasto alto, il ritmo lo decide chi si allena.
import { ESERCIZI_CAMPO as E, FINTE, PIEDE, schemaDi, scrivi } from './campo-dati.js';
import { CampoMotore, alternative, tiriDi, chiaveMontaggio } from './campo-motore.js';
import { disegnaSchema, preparaTela, totaleCinesini, durataMosse } from './campo-schema.js';
import { dipingiCorpo } from './campo-tecnica.js';
import { dipingi } from './palco.js';
import { apriVideoCampo } from './campo-video.js';
import { parla, zitto, suono, sblocca, opz } from './voce.js';
import { mmss, durata } from './tempo.js';
import { ico, h, $, foglio, conferma } from './util.js';

const NUM = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici'];
export const nomePiede = p => p === 'a' ? 'Alternati' : p ? PIEDE[p][0].toUpperCase() + PIEDE[p].slice(1) : '';
const NUMERO = n => `${n === 1 ? '1 cinesino' : n + ' cinesini'}`;

export function apriCampo({ config, corso, salvaCorso, vista, cambiaVoce, fine, esci, proponi }) {
  let m = new CampoMotore(config, corso), vivo = true, chiuso = false, prima = 0, sig = '', blocco = 0, ultimo = 0, detto = '', bip = -1, crono = null, meglio = null; const visti = new Set(corso?.visti || []);
  const el = document.createElement('section'); el.id = 'gara'; el.className = 'sole'; el.setAttribute('aria-label', 'Seduta in campo');
  el.innerHTML = `<header class="g-testa"><button class="tondo" data-a="esci" aria-label="Chiudi">${ico('chiudi')}</button><div class="g-dove"><b></b><span></span></div><button class="male" data-a="dolore">${ico('avviso')}Ho dolore</button></header><div class="c-corpo"></div><div class="c-azioni"></div><div class="sr" aria-live="polite"></div>`;
  document.body.append(el); document.body.classList.add('in-gara'); const corpo = $('.c-corpo', el), az = $('.c-azioni', el);
  let luce = null; const accendi = async () => { try { if (navigator.wakeLock && !document.hidden) luce = await navigator.wakeLock.request('screen'); } catch { luce = null; } };
  const persisti = () => { if (!chiuso) { ultimo = performance.now(); salvaCorso({ ...m.salvabile(), visti: [...visti] }); } };
  const visibile = () => { if (document.hidden) { zitto(); persisti(); } else accendi(); }, fuori = () => persisti();
  document.addEventListener('visibilitychange', visibile); addEventListener('pagehide', fuori);
  const smonta = () => { chiuso = true; vivo = false; zitto(); luce?.release?.().catch(() => {}); document.removeEventListener('visibilitychange', visibile); removeEventListener('pagehide', fuori); document.body.classList.remove('in-gara'); };
  function chiudi(completa, dolore = false, botta = false) { if (chiuso) return; smonta(); el.remove(); fine(m.risultato(completa, dolore), botta); }

  const lv = () => m.blocco.lv || 0, schema = (b, s) => schemaDi(b.es, { piede: s.p === 's' ? 's' : 'd', lv: b.lv || 0, finta: b.finta }), nome = b => b.finta ? `${E[b.es].nome}: ${FINTE.find(f => f.id === b.finta).nome.toLowerCase()}` : E[b.es].nome;
  const targa = s => s.et ? `<span class="c-piede">${s.et}</span>` : s.p ? `<span class="c-piede ${s.p}">${nomePiede(s.p)}</span>` : '';
  const stesso = () => { const p = m.blocchi[m.b - 1]; return !!p?.serie && chiaveMontaggio({ ...p, serie: p.serie.slice(-1) }) === chiaveMontaggio(m.blocco); };

  function interfaccia() {
    const p = m.passo, b = m.blocco, k = [m.b, m.k, m.pausa, m.conta, b.es, JSON.stringify(m.riga || 0), visti.has(b.es), crono === null ? 0 : crono > 0 ? 2 : 1, meglio].join('|'); if (k === sig) return; sig = k;
    const es = m.blocchi.filter(q => q.es), n = es.indexOf(b) + 1; $('.g-dove b', el).textContent = n ? `Esercizio ${n} di ${es.length}` : m.b ? 'Defaticamento' : 'Riscaldamento'; if (!n && m.b && m.b < 4 && !m.blocchi.slice(0, m.b).some(q => q.es)) $('.g-dove b', el).textContent = 'Riscaldamento';
    el.dataset.passo = p.t; el.classList.toggle('in-pausa', m.pausa);
    const pausa = `<button class="c-min" data-a="pausa">${ico(m.pausa ? 'play' : 'pausa')}${m.pausa ? 'Riprendi' : 'Pausa'}</button>`, annulla = `<button class="c-min" data-a="annulla" ${m.righe.length || m.conta ? '' : 'disabled'}>${ico('riavvolgi')}Annulla</button>`;
    if (p.t === 'tempo') { corpo.innerHTML = `<div class="palco c-palco"><canvas></canvas></div><h1>${h(b.nome)}</h1><p class="c-punto">${h(b.testo)}</p><div class="c-numero" data-crono></div>`; az.innerHTML = `<button class="bott primo" data-a="fatto">Fatto</button><div class="c-riga">${annulla}${pausa}</div>`; }
    else if (p.t === 'monta') {
      const s = m.serie, sc = schema(b, s), tot = totaleCinesini(sc), uguale = !p.cambio && stesso(), visto = visti.has(b.es) || p.cambio;
      corpo.innerHTML = `<div class="palco c-palco"><canvas></canvas></div><h1>${h(nome(b))}</h1><div class="c-stato">${targa(s)}<b>${tot ? NUMERO(tot) : 'Nessun cinesino'}</b></div>${p.cambio ? `<p class="c-punto">Cambia piede: sposta ${tot === 1 ? 'il cinesino' : 'i cinesini'} come nello schema.</p>` : uguale ? '<p class="c-punto">Lascia i cinesini dove sono.</p>' : `<ol class="c-monta">${sc.gruppi.map(g => `<li>${h(g.testo)}</li>`).join('') || '<li>Mettiti a 5 m dalla porta</li>'}</ol>`}<p class="c-nota">Telefono lontano dalla zona di gioco.</p>`;
      az.innerHTML = `${visto ? '' : `<button class="bott primo" data-a="video">${ico('play')}Guarda il video</button>`}<button class="bott ${visto ? 'primo' : ''}" data-a="fatto">Tutto pronto</button><div class="c-riga">${annulla}${visto ? `<button class="c-min" data-a="video">${ico('play')}Rivedi il video</button>` : ''}<button class="c-min" data-a="cambia">${ico('cambia')}Cambia esercizio</button></div>`;
    } else if (p.t === 'serie') {
      const s = m.serie, e = m.es, num = b.serie.filter((q, i) => i <= p.s && q.p === s.p && q.et === s.et).length, su = b.serie.filter(q => q.p === s.p && q.et === s.et).length;
      corpo.innerHTML = `<h1>${h(nome(b))}</h1><div class="c-stato">${targa(s)}<b>${su > 1 ? `Serie ${num} di ${su}` : e.fascia ? `Dalla fascia ${s.p === (e.temi[0] === 'cross' ? 'd' : 's') ? 'destra' : 'sinistra'}` : ''}</b></div><p class="c-punto grande">${h(scrivi(e.punto, s.p === 's' ? 's' : 'd'))}</p>
        ${s.tempo ? '<div class="c-numero" data-crono></div>' : `<button class="c-conta" data-a="piu"><span class="c-numero">${m.conta}</span><span>di ${s.n}${e.misura === 'slalom' ? ' giri' : ''}. Tocca per contare</span></button><p class="c-timer" data-crono></p>`}${e.misura === 'slalom' ? `<button class="bott c-crono" data-a="crono">${crono === null ? 'Cronometra un giro' : 'Stop'}</button>${meglio ? `<p class="c-nota">Giro migliore: ${String(meglio).replace('.', ',')} s</p>` : ''}` : ''}`;
      az.innerHTML = `<button class="bott primo enorme-b" data-a="fatto">Fatto</button><div class="c-riga">${annulla}${pausa}</div><div class="c-riga"><button class="c-min" data-a="video">${ico('play')}Rivedi il video</button><button class="c-min" data-a="cambia">${ico('cambia')}Cambia esercizio</button></div>`;
    } else if (p.t === 'esito' || p.t === 'pausa') {
      const r = m.riga, e = m.es, tiro = e.misura === 'tiri', q = b.serie[p.s + 1];
      const griglia = (a, max, val, da = 0) => `<div class="c-griglia" role="group">${Array.from({ length: max - da + 1 }, (_, i) => `<button data-${a}="${i + da}" aria-pressed="${val === i + da}">${i + da}</button>`).join('')}</div>`;
      corpo.innerHTML = `${p.sec ? '<p class="c-recupero">Recupero <b data-crono></b></p>' : ''}` + (p.misura && r ? `${r.u === 'rip' && e.misura !== 'slalom' ? `<div class="c-fatte"><span>${nomePiede(r.p) || r.et || 'Fatte'}, ripetizioni fatte</span><div class="conta-p"><button data-n="-1" aria-label="Una in meno">−</button><output>${r.n}</output><button data-n="1" aria-label="Una in più">+</button></div></div>` : ''}
        ${e.misura === 'slalom' ? `<h2>Giro migliore</h2><div class="c-fatte"><span>Secondi</span><div class="conta-p"><button data-t="-0.5" aria-label="Meno">−</button><output>${r.t === null ? '?' : String(r.t).replace('.', ',')}</output><button data-t="0.5" aria-label="Più">+</button></div></div><h2>Cinesini toccati</h2>${griglia('tocchi', 9, r.tocchi)}` : `<h2>${tiro ? (e.temi[0] === 'cross' ? 'Quanti nell’area bersaglio?' : e.temi[0] === 'pallonetto' ? 'Quanti in porta sopra il portiere?' : 'Quanti centri?') : 'Quante riuscite?'}</h2>${griglia('ok', r.n, r.ok)}`}
        ${p.gamba ? `<h2>La gamba ha accompagnato?</h2><div class="c-tre">${[['si', 'Sì'], ['avolte', 'A volte'], ['no', 'No']].map(([k, t]) => `<button data-gamba="${k}" aria-pressed="${r.gamba === k}">${t}</button>`).join('')}</div>${r.gamba === 'no' ? '<p class="c-nota">Tira più piano e atterra un passo oltre il pallone. Se sei stanco, fermati qui.</p>' : ''}` : ''}` : '') + (q ? `<p class="c-poi">Poi: ${q.et || nomePiede(q.p)}${q.tempo ? '' : `, ${q.n}`}</p>` : '');
      az.innerHTML = `<button class="bott primo" data-a="fatto">Avanti</button><div class="c-riga">${annulla}${pausa}</div>`;
    }
    corpo.scrollTop = 0;
  }
  function annuncia() {
    const k = `${m.b}.${m.k}.${m.blocco.es}`; if (k === detto) return; detto = k; const p = m.passo, b = m.blocco; bip = -1; if (p.t === 'serie' && m.t < .5) { crono = null; meglio = null; } let t = '';
    if (p.t === 'tempo') t = `${b.nome}. ${b.testo}`; if (p.t === 'monta') { const n = totaleCinesini(schema(b, m.serie)); t = p.cambio ? 'Cambia piede. Sposta i cinesini.' : `${nome(b)}. ${n ? NUMERO(n) + '.' : ''}`; }
    if (p.t === 'serie') { const s = m.serie; t = `${s.et || nomePiede(s.p)}. ${scrivi(m.es.punto, s.p === 's' ? 's' : 'd')}`; } if (p.t === 'pausa') t = 'Recupero.'; if (p.t === 'esito') t = p.gamba ? 'La gamba ha accompagnato?' : '';
    $('.sr', el).textContent = t; if (t && !blocco) parla(t);
  }
  function pittura(q) {
    const p = m.passo, b = m.blocco, cv = $('canvas', corpo);
    if (cv && p.t === 'tempo') { if (b.anim === 'corsa') dipingi(cv, 'corsa', q / 1000, {}); else { const x = preparaTela(cv); if (x) dipingiCorpo(x.c, x.area, b.anim, q / 1000 * (b.anim === 'stretta' ? .9 : .7), { piede: Math.floor(q / 8000) % 2 ? 's' : 'd' }); } }
    if (cv && p.t === 'monta') { const x = preparaTela(cv), s = schema(b, m.serie), D = durataMosse(s) + .8, G = s.gruppi.length * 1.6, t = (q / 1000) % (G + 1.8 + D); if (x) t < G ? disegnaSchema(x.c, x.area, s, { montati: Math.floor(t / 1.6) + Math.min(.999, t % 1.6 / .9) }) : t < G + 1.8 ? disegnaSchema(x.c, x.area, s) : disegnaSchema(x.c, x.area, s, { tempo: t - G - 1.8, quote: false }); }
    const c = $('[data-crono]', corpo); if (c) { const giu = p.t !== 'serie' || m.serie.tempo, x = giu ? (m.resto > 0 || p.t !== 'serie' ? mmss(m.resto) : '0:00') : `Tempo ${mmss(Math.floor(m.t))}`; if (c.textContent !== x) c.textContent = x; if (giu && m.resto <= 0 && bip !== 0) { bip = 0; suono('fine'); if (!m.pausa) parla(p.t === 'tempo' ? 'Tempo finito.' : p.t === 'serie' ? 'Tempo.' : 'Recupero finito. Quando vuoi.'); } }
    if (crono !== null) { const s = (q - crono) / 1000, bt = $('.c-crono', corpo); if (bt) { const x = s < 0 ? `Parti tra ${Math.ceil(-s)}` : `Stop, ${s.toFixed(1).replace('.', ',')} s`; if (bt.textContent !== x) bt.textContent = x; } if (s < 0) { const n = Math.ceil(-s); if (n !== bip) { bip = n; parla(NUM[n]); suono('tic'); } } else if (bip !== -9) { bip = -9; parla('Via'); suono('ok'); } }
    const d = $('.g-dove span', el), x = `Restano circa ${durata(m.stima())}`; if (d.textContent !== x) d.textContent = x;
  }
  requestAnimationFrame(function giro(q) { if (!vivo) return; requestAnimationFrame(giro); const dt = prima ? Math.min(1800, (q - prima) / 1000) : 0; prima = q; if (!blocco) m.avanza(dt); interfaccia(); annuncia(); pittura(q); if (q - ultimo > 5000) persisti(); });

  const conFoglio = f => { blocco++; zitto(); f(() => { blocco--; sig = ''; }); };
  const dopo = () => { persisti(); if (m.fine) { suono('vince'); parla('Seduta finita. Bel lavoro.'); chiudi(true); } };
  const video = () => conFoglio(l => { const b = m.blocco, s = m.serie; apriVideoCampo(b.es, { piede: s.p === 's' ? 's' : 'd', lv: lv(), finta: b.finta }, { onVista: q => { if (q === 'voce') cambiaVoce(); else vista('c-' + b.es); }, onclose: () => { visti.add(b.es); l(); } }); });
  function dolore() {
    conFoglio(l => {
      const d = foglio('Fermati', `<p class="forte">Fermati se fa male inguine, coscia, ginocchio o caviglia. Se il dolore resta, parlane con un adulto e con il medico.</p><div class="allerta grande">${ico('avviso')}<div><b>Capogiri o dolore al petto?</b><p>Fermati e chiedi subito aiuto. Se non passa, svieni o respiri male, chiama il <a href="tel:112">112</a>.</p></div></div><div class="pila"><button class="bott pericolo" data-f="testa">Ho preso una botta alla testa</button><button class="bott primo" data-f="termina">Termina e salva</button><button class="bott" data-f="salta">Salta questo esercizio</button><button class="bott" data-chiudi>È passato, torna alla seduta in pausa</button></div>`, { onclose: () => { l(); if (vivo) m.pausa = true; } });
      d.addEventListener('click', ev => { const f = ev.target.closest('[data-f]')?.dataset.f; if (!f) return; if (f === 'termina') { d.close(); chiudi(false, true); } if (f === 'salta') { m.saltaBlocco(); d.close(); dopo(); } if (f === 'testa') { d.close(); chiudi(false, true, true); } });
    });
  }
  function cambia() {
    const b = m.blocco; if (b.riscalda) { conFoglio(l => foglio('Cambia esercizio', '<p class="testo">Questi tiri facili preparano la gamba: servono prima degli altri tiri. Puoi saltarli solo se salti anche i tiri.</p><button class="bott primo" data-chiudi>Ho capito</button>', { onclose: l })); return; }
    const alt = alternative({ blocchi: m.blocchi.filter(x => x.es), cfg: m.seduta.cfg }, b, m.seduta.limiti);
    conFoglio(l => {
      const d = foglio('Cambia esercizio', `<p class="testo">Restano validi i limiti di oggi: i tiri già fatti contano.</p><div class="elenco">${alt.map(k => `<button data-k="${k}"><b>${h(E[k].nome)}</b></button>`).join('')}<button data-k="">Salta questo esercizio</button></div>`, { onclose: l });
      d.addEventListener('click', ev => { const k = ev.target.closest('[data-k]')?.dataset.k; if (k === undefined) return; if (k && !m.cambia(k, proponi)) { d.close(); setTimeout(() => conFoglio(l2 => foglio('Limite raggiunto', '<p class="testo">Oggi hai già tutti i tiri previsti. Scegli di saltare l’esercizio oppure continua con questo.</p><button class="bott primo" data-chiudi>Ho capito</button>', { onclose: l2 })), 30); return; } if (!k) m.saltaBlocco(); d.close(); dopo(); });
    });
  }
  el.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x || !vivo) return; sblocca(); const a = x.dataset.a, r = m.riga;
    if (a === 'dolore') dolore(); else if (a === 'video') video(); else if (a === 'cambia') cambia(); else if (a === 'pausa') { m.pausa = !m.pausa; if (m.pausa) zitto(); }
    else if (a === 'fatto') { const s = m.passo.t === 'serie' && m.es.misura === 'slalom'; m.pausa = false; suono('ok'); zitto(); m.fatto(); if (s && meglio) m.riga.t = meglio; crono = null; dopo(); }
    else if (a === 'annulla') { zitto(); m.annulla(); detto = ''; persisti(); } else if (a === 'piu') { const n = m.piu(); parla(NUM[n] || String(n), 1.1); if (n === m.serie.n) suono('fine'); }
    else if (a === 'crono') { if (crono === null) { crono = performance.now() + 3999; bip = -1; } else { const s = (performance.now() - crono) / 1000; if (s > 1) { const v = Math.round(s * 10) / 10; meglio = meglio ? Math.min(meglio, v) : v; m.piu(); } crono = null; suono('ok'); } }
    else if (a === 'esci') conFoglio(async l => { const ok = await conferma('Uscire dalla seduta?', 'Resta salvata: puoi riprenderla oggi dallo stesso punto.', 'Esci e riprendi dopo', { no: 'Continua ad allenarti' }); if (ok) { persisti(); smonta(); el.remove(); esci(); } else l(); });
    else if (r && ['esito'].includes(m.passo.t)) {
      if (x.dataset.ok) r.ok = r.ok === +x.dataset.ok ? null : +x.dataset.ok; if (x.dataset.tocchi) r.tocchi = +x.dataset.tocchi; if (x.dataset.gamba) r.gamba = x.dataset.gamba;
      if (x.dataset.n) { r.n = Math.max(1, Math.min(r.max, r.n + +x.dataset.n)); if (r.ok > r.n) r.ok = r.n; } if (x.dataset.t) r.t = Math.max(3, Math.min(120, (r.t ?? 15) + (r.t === null ? 0 : +x.dataset.t))); persisti();
    }
    sig = '';
  });
  sblocca(); accendi(); persisti(); return m;
}
