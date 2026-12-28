export const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (s, r = document) => r.querySelector(s);
const D = {
  oggi: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3.2 2"/>', scheda: '<path d="M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10"/>', pasti: '<path d="M7 3.5v7M4.5 3.5v4.2a2.5 2.5 0 0 0 5 0V3.5M7 10.5v10M17 3.5c-2 1.2-3 3.4-3 6.200v2.800h3m0-9v17"/>',
  progressi: '<path d="M4 19.500h16M6.500 16v-4M12 16V6M17.500 16V9.500"/>', ingranaggio: '<path d="M4 7.500h9M18 7.500h2M4 16.500h2M11 16.500h9"/><circle cx="15.500" cy="7.500" r="2.500"/><circle cx="8.500" cy="16.500" r="2.500"/>',
  campo: '<rect x="3.500" y="5" width="17" height="14" rx="1.500"/><path d="M12 5v14M3.500 9.500h3v5h-3M20.500 9.500h-3v5h3"/><circle cx="12" cy="12" r="2.300"/>', su: '<path d="M6 14.500L12 8.500l6 6"/>', giu: '<path d="M6 9.500l6 6 6-6"/>', cambia: '<path d="M4 9h13M13.500 5.500L17 9l-3.500 3.500M20 15.500H7M10.500 12L7 15.500 10.500 19"/>',
  spunta: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', chiudi: '<path d="M6 6l12 12M18 6L6 18"/>', avanti: '<path d="M9 5.500l6.500 6.500L9 18.500"/>', indietro: '<path d="M15 5.500L8.500 12l6.500 6.500"/>', play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', pausa: '<path d="M8.500 6v12M15.500 6v12" stroke-width="3"/>',
  salta: '<path d="M6 6v12l8.500-6z" fill="currentColor"/><path d="M18 6v12"/>', torna: '<path d="M18 6v12l-8.500-6z" fill="currentColor"/><path d="M6 6v12"/>', riavvolgi: '<path d="M5 12a7 7 0 1 0 2.300-5.200M5 4.500v4h4"/>', voce: '<path d="M4 10v4h3.500L12 18V6L7.500 10zM15.500 9.500a4 4 0 0 1 0 5M18 7a7.500 7.500 0 0 1 0 10"/>', muto: '<path d="M4 10v4h3.500L12 18V6L7.500 10zM16 10l4 4M20 10l-4 4"/>',
  vista: '<path d="M4 8.500V5.500A1.500 1.500 0 0 1 5.500 4h3M15.500 4h3A1.500 1.500 0 0 1 20 5.500v3M20 15.500v3a1.500 1.500 0 0 1-1.500 1.500h-3M8.500 20h-3A1.500 1.500 0 0 1 4 18.500v-3"/><circle cx="12" cy="9.500" r="1.800"/><path d="M8.500 16c.4-2 1.700-3 3.500-3s3.100 1 3.500 3"/>', altro: '<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3"/>', avviso: '<path d="M12 4.500l8.500 15h-17zM12 10v4.500M12 17h.01"/>', luna: '<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>', pallone: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8.500l3.300 2.400-1.300 3.900h-4l-1.300-3.900zM12 8.500V3.500M15.300 10.900l4.800-1.500M14 14.800l2.900 4M10 14.800l-2.900 4M8.700 10.900L3.900 9.400"/>', premio: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.300 4.500 3.700 4.500M16 5.500h3.500c0 3-1.300 4.500-3.700 4.500M12 13v4M8.500 20h7M10 17h4"/>', condividi: '<path d="M12 14V4M8.500 7L12 3.500 15.500 7M7 10.500H5.500v10h13v-10H17"/>'
};
export const ico = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${D[n]}</svg>`;

let ultimoAvviso = null;
// Foglio dal basso. Restituisce l'elemento; onclose viene chiamato una volta sola.
export function foglio(titolo, corpo, { onclose, classe = '' } = {}) {
  const d = document.createElement('dialog'); d.className = 'foglio ' + classe; d.setAttribute('aria-label', titolo);
  d.innerHTML = `<div class="foglio-testa"><h2>${h(titolo)}</h2><button class="tondo" data-chiudi aria-label="Chiudi">${ico('chiudi')}</button></div><div class="foglio-corpo">${corpo}</div>`;
  document.body.append(d); d.addEventListener('close', () => { d.remove(); onclose?.(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-chiudi]')) d.close(); });
  d.showModal(); d.querySelector('.foglio-corpo').scrollTop = 0; return d;
}
export const conferma = (titolo, testo, si, { pericolo = false, no = 'Annulla' } = {}) => new Promise(ok => {
  let r = false; const d = foglio(titolo, `<p class="testo">${h(testo)}</p><div class="pila"><button class="bott ${pericolo ? 'pericolo' : 'primo'}" data-si>${h(si)}</button><button class="bott" data-chiudi>${h(no)}</button></div>`, { onclose: () => ok(r) });
  $('[data-si]', d).onclick = () => { r = true; d.close(); };
});
// Il messaggio va dentro il foglio aperto più in alto, altrimenti resterebbe coperto.
export function avviso(t) { ultimoAvviso?.remove(); const e = document.createElement('div'); e.className = 'avviso'; e.setAttribute('role', 'status'); ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).append(e); ultimoAvviso = e; requestAnimationFrame(() => { e.textContent = t; e.classList.add('su'); }); setTimeout(() => { e.classList.remove('su'); setTimeout(() => e.remove(), 250); }, 3800); }
export const passoN = (id, val, { min = 0, max = 999, u = '', passo = 1, nome = '' } = {}) => `<div class="contatore" data-cont="${id}" data-min="${min}" data-max="${max}" data-passo="${passo}"><button type="button" data-d="-1" aria-label="${h(nome)}: meno">−</button><output>${val}</output>${u ? `<span>${u}</span>` : ''}<button type="button" data-d="1" aria-label="${h(nome)}: più">+</button></div>`;
export function attivaContatori(r, cambia) { r.addEventListener('click', e => { const b = e.target.closest('[data-cont] [data-d]'); if (!b) return; const c = b.closest('[data-cont]'), o = $('output', c), v = Math.min(+c.dataset.max, Math.max(+c.dataset.min, (+o.textContent || 0) + b.dataset.d * c.dataset.passo)); o.textContent = v; cambia?.(c.dataset.cont, v); }); }
