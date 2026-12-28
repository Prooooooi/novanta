// Atleta animato: scheletro 3D con lunghezze fisse, proiettato e disegnato su Canvas.
// Assi: x = avanti, y = alto, z = destra dell'atleta. Unità: metri.

export const MISURE = { bacino: .09, vita: .20, torace: .28, testa: .188, raggioTesta: .108, spalla: .17, braccio: .28, avambraccio: .30, coscia: .42, tibia: .40 };
const M = MISURE, RAD = Math.PI / 180;

export const v = {
  piu: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  meno: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  per: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  punto: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  lungo: a => Math.hypot(a[0], a[1], a[2]),
  uno: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  croce: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  medio: (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};

// Una terna {f: avanti, u: su, r: destra} ruotata nei suoi stessi assi.
const mix = (a, ka, b, kb) => v.piu(v.per(a, ka), v.per(b, kb));
function beccheggio(b, g) { const s = Math.sin(g * RAD), c = Math.cos(g * RAD); return { u: mix(b.u, c, b.f, s), f: mix(b.f, c, b.u, -s), r: b.r }; }
function rollio(b, g) { const s = Math.sin(g * RAD), c = Math.cos(g * RAD); return { u: mix(b.u, c, b.r, s), r: mix(b.r, c, b.u, -s), f: b.f }; }
function torsione(b, g) { const s = Math.sin(g * RAD), c = Math.cos(g * RAD); return { f: mix(b.f, c, b.r, s), r: mix(b.r, c, b.f, -s), u: b.u }; }

function piega(radice, meta, l1, l2, polo) {
  const d0 = v.meno(meta, radice), dist = v.lungo(d0), n = v.uno(d0);
  const d = Math.min(Math.max(dist, Math.abs(l1 - l2) + .001), l1 + l2 - .0005);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const perp = v.uno(v.meno(polo, v.per(n, v.punto(polo, n))));
  return { mezzo: v.piu(radice, v.piu(v.per(n, a), v.per(perp, h))), fine: v.piu(radice, v.per(n, d)), scarto: Math.abs(dist - d) };
}

// Dalla posa (numeri) ai punti del corpo.
export function risolvi(p) {
  let R0 = { f: [1, 0, 0], u: [0, 1, 0], r: [0, 0, 1] };
  R0 = torsione(R0, p.yaw || 0); R0 = rollio(R0, p.roll || 0); R0 = beccheggio(R0, p.t || 0);
  let R1 = beccheggio(R0, p.curva || 0); R1 = torsione(R1, p.giro || 0);
  const RT = beccheggio(p.gira ? torsione(R1, p.gira) : R1, p.capo || 0); // gira = testa verso destra
  const j = { P: p.p, R0, R1, scarto: 0 };
  j.V = v.piu(p.p, v.per(R0.u, M.vita));
  j.N = v.piu(j.V, v.per(R1.u, M.torace));
  j.T = v.piu(j.N, v.per(RT.u, M.testa)); j.viso = RT.f;
  for (const [l, s] of [['d', 1], ['s', -1]]) {
    const anca = v.piu(p.p, v.per(R0.r, s * M.bacino)), sp = v.piu(j.N, v.per(R1.r, s * M.spalla));
    j['anca' + l] = anca; j['spalla' + l] = sp;
    // gamba
    const g = p['g' + l]; let gin, cav, fw, su;
    if (g.fk) {
      const [h, k, ab = 0, pf = 0, fuori = 0] = g.fk, dir = (a) => { const q = beccheggio(R0, -a); return v.uno(v.piu(v.per(q.u, -Math.cos(ab * RAD)), v.per(R0.r, s * Math.sin(ab * RAD)))); };
      gin = v.piu(anca, v.per(dir(h), M.coscia)); const ds = dir(h - k); cav = v.piu(gin, v.per(ds, M.tibia));
      const q = beccheggio(R0, -(h - k) + pf); su = q.u; fw = fuori ? v.uno(mix(q.f, Math.cos(fuori * RAD), R0.r, s * Math.sin(fuori * RAD))) : q.f;
    } else {
      if (g.b) {
        const c = Math.cos((g.a || 0) * RAD), n = Math.sin((g.a || 0) * RAD), y = (g.yaw || 0) * s * RAD;
        const o = (x, h) => [x * Math.cos(y), h, x * Math.sin(y)];
        fw = o(c, -n); su = o(n, c);
        cav = v.piu(g.b, v.piu(v.per(fw, -.13), v.per(su, .08)));
      } else { cav = g.cav; fw = v.uno(g.fw); }
      const q = piega(anca, cav, M.coscia, M.tibia, g.polo || v.piu(R0.f, v.per(R0.r, s * (g.yaw || 0) * .02)));
      gin = q.mezzo; cav = q.fine; j.scarto = Math.max(j.scarto, q.scarto);
      if (!su) { const t = v.uno(v.meno(gin, cav)); su = v.uno(v.meno(t, v.per(fw, v.punto(t, fw)))); }
    }
    j['gin' + l] = gin; j['cav' + l] = cav;
    j['tal' + l] = v.piu(cav, v.piu(v.per(fw, -.04), v.per(su, -.08)));
    j['palla' + l] = v.piu(cav, v.piu(v.per(fw, .13), v.per(su, -.08)));
    j['punta' + l] = v.piu(cav, v.piu(v.per(fw, .19), v.per(su, -.075)));
    if (g.b && g.a > 0) { const y = (g.yaw || 0) * s * RAD; j['punta' + l] = v.piu(j['palla' + l], [.06 * Math.cos(y), .004, .06 * Math.sin(y)]); } // le dita si piegano, non bucano il terreno
    // braccio
    const b = p['b' + l]; let gom, man;
    if (b.fk) {
      const [f, k, ab = 0] = b.fk, dir = a => { const q = beccheggio(R1, -a); return v.uno(v.piu(v.per(q.u, -Math.cos(ab * RAD)), v.per(R1.r, s * Math.sin(ab * RAD)))); };
      gom = v.piu(sp, v.per(dir(f), M.braccio)); man = v.piu(gom, v.per(dir(f + k), M.avambraccio));
    } else {
      const meta = b.l ? v.piu(j.N, v.piu(v.per(R1.f, b.l[0]), v.piu(v.per(R1.u, b.l[1]), v.per(R1.r, s * b.l[2])))) : b.m;
      const q = piega(sp, meta, M.braccio, M.avambraccio, b.polo || v.piu(v.per(R1.f, -1), v.piu(v.per(R1.u, -.5), v.per(R1.r, .25 * s))));
      gom = q.mezzo; man = q.fine; j.scarto = Math.max(j.scarto, q.scarto);
    }
    j['gom' + l] = gom; j['man' + l] = man;
  }
  return j;
}

export function mescola(a, b, t) {
  if (typeof a === 'number') return a + ((typeof b === 'number' ? b : a) - a) * t;
  if (Array.isArray(a)) return a.map((x, i) => mescola(x, b[i] ?? x, t));
  if (a && typeof a === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mescola(a[k] ?? neutro(b[k]), b[k] ?? neutro(a[k]), t); return o; }
  return a;
}
const neutro = x => typeof x === 'number' ? 0 : x;

// Specchio per l'altro lato: 'z' scambia destra e sinistra, 'x' gira tutto verso l'altra parte.
const PUNTI = ['anca', 'spalla', 'gin', 'cav', 'tal', 'palla', 'punta', 'gom', 'man'];
export function specchia(j, asse) {
  const i = asse === 'x' ? 0 : 2, m = a => { const c = [...a]; c[i] = -c[i]; return c; }, o = { scarto: j.scarto };
  for (const k of ['P', 'V', 'N', 'T', 'viso']) o[k] = m(j[k]);
  for (const k of PUNTI) { o[k + 'd'] = m(j[k + 's']); o[k + 's'] = m(j[k + 'd']); }
  for (const k of ['R0', 'R1']) o[k] = { f: m(j[k].f), u: m(j[k].u), r: v.per(m(j[k].r), -1) };
  return o;
}
export const specchiaAttrezzi = (lista, asse) => {
  const i = asse === 'x' ? 0 : 2, m = a => { const c = [...a]; c[i] = -c[i]; return c; };
  return lista.map(a => ({ ...a, ...(a.a && { a: m(a.a), b: m(a.b) }), ...(a.c && { c: m(a.c) }) }));
};

/* ---------- proiezione e disegno ---------- */
export function camera(gradi, alza = 9) {
  const c = Math.cos(gradi * RAD), s = Math.sin(gradi * RAD), cp = Math.cos(alza * RAD), sp = Math.sin(alza * RAD);
  return a => { const x = a[0] * c - a[2] * s, d = a[0] * s + a[2] * c; return [x, -(a[1] * cp - d * sp), d * cp + a[1] * sp]; };
}

const COL = {
  pelle: '#8FA8C8', pelleL: '#6B83A5', maglia: '#2C5C9E', magliaL: '#23497F', calze: '#DCE8F7', calzeL: '#A9BCD4',
  short: '#1D3761', shortL: '#182E52', scarpa: '#F3F7FC', scarpaL: '#B7C6DA', capelli: '#1A2C4A', muscolo: '#3DA5FF',
  ferro: '#5D6E88', ferroS: '#3F4E66', imbott: '#26344B', legno: '#6A7690', elastico: '#F3F7FC', muro: '#1A263B', peso: '#C9D6E8'
};

function capsula(ctx, a, b, ra, rb, col) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  ctx.fillStyle = col; ctx.beginPath();
  if (d < Math.abs(ra - rb) + .001) { ctx.arc(...(ra > rb ? [a[0], a[1], ra] : [b[0], b[1], rb]), 0, 7); ctx.fill(); return; }
  const ang = Math.atan2(dy, dx), k = Math.acos((ra - rb) / d);
  ctx.arc(a[0], a[1], ra, ang + k, ang - k + 2 * Math.PI); ctx.arc(b[0], b[1], rb, ang - k, ang + k); ctx.closePath(); ctx.fill();
}
function involucro(pt) {
  const p = [...pt].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const giro = q => { const h = []; for (const x of q) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], x) <= 0) h.pop(); h.push(x); } h.pop(); return h; };
  return [...giro(p), ...giro(p.reverse())];
}
function sagoma(ctx, pt, r, col) {
  const h = involucro(pt); ctx.beginPath(); h.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
  ctx.fillStyle = ctx.strokeStyle = col; ctx.lineWidth = r * 2; ctx.lineJoin = 'round'; ctx.fill(); if (r) ctx.stroke();
}

