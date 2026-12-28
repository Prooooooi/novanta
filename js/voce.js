// Voce italiana del telefono e suoni. Se manca la voce italiana restano i testi.
let voci = [], ctx = null; export const opz = { voce: true, suoni: true };
const S = globalThis.speechSynthesis;
const leggi = () => { voci = (S?.getVoices() || []).filter(v => /^it([-_]|$)/i.test(v.lang)); };
leggi(); S?.addEventListener?.('voiceschanged', leggi);
export const haVoce = () => { if (!voci.length) leggi(); return voci.length > 0; };
export function parla(t, veloce = 1) {
  if (!opz.voce || !S || !haVoce()) return; S.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'it-IT'; u.voice = voci.find(v => v.localService) || voci[0]; u.rate = veloce; S.speak(u);
}
export const zitto = () => S?.cancel();
// Va chiamata da un tocco: su iPhone l'audio parte solo così.
export function sblocca() { try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch { ctx = null; } }
export function suono(tipo) {
  if (!opz.suoni || !ctx || document.hidden) return; if (ctx.state !== 'running') ctx.resume();
  const note = { fine: [[880, 0, .14], [1175, .16, .28]], tic: [[660, 0, .07]], ok: [[784, 0, .1]], vince: [[659, 0, .14], [784, .15, .14], [1047, .30, .34]] }[tipo];
  for (const [f, q, d] of note) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + q; o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.28, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + .02); }
}
