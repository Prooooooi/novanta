// Campo visto dall'alto, in scala. Tutte le posizioni arrivano da campo-dati.js, in metri.
import { CAMPO, distanza, puntiCinesini } from './campo-dati.js';
import { pallone } from './figura.js';

const C = { linea: 'rgba(159,176,198,.42)', porta: '#F3F7FC', muro: '#6F819B', cono: '#FFB020', io: '#3DA5FF', palla: '#F3F7FC', testo: '#F3F7FC' };
const numero = x => String(Math.round(x * 100) / 100).replace('.', ',');
export const inPassi = x => { const n = Math.round(x); return x < 4 && Math.abs(x % 1 - .5) < .01 && x > 1 ? (x < 2 ? '1 passo' : Math.floor(x) + ' passi') + ' e mezzo' : n < 1 ? 'mezzo passo' : n === 1 ? '1 passo' : `${n} passi`; };
export const misura = q => { const m = distanza(...q); return `${numero(m >= 7 && Math.abs(m - 9.15) > .005 ? Math.round(m * 10) / 10 : m)} m, ${Math.abs(m - Math.round(m)) > .2 && m > 1 && !(m < 4 && Math.abs(m % 1 - .5) < .01) ? 'circa ' : ''}${inPassi(m)}`; };

// Punto lungo una spezzata, a velocità costante.
export function lungoVia(p, t) {
  if (!p) return null; if (p.length === 1) return p[0]; const L = p.slice(1).map((q, i) => distanza(p[i], q)), tot = L.reduce((a, b) => a + b, 0); let r = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, r / L[i]) : 0; return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]; } r -= L[i]; }
}
export const durataMosse = s => s.mosse.reduce((t, m) => t + m.sec, 0);
// Dove sono giocatore e pallone al tempo t.
export function statoAl(s, t) {
  let io = s.io, palla = s.palla, da = 0, i = 0;
  for (; i < s.mosse.length; i++) { const m = s.mosse[i], x = Math.min(1, (t - da) / m.sec); if (m.palla) palla = lungoVia(m.palla, x); if (m.io) { const L = m.dietro ? m.io.slice(1).reduce((a, q, k) => a + distanza(m.io[k], q), 0) : 1; io = lungoVia(m.io, Math.max(0, x - (m.dietro || 0) / L)); } if (t < da + m.sec) return { io, palla, i, x, alto: m.alto ? m.alto * 4 * x * (1 - x) : 0 }; da += m.sec; }
  return { io, palla, i: s.mosse.length - 1, x: 1, alto: 0 };
}