// Elenco dei muscoli: dove disegnarli sul corpo.
function zoneMuscoli(j, l) {
  const lato = l === 'd' ? 1 : -1, out = {};
  const dietro = (a, b, c) => { const n = v.uno(v.meno(c, a)), m = v.meno(b, a); const f = v.meno(m, v.per(n, v.punto(m, n))); return v.lungo(f) > .02 ? v.uno(f) : null; };
  const av = dietro(j['anca' + l], j['gin' + l], j['cav' + l]) || j.R0.f, gom = dietro(j['spalla' + l], j['gom' + l], j['man' + l]) || v.per(j.R1.f, -1);
  const A = j['anca' + l], G = j['gin' + l], C = j['cav' + l], S = j['spalla' + l], E = j['gom' + l], H = j['man' + l];
  const seg = (a, b, t1, t2, dir, k, r1, r2) => ({ a: v.piu(v.medio(a, b, t1), v.per(dir, k)), b: v.piu(v.medio(a, b, t2), v.per(dir, k)), r1, r2 });
  out.quadricipiti = seg(A, G, .25, .85, av, .032, .046, .034);
  out.femorali = seg(A, G, .25, .85, av, -.034, .044, .030);
  out.polpacci = seg(G, C, .12, .55, av, -.026, .040, .024);
  out.adduttori = seg(A, G, .15, .75, v.per(j.R0.r, -lato), .035, .040, .026);
  const gl = v.piu(A, v.piu(v.per(j.R0.f, -.075), v.per(j.R0.r, -.01 * lato))); out.glutei = { a: gl, b: v.piu(gl, v.per(j.R0.u, .02)), r1: .066, r2: .06 };
  out.spalle = { a: S, b: v.medio(S, E, .22), r1: .060, r2: .045 };
  out.bicipiti = seg(S, E, .35, .8, gom, -.018, .033, .028);
  out.tricipiti = seg(S, E, .25, .75, gom, .020, .034, .027);
  const petto = v.piu(v.piu(j.N, v.per(j.R1.u, -.07)), v.piu(v.per(j.R1.f, .072), v.per(j.R1.r, .072 * lato))); out.petto = { a: petto, b: v.piu(petto, v.per(j.R1.r, .035 * lato)), r1: .055, r2: .046 };
  const ds = v.piu(v.piu(j.N, v.per(j.R1.u, -.06)), v.piu(v.per(j.R1.f, -.07), v.per(j.R1.r, .09 * lato))); out.schiena = { a: ds, b: v.piu(ds, v.piu(v.per(j.R1.u, -.16), v.per(j.R1.r, -.04 * lato))), r1: .056, r2: .034 };
  const ad = v.piu(v.piu(j.V, v.per(j.R1.u, .08)), v.piu(v.per(j.R1.f, .088), v.per(j.R1.r, .032 * lato))); out.addominali = { a: ad, b: v.piu(v.piu(j.P, v.per(j.R0.u, .05)), v.piu(v.per(j.R0.f, .085), v.per(j.R0.r, .028 * lato))), r1: .034, r2: .028 };
  const ob = v.piu(v.piu(j.V, v.per(j.R1.u, .07)), v.per(j.R1.r, .125 * lato)); out.obliqui = { a: ob, b: v.piu(v.piu(j.P, v.per(j.R0.u, .06)), v.piu(v.per(j.R0.r, .115 * lato), v.per(j.R0.f, .03))), r1: .035, r2: .03 };
  return out;
}

