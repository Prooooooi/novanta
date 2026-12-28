// Date nel fuso del telefono. Una data è sempre una stringa AAAA-MM-GG.
const due = n => String(n).padStart(2, '0');
export const chiave = (d = new Date()) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
const pezzi = k => k.split('-').map(Number);
export const aData = k => { const [a, m, g] = pezzi(k); return new Date(a, m - 1, g, 12); };
// La differenza si fa sui numeri del calendario, così il cambio dell'ora legale non conta.
export const giorniTra = (a, b) => { const [x, y, z] = pezzi(a), [p, q, r] = pezzi(b); return Math.round((Date.UTC(p, q - 1, r) - Date.UTC(x, y - 1, z)) / 864e5); };
export const piuGiorni = (k, n) => { const [a, m, g] = pezzi(k); return chiave(new Date(a, m - 1, g + n, 12)); };
export const giornoSett = k => (aData(k).getDay() + 6) % 7;
export const dataValida = k => /^\d{4}-\d{2}-\d{2}$/.test(k) && chiave(aData(k)) === k;
export const prossimoMartedi = (k = chiave()) => piuGiorni(k, (1 - giornoSett(k) + 7) % 7 || 7);
export const oraValida = o => o === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(o);
export const minuti = o => { const [h, m] = o.split(':').map(Number); return h * 60 + m; };
export const lunga = k => aData(k).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
export const corta = k => aData(k).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
export const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${due(s % 60)}`; };
export const durata = s => { const m = Math.round(s / 60); return m < 1 ? 'meno di 1 min' : `${m} min`; };
