// Schermata Campo: scelta della giornata, sedute pronte o libere, anteprima, progressi.
import { ESERCIZI_CAMPO as E, PRONTE, TEMI, FINTE, PIEDE, MATERIALE, PRIMA_DI_INIZIARE, schemaDi, scrivi } from './campo-dati.js';
import { GIORNATE, regole, crea, conta, alternative, sostituisci, togli, sposta, puoSpostare, rientra, propostaDi, fintaDiOggi, perPiede, campoDel, CampoMotore, MAX_CIN } from './campo-motore.js';
import { disegnaSchema, preparaTela } from './campo-schema.js';
import { apriVideoCampo } from './campo-video.js';
import { apriCampo, nomePiede } from './campo-gara.js';
import { giornoDi } from './programma.js';
import { lunga, corta, durata, mmss } from './tempo.js';
import { h, $, ico, foglio, conferma, avviso, passoN, attivaContatori } from './util.js';

// x = ciò che serve dall'app: d(), oggi(), salva(), disegna(), testata(), note(), voce(), vista(), inizio(), fine()
export function creaCampo(x) {
  let modo = 'pronte', giorno = null, delGiorno = '', insieme = false, piedeVideo = 'd';
  const C = () => x.d().campo, stato = () => { if (delGiorno !== x.oggi()) { delGiorno = x.oggi(); giorno = C().giorni[x.oggi()] || 'normale'; insieme = false; } return regole(x.d(), x.oggi(), { giorno, insieme }); };
  const grp = (nome, k, voci, val) => `<div class="gruppo" role="group" aria-label="${nome}">${voci.map(([v, t]) => `<button data-a="campo-${k}" data-v="${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;
  const sw = (k, n, s = '') => `<label class="interr"><span>${n}${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" role="switch" data-campo="${k}" ${C().opz[k] ? 'checked' : ''}></label>`;
  const tempi = r => [30, 45, 60, 90].filter(m => m <= r.min).concat([30, 45, 60, 90].includes(r.min) ? [] : [r.min]).sort((a, b) => a - b), minuti = r => Math.min(C().opz.minuti, r.min);
  const cosa = o => [o.porta && 'porta', o.muro && 'muro', o.cin ? `${o.cin} cinesini` : 'niente cinesini'].filter(Boolean).join(', ');

  function vista() {
    const r = stato(), o = C().opz, corso = C().corso, G = giornoDi(x.d(), x.oggi()), fatto = campoDel(x.d(), x.oggi()); let c = '';
    if (corso && corso.data !== x.oggi()) c = `<section class="blocco"><p class="occhiello">Campo di ${h(lunga(corso.data))}</p><h2 class="maxi">Lasciato a metà</h2><p class="testo">Hai registrato ${corso.righe.length} serie. Vuoi tenerle?</p><div class="pila"><button class="bott primo" data-a="campo-vecchia-si">Salva quello che ho fatto</button><button class="bott" data-a="campo-vecchia-no">Elimina</button></div></section>`;
    else if (corso) c = `<section class="blocco"><p class="occhiello">In corso, serie registrate: ${corso.righe.length}</p><h2 class="maxi">${h(corso.seduta.nome)}</h2><button class="bott primo grande" data-a="campo-riprendi">Riprendi la seduta</button></section>`;
    else if (fatto) c = `<section class="blocco"><p class="occhiello fatto">${ico('spunta')}Campo fatto</p><h2 class="maxi">${h(fatto.nome)}</h2><p class="testo">${durata(fatto.durata)}${fatto.tiri ? `, ${fatto.tiri} tiri` : ''}. Ora recupera.</p><button class="bott" data-a="campo-apri" data-id="${fatto.id}">Rivedi la seduta</button></section>`;
    else {
      c = `<h2 class="sez">Che giornata è?</h2><div class="scelte" role="group" aria-label="Che giornata è">${GIORNATE.map(([k, t]) => `<button data-a="campo-giorno" data-v="${k}" aria-pressed="${k === giorno}">${t}</button>`).join('')}</div>`;
      if (r.blocco) c += `<section class="blocco"><p class="allerta ferma">${ico('avviso')}<span>${h(r.blocco)}</span></p></section>`;
      else {
        if (['A', 'B'].includes(G.seduta) && !(r.insieme && !insieme)) c += grp('Campo e scheda', 'insieme', [['no', `Al posto della ${G.seduta}`], ['si', `Anche la ${G.seduta}, 30 min`]], insieme ? 'si' : 'no');
        c += r.avvisi.map(t => `<p class="allerta">${ico('avviso')}<span>${h(t)}</span></p>`).join('');
        c += `<h2 class="sez">Tempo</h2>${grp('Tempo', 'minuti', tempi(r).map(m => [m, `${m} min`]), minuti(r))}
        <details class="cosa"><summary>Cosa c’è oggi<small>${cosa(o)}</small></summary>${sw('porta', 'Porta')}${sw('muro', 'Muro')}${sw('recinzione', 'Recinzione dietro la porta', 'Senza rete recuperi prima il pallone')}<div class="attr"><span>Cinesini</span>${passoN('cin', o.cin, { max: MAX_CIN, nome: 'Cinesini' })}</div><p class="nota sin">Piede da far crescere</p>${grp('Piede da far crescere', 'debole', [['', 'Nessuno'], ['sinistro', 'Sinistro'], ['destro', 'Destro']], o.debole || '')}<p class="nota sin">Parti da questo piede, quando sei fresco.</p></details>
        ${o.porta && !o.recinzione ? '<p class="nota sin">Se una porta ha la recinzione dietro, usa quella: recuperi prima il pallone.</p>' : ''}
        ${grp('Come inizi', 'modo', [['pronte', 'Sedute pronte'], ['io', 'Scelgo io']], modo)}`;
        if (modo === 'pronte') c += `<div class="elenco pronte">${Object.entries(PRONTE).map(([k, p]) => `<button data-a="campo-pronta" data-v="${k}"><div><b>${p.nome}</b><span>${p.testo}</span></div>${ico('avanti', 'fr')}</button>`).join('')}</div>`;
        else c += `<h2 class="sez">Cosa alleni</h2><div class="scelte" role="group" aria-label="Cosa alleni">${TEMI.map(([k, t]) => `<button data-a="campo-tema" data-v="${k}" aria-pressed="${o.temi.includes(k)}">${t}</button>`).join('')}</div><h2 class="sez">Piede</h2>${grp('Piede', 'piede', [['entrambi', 'Entrambi'], ['destro', 'Destro'], ['sinistro', 'Sinistro']], o.piede)}<button class="bott primo grande" data-a="campo-crea" ${o.temi.length ? '' : 'disabled'}>${o.temi.length ? 'Crea la seduta' : 'Scegli almeno una voce'}</button>`;
      }
    }
    return `${x.testata('Campo', 'Da solo, con un pallone')}<button class="riga tocca salute" data-a="note">${ico('avviso')}<div><b>Controlla le tue note di salute</b><small>${x.d().note ? 'Restano solo su questo telefono' : 'Sono vuote: toccale per scriverle'}</small></div>${ico('avanti', 'fr')}</button>${c}
    <details><summary>Tutti gli esercizi</summary>${grp('Piede nei video', 'pv', [['d', 'Destro'], ['s', 'Sinistro']], piedeVideo)}<div class="lista">${Object.entries(E).map(([k, e]) => `<button class="es" data-a="campo-es" data-v="${k}"><canvas class="mini" data-schema="${k}" aria-hidden="true"></canvas><div><b>${e.nome}</b><small>${h(scrivi(e.punto, piedeVideo))}</small></div>${ico('avanti', 'fr')}</button>`).join('')}</div></details>
    <details><summary>Sicurezza in campo</summary><ul>${PRIMA_DI_INIZIARE.map(t => `<li>${t}</li>`).join('')}<li>Se svieni, vomiti, sei confuso o il mal di testa peggiora, chiama il 112.</li><li>Il campo è facoltativo: se non lo fai, la serie di giorni continua.</li></ul></details>`;
  }
  function dopoDisegno(app) { const o = new IntersectionObserver(v => { for (const q of v) if (q.isIntersecting) { const t = preparaTela(q.target); if (t) { t.c.save(); const z = .3; t.c.scale(z, z); disegnaSchema(t.c, { x: 0, y: 0, w: t.area.w / z, h: t.area.h / z }, schemaDi(q.target.dataset.schema, { piede: piedeVideo }), { quote: false }); t.c.restore(); } o.unobserve(q.target); } }); app.querySelectorAll('[data-schema]').forEach(c => o.observe(c)); }

  /* ---------- anteprima ---------- */
  const righeSerie = b => {
    if (b.serie[0].tempo) return b.serie.map(s => `${nomePiede(s.p)} ${mmss(s.tempo)} min`).join(', '); const g = {}; for (const s of b.serie) { const k = s.et || nomePiede(s.p) || 'In tutto'; (g[k] ||= []).push(s.n); }
    const v = Object.entries(g).map(([k, n]) => [k, n.length > 1 ? `${n.length} x ${n[0]}` : `${n[0]}`]), p = v.filter(q => ['Destro', 'Sinistro'].includes(q[0])), u = E[b.es].misura === 'slalom' ? ' giri' : ''; if (p.length === 2 && p[0][1] === p[1][1]) return [`${p[0][1]}${u} per piede`, ...v.filter(q => !p.includes(q)).map(q => `${q[0]} ${q[1]}`)].join(', '); return v.map(q => `${q[0]} ${q[1]}${u}`).join(', ');
  };
  function anteprima(extra) {
    const r = stato(); if (r.blocco) return; const o = C().opz, cfg = { ...o, ...extra, minuti: minuti(r), finta: fintaDiOggi(x.d()), livelli: C().livelli }; let s = crea(cfg, r), su = 0;
    const f = foglio(s.nome, '<div data-c></div>', { classe: 'alto' }), box = $('[data-c]', f);
    const mostra = () => {
      const n = conta(s.blocchi), min = Math.round(s.secondi / 60), corto = s.minuti - min >= 8;
      box.innerHTML = !s.blocchi.length ? `<p class="testo">Con questo materiale e questi limiti non c’è niente da montare. Cambia il tempo, il materiale o la seduta.</p>${persi()}<button class="bott primo" data-chiudi>Torna alle scelte</button>` : `<dl class="numeri"><div><dt>Durata, circa</dt><dd>${min}<small> min</small></dd></div><div><dt>Tiri e cross</dt><dd>${n.tiri}<small> max ${s.limiti.tiri}</small></dd></div><div><dt>Esercizi</dt><dd>${s.blocchi.length}</dd></div></dl>
      ${corto ? `<p class="nota sin">Per queste scelte bastano ${min} minuti: non serve allungare.</p>` : ''}${n.tiri ? `<p class="nota sin">Conto ${s.cfg.recinzione ? 30 : 45} secondi a tiro, con il recupero del pallone.</p>` : ''}
      <p class="fissa">Riscaldamento, 10 minuti</p><ol class="piano">${s.blocchi.map((b, i) => { const e = E[b.es], p = !b.riscalda && propostaDi(x.d(), b.es), F = b.finta && FINTE.find(q => q.id === b.finta); return `<li><button class="p-nome" data-p="video" data-i="${i}"><b>${e.nome}${F ? `: ${F.nome.toLowerCase()}` : ''}</b><span>${righeSerie(b)}</span>${b.lv ? `<small>Versione: ${e.livelli[b.lv - 1].testo.toLowerCase()}</small>` : ''}${s.limiti.leggera && e.tiro ? '<small>Al 50%, senza forza</small>' : ''}</button>
        <div class="p-az"><button data-p="su" data-i="${i}" aria-label="Sposta su: ${e.nome}" ${puoSpostare(s, i, -1) ? '' : 'disabled'}>${ico('su')}</button><button data-p="giu" data-i="${i}" aria-label="Sposta giù: ${e.nome}" ${puoSpostare(s, i, 1) ? '' : 'disabled'}>${ico('giu')}</button><button data-p="cambia" data-i="${i}" aria-label="Cambia: ${e.nome}" ${b.riscalda ? 'disabled' : ''}>${ico('cambia')}</button><button data-p="togli" data-i="${i}" aria-label="Togli: ${e.nome}" ${b.riscalda ? 'disabled' : ''}>${ico('chiudi')}</button></div>
        ${p ? `<div class="p-prop"><span>Più di 7 su 10 in due sedute. Prova: ${p.testo.toLowerCase()}.</span><button class="scelta" data-p="lv" data-i="${i}" data-lv="${p.lv}">Prova</button></div>` : b.lv ? `<div class="p-prop"><span>Troppo difficile?</span><button class="scelta" data-p="lv" data-i="${i}" data-lv="${b.lv - 1}">Torna indietro</button></div>` : ''}</li>`; }).join('')}</ol><p class="fissa">Defaticamento, 5 minuti</p>${persi()}<button class="bott primo grande" data-p="via">Prepara la borsa</button>`;
      $('.foglio-corpo', f).scrollTop = su;
    };
    const persi = () => s.esclusi.length ? `<details><summary>Esercizi lasciati fuori</summary><ul>${s.esclusi.map(q => `<li>${E[q.es].nome}: ${q.motivo}</li>`).join('')}</ul></details>` : '';
    f.addEventListener('click', ev => {
      const b = ev.target.closest('[data-p]'); if (!b) return; const a = b.dataset.p, i = +b.dataset.i, B = s.blocchi[i]; su = $('.foglio-corpo', f).scrollTop;
      if (a === 'su') sposta(s, i, -1); if (a === 'giu') sposta(s, i, 1); if (a === 'togli') togli(s, i);
      if (a === 'video') { video(B.es, { piede: B.serie[0].p === 's' ? 's' : 'd', lv: B.lv, finta: B.finta }); return; }
      if (a === 'lv') { C().livelli[B.es] = +b.dataset.lv; s.cfg.livelli = C().livelli; B.lv = +b.dataset.lv; rientra(s); x.salva(); }
      if (a === 'cambia') { const alt = alternative(s, B, r), g = foglio('Cambia esercizio', alt.length || E[B.es].finte ? `<div class="elenco">${E[B.es].finte ? FINTE.filter(q => q.id !== B.finta).map(q => `<button data-f="${q.id}"><b>${q.nome}</b><span>Altra finta</span></button>`).join('') : ''}${alt.map(k => `<button data-k="${k}"><b>${E[k].nome}</b></button>`).join('')}</div>` : '<p class="testo">Con il materiale e i limiti di oggi non ci sono altri esercizi simili.</p>'); g.addEventListener('click', e2 => { const k = e2.target.closest('[data-k]')?.dataset.k, q = e2.target.closest('[data-f]')?.dataset.f; if (k) sostituisci(s, i, k, fintaDiOggi(x.d())); if (q) B.finta = q; if (k || q) { g.close(); mostra(); } }); return; }
      if (a === 'via') { f.close(); borsa(s, r); return; } mostra();
    }); mostra();
  }
  const video = (es, v) => { x.voce(); apriVideoCampo(es, v, { onVista: q => q === 'voce' ? x.voceCambiata() : x.vista('c-' + es) }); };
  function borsa(s, r) {
    const n = Math.max(0, ...s.blocchi.map(b => schemaDi(b.es, { lv: b.lv }).gruppi.reduce((t, g) => t + g.c.length, 0)));
    const f = foglio('Prima di uscire', `<h3>Nella borsa</h3><div class="borsa">${MATERIALE.map((m, i) => `<label><input type="checkbox"><span>${m}${i === 1 ? `: ne bastano ${n}` : ''}</span></label>`).join('')}</div><h3>Prima di iniziare</h3><ul class="punti">${PRIMA_DI_INIZIARE.map(t => `<li>${t}</li>`).join('')}</ul><button class="link sin" data-n>Controlla le tue note di salute</button><div class="borsa"><label><input type="checkbox" data-ad><span><b>Ho detto a un adulto dove sono e quando torno</b></span></label></div><button class="bott primo grande" data-v disabled>Inizia il riscaldamento</button>`, { classe: 'alto' });
    f.addEventListener('change', () => { $('[data-v]', f).disabled = !$('[data-ad]', f).checked; });
    f.addEventListener('click', e => { if (e.target.closest('[data-n]')) x.note(); if (!e.target.closest('[data-v]') || $('[data-v]', f).disabled) return; f.close(); const q = regole(x.d(), x.oggi(), { giorno, insieme }); if (q.blocco) { avviso(q.blocco); x.disegna(); return; } if (['saltato', 'vacanza'].includes(giorno)) C().giorni[x.oggi()] = giorno; gara({ data: x.oggi(), giorno, sostituisce: q.sostituisce, insieme: q.insieme, seduta: s }); });
  }
  function gara(config, corso) {
    x.voce(); x.inizio(); apriCampo({ config, corso, proponi: fintaDiOggi(x.d()), vista: x.vista, cambiaVoce: x.voceCambiata, salvaCorso: c => { C().corso = c; x.salva(); }, esci: () => x.fine(),
      fine: (s, botta) => {
        C().corso = null; if (botta) C().botta = x.adesso(); if (s.righe.length) C().sedute.push({ id: x.uid(), ...s }); const premi = x.fine();
        if (botta) foglio('Per oggi basta', `<p class="forte">Smetti subito e avvisa un adulto. Fatti vedere da un medico prima di riprendere. Oggi non riprendere.</p><div class="allerta grande">${ico('avviso')}<div><b>Chiama il <a href="tel:112">112</a> se</b><p>svieni, vomiti, sei confuso o il mal di testa peggiora. Non restare da solo.</p></div></div><button class="bott primo" data-chiudi>Ho capito</button>`, { classe: 'alto' });
        else if (s.righe.length) foglio(s.completa ? 'Campo finito' : 'Campo salvato', `<div class="fischio">${ico('spunta')}</div>${tabella(s)}${x.premiHtml(premi)}<p class="nota sin">Bevi, mangia qualcosa e riposa.</p><button class="bott primo" data-chiudi>Fatto</button>`, { classe: 'alto fine' }); else avviso('Nessuna serie registrata: non ho salvato la seduta.');
      } });
  }
  function tabella(s) {
    const g = {}; for (const r of s.righe) { const k = r.es + (r.p || ''); const q = g[k] ||= { es: r.es, p: r.p, n: 0, ok: 0, m: 0, u: r.u, t: null, toc: null, gamba: null }; q.n += r.n; if (r.ok !== null) { q.ok += r.ok; q.m += r.n; } if (r.t !== null) q.t = Math.min(q.t ?? 999, r.t); if (r.tocchi !== null) q.toc = (q.toc || 0) + r.tocchi; if (r.gamba) q.gamba = r.gamba; }
    return `<table class="tab"><tbody>${Object.values(g).map(q => `<tr><th>${E[q.es].nome}<br><small>${[nomePiede(q.p), q.gamba && `gamba: ${{ si: 'sì', avolte: 'a volte', no: 'no' }[q.gamba]}`].filter(Boolean).join(', ')}</small></th><td>${q.m ? `<b>${q.ok}</b> su ${q.m}` : q.u === 's' ? durata(q.n) : `${q.n}`}${q.t !== null ? `<br><small>${String(q.t).replace('.', ',')} s</small>` : ''}${q.toc !== null ? `<br><small>${q.toc} toccati</small>` : ''}</td></tr>`).join('')}</tbody></table>`;
  }
  function apri(id) {
    const s = C().sedute.find(q => q.id === id); if (!s) return; const f = foglio(s.nome, `<p class="testo">${h(lunga(s.data))}. ${durata(s.durata)}${s.tiri ? `, ${s.tiri} tiri` : ''}.</p>${tabella(s)}<button class="bott pericolo" data-x>Elimina la seduta</button>`, { classe: 'alto' });
    $('[data-x]', f).onclick = async () => { if (await conferma('Eliminare la seduta?', 'Sparisce dallo storico e dai progressi.', 'Elimina', { pericolo: true })) { C().sedute = C().sedute.filter(q => q !== s); x.salva(); f.close(); x.disegna(); } };
  }

  /* ---------- progressi ---------- */
  function linee(es) {
    const V = [['d', perPiede(x.d(), es, 'd')], ['s', perPiede(x.d(), es, 's')]].filter(v => v[1].length); if (!V.length) return ''; const date = [...new Set(V.flatMap(v => v[1].map(p => p.data)))].sort(), W = 326, H = 124, X = i => date.length === 1 ? 140 : 14 + i * 232 / (date.length - 1), Y = v => 12 + (H - 38) * (1 - v), pc = p => Math.round(p.ok / p.n * 10), fin = V.map(([p, l]) => ({ p, y: Y(l.at(-1).ok / l.at(-1).n) })); if (fin.length === 2 && Math.abs(fin[0].y - fin[1].y) < 17) { const c = (fin[0].y + fin[1].y) / 2, su = fin[0].y <= fin[1].y ? 1 : -1; fin[0].y = c - 9 * su; fin[1].y = c + 9 * su; }
    return `<figure><figcaption><b>${E[es].nome}</b><span>su 10</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E[es].nome}. ${V.map(([p, l]) => `${nomePiede(p)}: ${l.map(q => `${corta(q.data)} ${pc(q)} su 10`).join(', ')}`).join('. ')}"><path class="base" d="M0 ${Y(0)}H${W}"/>${V.map(([p, l], n) => `<g class="piede-${p}">${l.length > 1 ? `<path class="serie" d="${l.map((q, i) => `${i ? 'L' : 'M'}${X(date.indexOf(q.data)).toFixed(1)} ${Y(q.ok / q.n).toFixed(1)}`).join('')}"/>` : ''}${l.map(q => `<circle class="punto" cx="${X(date.indexOf(q.data))}" cy="${Y(q.ok / q.n)}" r="4.500"><title>${corta(q.data)}: ${q.ok} su ${q.n}</title></circle>`).join('')}<text class="fin" x="${X(date.indexOf(l.at(-1).data)) + 11 > 250 ? 257 : X(date.length - 1) + 11}" y="${fin[n].y + 5}">${PIEDE[p]} ${pc(l.at(-1))}</text></g>`).join('')}<text class="dt" x="26" y="${H - 6}">${date.length > 1 ? corta(date[0]).replace(/ \d{4}$/, '') : ''}</text><text class="dt" x="${date.length > 1 ? 236 : 140}" y="${H - 6}">${corta(date.at(-1)).replace(/ \d{4}$/, '')}</text></svg></figure>`;
  }
  function progressi() {
    const S = [...C().sedute].sort((a, b) => a.data < b.data ? 1 : -1); if (!S.length) return '<h2 class="sez">Campo</h2><p class="testo">Dopo la prima seduta trovi qui centri, controllo e slalom, con destro e sinistro.</p>';
    const G = Object.keys(E).map(linee).filter(Boolean), gam = [...S].reverse().map(s => ({ data: s.data, r: s.righe.filter(q => q.gamba).map(q => q.gamba) })).filter(q => q.r.length).slice(-12), voto = r => r.every(q => q === 'si') ? 'si' : r.every(q => q === 'no') ? 'no' : 'avolte';
    const sl = [...S].reverse().flatMap(s => { const r = s.righe.filter(q => q.es === 'slalom'); const t = r.filter(q => q.t !== null).map(q => q.t), k = r.filter(q => q.tocchi !== null); return t.length || k.length ? [{ data: s.data, t: t.length ? Math.min(...t) : null, toc: k.length ? k.reduce((a, q) => a + q.tocchi, 0) : null }] : []; });
    return `<h2 class="sez">Campo</h2>${gam.length ? `<figure><figcaption><b>La gamba ha accompagnato?</b></figcaption><div class="gambe">${gam.map(q => { const v = voto(q.r); return `<div class="${v}"><i></i><span>${{ si: 'Sì', avolte: 'A volte', no: 'No' }[v]}</span><small>${corta(q.data).replace(/ \d{4}$/, '')}</small></div>`; }).join('')}</div></figure>` : ''}${G.length ? `<div class="grafici sopra">${G.join('')}</div>` : ''}
    ${sl.length ? `<table class="tab"><thead><tr><th>Slalom</th><td>Giro migliore</td><td>Toccati</td></tr></thead><tbody>${sl.slice(-6).reverse().map(q => `<tr><th>${corta(q.data)}</th><td>${q.t === null ? '' : String(q.t).replace('.', ',') + ' s'}</td><td>${q.toc ?? ''}</td></tr>`).join('')}</tbody></table>` : ''}<div class="elenco">${S.map(s => `<button data-a="campo-apri" data-id="${s.id}"><b>${h(s.nome)}</b><span>${corta(s.data)}, ${durata(s.durata)}</span></button>`).join('')}</div>`;
  }
  // Riquadro per la schermata Oggi: solo quando il campo cambia la giornata.
  function perOggi() {
    const k = x.oggi(), G = giornoDi(x.d(), k), c = C().corso, s = campoDel(x.d(), k); if (C().botta === k) return `<section class="blocco"><p class="occhiello">Oggi stop</p><h2 class="maxi">Botta alla testa</h2><p class="testo">Non riprendere oggi. Fatti vedere da un medico prima di allenarti di nuovo.</p><p class="allerta">${ico('avviso')}<span>Se svieni, vomiti, sei confuso o il mal di testa peggiora, chiama il <a href="tel:112">112</a>.</span></p></section>`;
    if (c && c.data === k) return `<section class="blocco"><p class="occhiello">Campo in corso</p><h2 class="maxi">${h(c.seduta.nome)}</h2><button class="bott primo" data-a="campo-riprendi">Riprendi la seduta</button></section>`;
    if (s?.sostituisce && G.seduta) return `<section class="blocco"><p class="occhiello fatto">${ico('spunta')}Campo fatto</p><h2 class="maxi">${h(s.nome)}</h2><p class="testo">${s.sostituisce === 'C' ? 'La seduta C è rimandata a sabato prossimo.' : `Ha preso il posto della seduta ${s.sostituisce}.`} Ora recupera.</p><button class="bott" data-a="campo-apri" data-id="${s.id}">Rivedi la seduta</button></section>`; return '';
  }
  function azione(a, b) {
    const o = C().opz, v = b.dataset.v, set = f => { f(); x.salva(); x.disegna(); };
    ({ 'campo-giorno': () => set(() => { stato(); giorno = v; if (['saltato', 'vacanza'].includes(v)) C().giorni[x.oggi()] = v; else delete C().giorni[x.oggi()]; }), 'campo-insieme': () => { insieme = v === 'si'; x.disegna(); }, 'campo-minuti': () => set(() => { const m = +v; o.minuti = [30, 45, 60, 90].includes(m) ? m : 45; }), 'campo-debole': () => set(() => { o.debole = v || null; }), 'campo-modo': () => { modo = v; x.disegna(); }, 'campo-piede': () => set(() => { o.piede = v; }), 'campo-tema': () => set(() => { o.temi = o.temi.includes(v) ? o.temi.filter(t => t !== v) : [...o.temi, v]; }),
      'campo-pronta': () => anteprima({ modo: 'pronta', pronta: v }), 'campo-crea': () => anteprima({ modo: 'temi' }), 'campo-pv': () => { piedeVideo = v; x.disegna(); }, 'campo-es': () => video(v, { piede: piedeVideo, finta: E[v].finte ? fintaDiOggi(x.d()) : null }), 'campo-apri': () => apri(b.dataset.id), 'campo-riprendi': () => gara(null, C().corso),
      'campo-vecchia-si': () => set(() => { const m = new CampoMotore(null, C().corso), r = m.risultato(false); C().corso = null; if (r.righe.length) C().sedute.push({ id: x.uid(), ...r }); }), 'campo-vecchia-no': () => set(() => { C().corso = null; }) })[a]?.();
  }
  const contatore = (k, v) => { if (k === 'cin') { C().opz.cin = v; x.salva(); const s = document.querySelector('.cosa summary small'); if (s) s.textContent = cosa(C().opz); } };
  const interruttore = e => { const k = e.target.dataset?.campo; if (!k) return; C().opz[k] = e.target.checked; x.salva(); const s = document.querySelector('.cosa summary small'); if (s) s.textContent = cosa(C().opz); };
  return { vista, dopoDisegno, azione, progressi, perOggi, contatore, interruttore };
}