function pezziCorpo(j, muscoli, chiaro = 'd') {
  const o = [], add = (z, f) => o.push({ z, f });
  const cap = (a, b, ra, rb, c, extra = 0, zpt) => o.push({ pt: [a, b], extra, zpt, f: (ctx, P, k) => capsula(ctx, P[0], P[1], ra * k, rb * k, c) });
  for (const l of ['d', 's']) {
    const L = l === chiaro ? '' : 'L';
    const A = j['anca' + l], G = j['gin' + l], C = j['cav' + l];
    cap(A, G, .082, .055, COL['pelle' + L]);
    cap(A, v.medio(A, G, .52), .09, .078, COL['short' + L], .004, [A, G]);
    cap(G, C, .055, .036, COL['pelle' + L]);
    cap(v.medio(G, C, .42), C, .050, .038, COL['calze' + L], .003, [G, C]);
    o.push({ pt: [j['tal' + l], j['palla' + l], j['punta' + l], C], extra: .002, f: (ctx, P, k) => { sagoma(ctx, [P[0], P[1], P[2], v.medio(P[0], P[3], .6).slice(0, 2)].map(q => [q[0], q[1] - .022 * k]), .022 * k, COL['scarpa' + L]); } });
    const S = j['spalla' + l], E = j['gom' + l], H = j['man' + l];
    cap(S, E, .054, .040, COL['pelle' + L], .002); cap(S, v.medio(S, E, .42), .060, .054, COL['maglia' + L], .004, [S, E]);
    cap(E, v.medio(E, H, .86), .040, .028, COL['pelle' + L], .002); cap(v.medio(E, H, .9), H, .034, .036, COL['pelle' + L], .003);
    if (muscoli) { const zone = zoneMuscoli(j, l); for (const m of muscoli) { const q = zone[m]; if (q) o.push({ pt: [q.a, q.b], extra: .035, mus: 1, f: (ctx, P, k, forza) => { ctx.globalAlpha = forza; capsula(ctx, P[0], P[1], q.r1 * k, q.r2 * k, COL.muscolo); ctx.globalAlpha = 1; } }); } }
  }
  const w = (c, R, x) => [v.piu(c, v.per(R.r, x)), v.piu(c, v.per(R.r, -x))];
  o.push({ pt: [...w(j.P, j.R0, .055), ...w(j.V, j.R0, .045)], f: (ctx, P, k) => sagoma(ctx, P, .088 * k, COL.short) });
  o.push({ pt: [...w(v.medio(j.P, j.V, .55), j.R0, .045), ...w(j.V, j.R1, .05), ...w(v.piu(j.N, v.per(j.R1.u, -.06)), j.R1, .095)], extra: .003, f: (ctx, P, k) => sagoma(ctx, P, .085 * k, COL.maglia) });
  cap(v.piu(j.N, v.per(j.R1.u, -.02)), v.medio(j.N, j.T, .6), .05, .045, COL.pelle);
  o.push({ pt: [j.T, v.piu(j.T, v.per(j.viso, .055))], f: (ctx, P, k) => {
    const r = M.raggioTesta * k, [a, b] = P; capsula(ctx, a, a, r, r, COL.pelle);
    // capelli: calotta opposta al viso; niente volto
    const dx = a[0] - b[0], dy = a[1] - b[1], su = P.su, q = [a[0] + dx * .95 + su[0] * .045 * k, a[1] + dy * .95 + su[1] * .045 * k];
    ctx.save(); ctx.beginPath(); ctx.arc(a[0], a[1], r * 1.02, 0, 7); ctx.clip(); ctx.fillStyle = COL.capelli;
    if (b[2] - a[2] > .03) { ctx.beginPath(); ctx.arc(a[0] + dx * .5 + su[0] * .1 * k, a[1] + dy * .5 + su[1] * .1 * k, r * .95, 0, 7); ctx.fill(); }
    else if (b[2] - a[2] < -.03) ctx.fillRect(a[0] - r, a[1] - r, 2 * r, 2 * r);
    else { ctx.beginPath(); ctx.arc(q[0], q[1], r * .97, 0, 7); ctx.fill(); }
    ctx.fillStyle = COL.muscolo; ctx.restore();
  }, testa: 1 });
  return o;
}