// montati = quanti gruppi si vedono (può avere decimali: i cinesini compaiono uno alla volta). tempo = null: solo lo schema.
export function disegnaSchema(ctx, area, s, { montati = 99, tempo = null, quote = true } = {}) {
  const [x0, y0, x1, y1] = s.vista, su = 26, giu = 26, k = Math.min((area.w - 28) / (x1 - x0), (area.h - su - giu) / (y1 - y0)), ox = area.x + area.w / 2 - (x0 + x1) / 2 * k, oy = area.y + su + (area.h - su - giu) / 2 - (y0 + y1) / 2 * k;
  const P = q => [q[0] * k + ox, q[1] * k + oy], riga = (p, col, w, tratto = []) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(tratto); ctx.beginPath(); p.map(P).forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.setLineDash([]); };
  ctx.save(); ctx.beginPath(); ctx.rect(area.x, area.y, area.w, area.h); ctx.clip(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (s.porta) {
    const a = CAMPO.areaLato, p = CAMPO.piccolaLato, F = CAMPO.fascia; riga([[-F, 0], [F, 0]], C.linea, 1.5); riga([[-a, 0], [-a, CAMPO.area], [a, CAMPO.area], [a, 0]], C.linea, 1.5); riga([[-p, 0], [-p, CAMPO.piccola], [p, CAMPO.piccola], [p, 0]], C.linea, 1.5);
    riga([[-F, 0], [-F, 40]], C.linea, 1.5); riga([[F, 0], [F, 40]], C.linea, 1.5); const d = P([0, 11]); ctx.fillStyle = C.linea; ctx.beginPath(); ctx.arc(d[0], d[1], 2.5, 0, 7); ctx.fill();
    ctx.strokeStyle = C.linea; ctx.beginPath(); ctx.arc(d[0], d[1], 9.15 * k, .643, Math.PI - .643); ctx.stroke();
    riga([[-CAMPO.palo, 0], [CAMPO.palo, 0]], C.porta, 5); scritta('PORTA', P([0, 0])[0], P([0, 0])[1] - 15, 14, C.porta);
  } else if (s.muro) { const a = P([x0, 0]), b = P([x1, 0]); ctx.fillStyle = C.muro; ctx.fillRect(a[0], a[1] - 9, b[0] - a[0], 9); scritta('MURO', (a[0] + b[0]) / 2, a[1] - 19, 14, C.porta); }
  if (!s.porta && s.partenza) scritta('Vai verso la porta ↑', area.x + area.w / 2, area.y + 13, 14, '#9FB0C6');

  // percorsi: il giocatore ha una linea piena, il pallone una tratteggiata
  if (tempo !== null) { const st = statoAl(s, tempo); s.mosse.forEach((m, i) => { const forte = i === st.i; ctx.globalAlpha = forte ? 1 : i < st.i ? .5 : .16; if (m.io) riga(m.io, C.io, forte ? 3.5 : 2.5); if (m.palla && distanza(m.palla[0], m.palla.at(-1)) > .3) riga(m.palla, C.palla, forte ? 3 : 2, [2, 7]); ctx.globalAlpha = 1; }); }

  const nG = Math.min(s.gruppi.length, Math.floor(montati)), parte = montati - Math.floor(montati); let n = 0; const r = Math.max(5, Math.min(8, .16 * k));
  s.gruppi.forEach((g, i) => { if (i > nG) return; const quanti = i < nG ? g.c.length : Math.ceil(parte * 1.6 * g.c.length); g.c.slice(0, quanti).forEach(q => { n++; const [x, y] = P(q); ctx.fillStyle = C.cono; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#080D18'; ctx.beginPath(); ctx.arc(x, y, r * .38, 0, 7); ctx.fill(); }); });

  // distanze: durante il montaggio solo quelle del gruppo in corso
  const attivo = montati < 90 ? Math.min(s.gruppi.length - 1, Math.floor(montati)) : null, L = !quote ? [] : attivo === null || attivo < 0 ? [...s.gruppi.flatMap(g => g.q), ...(s.quote || [])] : s.gruppi[attivo]?.q || [], io0 = P(s.io), occupati = [[io0[0], io0[1] + 8, 26, 40], [...P(s.palla), 14, 14], ...puntiCinesini(s).map(q => [...P(q), r * 2 + 2, r * 2 + 2]), ...(s.porta ? [[P([0, 0])[0], P([0, 0])[1] - 12, 60, 24]] : [])];
  for (const q of L) {
    const a = P(q[0]), b = P(q[1]), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; ctx.strokeStyle = C.testo; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0] + nx * 5, a[1] + ny * 5); ctx.lineTo(a[0] - nx * 5, a[1] - ny * 5); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(b[0] + nx * 5, b[1] + ny * 5); ctx.lineTo(b[0] - nx * 5, b[1] - ny * 5); ctx.stroke();
    ctx.font = '600 15px Tabellone, sans-serif'; const t = misura(q), w = ctx.measureText(t).width + 12, posti = [];
    for (const g of [1, -1]) for (const f of [.5, .3, .7, .1, .9]) for (const e of [0, 14, 30]) posti.push([a[0] + (b[0] - a[0]) * f + g * nx * (Math.abs(nx) * w / 2 + 12 + e), a[1] + (b[1] - a[1]) * f + g * ny * (13 + e)]);
    const libero = p => { const X = Math.max(area.x + w / 2 + 3, Math.min(area.x + area.w - w / 2 - 3, p[0])), Y = Math.max(area.y + 12, Math.min(area.y + area.h - 12, p[1])); return [X, Y, occupati.reduce((t, o) => t + Math.max(0, (o[2] + w) / 2 - Math.abs(o[0] - X)) * Math.max(0, (o[3] + 21) / 2 - Math.abs(o[1] - Y)), 0) + Math.hypot(X - p[0], Y - p[1])]; };
    const [x, y] = posti.map(libero).reduce((m, p) => p[2] < m[2] - .5 ? p : m); occupati.push([x, y, w, 20]);
    ctx.fillStyle = 'rgba(8,13,24,.9)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 10, w, 20, 6); ctx.fill(); ctx.fillStyle = C.testo; ctx.fillText(t, x, y + 1);
  }
  const st = tempo === null ? { io: s.io, palla: s.palla, alto: 0 } : statoAl(s, tempo), [ix, iy] = P(st.io), [bx, by] = P(st.palla), rp = Math.max(5, Math.min(8, .15 * k));
  ctx.fillStyle = C.io; ctx.strokeStyle = '#080D18'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ix, iy, Math.max(8, rp * 1.5), 0, 7); ctx.fill(); ctx.stroke(); if (tempo === null || montati < 90) scritta('TU', ix, iy + 19 > area.y + area.h - 8 ? iy - 18 : iy + 19, 14, C.io);
  if (st.alto) { ctx.fillStyle = 'rgba(2,6,14,.6)'; ctx.beginPath(); ctx.ellipse(bx, by + 3, rp, rp * .6, 0, 0, 7); ctx.fill(); }
  pallone(ctx, bx, by - st.alto * 26, rp * (1 + st.alto * .45), tempo === null ? 0 : tempo * 6);
  ctx.restore(); return n;
  function scritta(t, x, y, px, col) { ctx.font = `700 ${px}px Tabellone, sans-serif`; ctx.fillStyle = col; ctx.fillText(t, x, y); }
}
export function preparaTela(cv) { const r = cv.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (!w || !h) return null; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, r.width, r.height); return { c, area: { x: 0, y: 0, w: r.width, h: r.height } }; }
export const totaleCinesini = s => puntiCinesini(s).length;
