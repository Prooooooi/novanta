// Video spiegazione di un esercizio, con comandi.
import { ESERCIZI } from './dati.js';
import { ANIM, FRONTE } from './animazioni.js';
import { copione, durataCopione, scenaCopione, dipingiSpiegazione, montaClip } from './palco.js';
import { parla, zitto, haVoce, opz, sblocca } from './voce.js';
import { foglio, ico, h, $ } from './util.js';

export function apriSpiegazione(es, { extra = '', onVista, onclose } = {}) {
  const e = ESERCIZI[es], c = copione(es), D = durataCopione(c); let t = 0, va = true, vel = 1, fronte = false, detta = -1, prima = 0, vivo = true, vista = false;
  sblocca();
  const d = foglio(e.nome, `<div class="palco grande"><canvas></canvas><span class="etichetta-scena"></span></div>
    <div class="sottotitolo" aria-live="off"></div><div class="barra" aria-hidden="true"><i></i></div>
    <div class="comandi"><button class="tondo" data-a="riavvolgi" aria-label="Riavvolgi">${ico('riavvolgi')}</button><button class="tondo primo" data-a="play" aria-label="Pausa">${ico('pausa')}</button><button class="tondo testo-b" data-a="vel" aria-label="Velocità">1x</button>${FRONTE.has(e.anim) ? `<button class="tondo" data-a="vista" aria-label="Cambia vista">${ico('vista')}</button>` : ''}<button class="tondo" data-a="voce" aria-label="Voce" aria-pressed="${opz.voce}">${ico(opz.voce ? 'voce' : 'muto')}</button></div>
    ${haVoce() ? '' : '<p class="nota">Su questo telefono non trovo una voce italiana: segui i testi.</p>'}
    <div class="testi"><h3>Come si fa</h3><p>${h(e.come)}</p>${e.avviso ? `<p class="allerta">${ico('avviso')}<span>${h(e.avviso)}</span></p>` : ''}${e.facile ? `<h3>${e.facile.etichetta ? 'Alternativa' : 'Più facile'}</h3><p>${h(e.facile.testo)}</p>` : ''}${e.difficile ? `<h3>Più difficile, settimane 6-7</h3><p>${h(e.difficile)}</p>` : ''}${extra}</div>`,
    { classe: 'alto', onclose: () => { vivo = false; zitto(); clip.togli(); onclose?.(); } });
  const cv = $('canvas', d), clip = montaClip($('.palco', d), es), B = a => $(`[data-a=${a}]`, d);
  const stato = () => { B('play').innerHTML = ico(va ? 'pausa' : 'play'); B('play').setAttribute('aria-label', va ? 'Pausa' : 'Play'); clip.ferma(!va); if (!va) zitto(); };
  d.addEventListener('click', ev => {
    const a = ev.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'play') { if (t >= D) { t = 0; } va = !va; detta = -1; stato(); }
    if (a === 'riavvolgi') { t = 0; detta = -1; va = true; stato(); }
    if (a === 'vel') { vel = vel === 1 ? .5 : 1; B('vel').textContent = vel === 1 ? '1x' : '0,5x'; clip.velocita(vel); detta = -1; }
    if (a === 'vista') { fronte = !fronte; B('vista').setAttribute('aria-pressed', fronte); }
    if (a === 'voce') { opz.voce = !opz.voce; B('voce').innerHTML = ico(opz.voce ? 'voce' : 'muto'); B('voce').setAttribute('aria-pressed', opz.voce); if (!opz.voce) zitto(); else detta = -1; onVista?.('voce'); }
  });
  const nascosta = () => { if (document.hidden && va) { va = false; stato(); } }; document.addEventListener('visibilitychange', nascosta);
  requestAnimationFrame(function giro(q) {
    if (!vivo) { document.removeEventListener('visibilitychange', nascosta); return; } requestAnimationFrame(giro);
    const dt = Math.min(.2, prima ? (q - prima) / 1000 : 0); prima = q; if (va) t = Math.min(D, t + dt * vel);
    const s = scenaCopione(c, Math.min(t, D - .01)), n = c.indexOf(s); dipingiSpiegazione(cv, es, Math.min(t, D - .01), fronte ? 75 : undefined);
    if (n !== detta) { const muto = !va; detta = n; const et = $('.etichetta-scena', d); et.textContent = s.titolo; et.classList.toggle('err', s.tipo === 'errore'); $('.sottotitolo', d).textContent = s.testo; if (!muto && t < D) parla(s.testo, vel === 1 ? 1 : .7); }
    $('.barra i', d).style.transform = `scaleX(${t / D})`;
    if (t >= D && va) { va = false; stato(); if (!vista) { vista = true; onVista?.('vista'); } }
  });
  return d;
}