// Pallone originale: cinque macchie che girano con il rotolamento.
export function pallone(ctx, x, y, r, rot = 0) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#F3F7FC'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#14233C';
  ctx.beginPath(); ctx.arc(x + Math.cos(rot) * r * .18, y + Math.sin(rot) * r * .18, r * .3, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) { const g = rot + i * 1.2566; ctx.beginPath(); ctx.arc(x + Math.cos(g) * r * .95, y + Math.sin(g) * r * .95, r * .26, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.strokeStyle = '#080D18'; ctx.lineWidth = Math.max(1, r * .08); ctx.stroke();
}

function pezziAttrezzi(lista) {
  const o = [];
  for (const a of lista) {
    if (a.tipo === 'tubo' || a.tipo === 'elastico') {
      const n = a.tipo === 'tubo' ? Math.max(1, Math.round(v.lungo(v.meno(a.b, a.a)) / .16)) : 5;
      for (let i = 0; i < n; i++) o.push({ pt: [v.medio(a.a, a.b, i / n), v.medio(a.a, a.b, (i + 1) / n)], extra: a.extra || 0, f: (ctx, P, k) => { const r = (a.r || .02) * k; capsula(ctx, P[0], P[1], r, r, COL[a.col || 'ferro']); } });
    } else if (a.tipo === 'scatola') {
      const [x, y, z] = a.c, [w, h, d] = a.m.map(q => q / 2), V = (i, k, l) => [x + i * w, y + k * h, z + l * d];
      const facce = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(n => { const i = n.findIndex(q => q); const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => { const e = i === 0 ? [n[0], s, t] : i === 1 ? [s, n[1], t] : [s, t, n[2]]; return V(...e); }); return { q, i }; });
      const tinta = COL[a.col || 'legno'];
      o.push({ pt: [a.c], extra: a.extra || 0, facce, f: (ctx, P, k, forza, pr) => {
        for (const { q, i } of facce.map(f => ({ ...f, s: f.q.map(pr) })).sort((m, n) => m.s.reduce((t, q) => t + q[2], 0) - n.s.reduce((t, q) => t + q[2], 0)).map(f => ({ q: f.s, i: f.i }))) {
          ctx.fillStyle = tinta; ctx.beginPath(); q.forEach((p, n) => n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
          ctx.fillStyle = i === 1 ? 'rgba(255,255,255,.12)' : i === 0 ? 'rgba(0,0,0,.22)' : 'rgba(0,0,0,.06)'; ctx.fill();
        } } });
    } else if (a.tipo === 'pallone') o.push({ pt: [a.c], extra: a.extra || 0, f: (ctx, P, k) => pallone(ctx, P[0][0], P[0][1], .11 * k, a.rot || 0) });
    else if (a.tipo === 'palla') o.push({ pt: [a.c], extra: .04, f: (ctx, P, k) => capsula(ctx, P[0], P[0], a.r * k, a.r * k, COL[a.col || 'peso']) });
  }
  return o;
}

// Disegna una scena. inq = {x,y,w,h} in metri proiettati; area = rettangolo in pixel.
export function disegna(ctx, area, j, attrezzi, opz) {
  const { gradi, inq, muscoli, forza = .9, suolo = 0, alfa = 1, sbagliato, chiaro } = opz;
  const k = Math.min(area.w / inq.w, area.h / inq.h), ox = area.x + area.w / 2 - (inq.x + inq.w / 2) * k, oy = area.y + area.h / 2 - (inq.y + inq.h / 2) * k;
  const cam = camera(gradi), pr = a => { const q = cam(a); return [q[0] * k + ox, q[1] * k + oy, q[2]]; };
  ctx.save(); ctx.beginPath(); ctx.rect(area.x, area.y, area.w, area.h); ctx.clip();
  // terreno: linee di campo
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(159,176,198,.16)'; ctx.lineWidth = Math.max(1, .008 * k);
  const cx = j.P[0];
  for (const z of [-.75, .75]) { const a = pr([cx - 6, 0, z]), b = pr([cx + 6, 0, z]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  const passo = .8, off = ((suolo % passo) + passo) % passo;
  for (let i = -7; i <= 7; i++) { const x = Math.round(cx / passo) * passo + i * passo - off, a = pr([x, 0, -.75]), b = pr([x, 0, .75]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  // ombra
  const giu = [j.P, j.N, j.cavd, j.cavs, j.T].map(q => pr([q[0], 0, q[2]])), xs = giu.map(q => q[0]), ys = giu.map(q => q[1]);
  ctx.fillStyle = 'rgba(2,6,14,.45)'; ctx.beginPath(); ctx.ellipse((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, (Math.max(...xs) - Math.min(...xs)) / 2 + .16 * k, (Math.max(...ys) - Math.min(...ys)) / 2 + .05 * k, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = alfa;
  const fondo = cam(j.P)[2] + .4, visibili = attrezzi.filter(a => a.col !== 'muro' || cam(a.c)[2] < fondo); // il muro non copre mai l'atleta
  const tutti = [...pezziAttrezzi(visibili), ...pezziCorpo(j, muscoli, chiaro)];
  const su = v.meno(cam(v.piu(j.T, v.uno(v.meno(j.T, j.N)))), cam(j.T));
  for (const q of tutti) { q.P = q.pt.map(pr); const zz = q.zpt ? q.zpt.map(pr) : q.P; q.z = zz.reduce((t, a) => t + a[2], 0) / zz.length + (q.extra || 0); if (q.testa) q.P.su = su; }
  tutti.sort((a, b) => a.z - b.z);
  if (alfa === 1) for (const q of tutti) q.f(ctx, q.P, k, forza, pr);
  else for (const q of tutti) if (!q.mus) q.f(ctx, q.P, k, forza, pr);
  ctx.globalAlpha = 1;
  if (sbagliato) { ctx.strokeStyle = '#FFB020'; ctx.lineWidth = 5; const s = 13, x = area.x + area.w - 34, y = area.y + 34; ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke(); }
  ctx.restore(); return pr;
}
