// Tecnica con il pallone: pose chiave, giusto e sbagliato, dettaglio del piede.
// Tutto è scritto per il piede destro; il sinistro è lo specchio esatto (asse z) visto dall'altra parte.
import { risolvi, specchia, specchiaAttrezzi, disegna, pallone, v } from './figura.js';
import { scena } from './animazioni.js';

const fk = (...a) => ({ fk: a }), b = (x, z, y = 0, a = 0, yaw = 0) => ({ b: [x, y, z], a, yaw });
const POSA = { p: [0, .86, 0], t: 6, yaw: 0, roll: 0, curva: 0, giro: 0, capo: 8, gira: 0, bd: fk(6, 30, 16), bs: fk(6, 30, 16), gd: b(.13, .11, 0, 0, 8), gs: b(.13, -.11, 0, 0, 8) };
const posa = (x = {}) => ({ ...POSA, ...x });
const K = (sec, x, palla, alto = 0) => ({ sec, posa: posa(x), palla, alto });

// Angoli della gamba destra perché la caviglia arrivi in "cav", con il piede inclinato di "a" e aperto di "fuori".
function gamba(x, cav, a = 0, fuori = 0) {
  const p = posa(x); let q = [20, 30, 0];
  const f = q => v.meno(risolvi({ ...p, gd: fk(...q) }).cavd, cav);
  for (let n = 0; n < 40; n++) {
    const e = f(q); if (v.lungo(e) < 1e-5) break;
    const J = [0, 1, 2].map(i => { const z = [...q]; z[i] += .01; return v.per(v.meno(f(z), e), 100); }), D = v.punto(J[0], v.croce(J[1], J[2])) || 1e-9, m = v.per(e, -1);
    const d = [v.punto(m, v.croce(J[1], J[2])) / D, v.punto(J[0], v.croce(m, J[2])) / D, v.punto(J[0], v.croce(J[1], m)) / D];
    q = q.map((w, i) => w + Math.max(-20, Math.min(20, d[i]))); q[1] = Math.max(2, Math.min(150, q[1]));
  }
  return fk(q[0], q[1], q[2], a - p.t + q[0] - q[1], fuori);
}

/* ---------- calci ----------
   interno: colpo di interno; collo: colpo con le stringhe. Il pallone sta in x = 0, il bersaglio è verso +x. */
const PZ = .09, AZ = -.23, TERRA = [0, .11, PZ];
const IMPATTO = { interno: { cav: [-.185, .135, .0], a: 0, fuori: 70 }, collo: { cav: [-.175, .185, PZ - .01], a: 40, fuori: 8 }, sotto: { cav: [-.20, .115, PZ - .02], a: 12, fuori: 12 } };
function calcio(o = {}) {
  const I = IMPATTO[o.colpo || 'interno'], y0 = o.y ?? .11, dy = y0 - .11, forza = o.forza ?? .7, dx = o.appoggio || 0, molle = o.molle || 0, busto = o.busto || 0, su = o.guarda ? -26 : 0;
  const palla0 = o.prima || TERRA, C = [0, y0, PZ], volo = o.volo || [3.4, .5, PZ], G = q => ({ ...q, gd: q.gd || gamba(q, q.cav, q.a || 0, q.fuori || 0) });
  const bra = (x, y) => ({ bs: fk(...x), bd: fk(...y) });
  const carica = 60 + 38 * forza;
  const k = [
    K(0, G({ p: [-.80, .85, -.04], t: 12, capo: 22 + su, gs: b(-.60, -.17, .13, 12), cav: [-.98, .115, .06], a: 18, fuori: 5, ...bra([-20, 40, 18], [25, 45, 14]) }), palla0),
    K(.36, { p: [-.32 + dx, .83, -.11], t: 0 + busto, giro: 18, capo: 34 + su, gs: b(.05 + dx, AZ), gd: fk(-14 - 18 * forza, carica, 8, 25 - molle, I.fuori * .5), ...bra([28, 22, 62], [-30, 25, 24]) }, o.prima ? C : palla0),
    K(.17, G({ p: [-.13 + dx * .8, .835 + dy * .1, -.10], t: 13 + busto + (o.sopra || 0), giro: 2, capo: 34 + su, gs: b(.05 + dx, AZ), cav: v.piu(I.cav, [0, dy, 0]), a: I.a - molle, fuori: I.fuori, ...bra([12, 26, 58], [-24, 28, 26]) }), C)
  ];
  k[2].impatto = 1;
  const imp = k[2].posa;
  if (o.blocca) {
    const [h, g, ab, pf, fu] = imp.gd.fk, fermo = { p: [-.15 + dx, .84, -.10], t: -7 + busto, giro: 6, capo: 10 + su, gs: b(.05 + dx, AZ), ...bra([5, 30, 48], [2, 35, 30]) };
    k.push(K(.12, { ...fermo, gd: fk(h + 5, g + 4, ab, pf, fu) }, v.medio(C, volo, .13)), K(.5, { ...fermo, gd: fk(h + 5, g + 6, ab, pf, fu) }, v.medio(C, volo, .5)), K(.45, G({ ...fermo, cav: [-.02, .085, .12], a: 0, fuori: 14 }), v.medio(C, volo, .8)), K(.9, G({ ...fermo, cav: [-.02, .085, .12], a: 0, fuori: 14 }), v.medio(C, volo, .9)));
  } else if (o.breve) {
    k.push(K(.2, { p: [-.05, .845, -.09], t: 4, capo: 22, gs: b(.05, AZ), gd: fk(34, 34, 0, 8, I.fuori), ...bra([16, 28, 50], [-10, 30, 26]) }, v.medio(C, volo, .3)), K(.5, G({ p: [.0, .85, -.06], t: 6, capo: -6, gs: b(.05, AZ), cav: [.10, .085, .08], a: 0, fuori: 8 }), v.medio(C, volo, .8)), K(.9, G({ p: [.0, .85, -.06], t: 6, capo: -14, gs: b(.05, AZ), cav: [.10, .085, .08], a: 0, fuori: 8 }), volo));
  } else {
    const att = o.attraversa ?? -4, alza = 42 + 34 * forza;
    k.push(K(.2, { p: [.08 + dx * .7, .87, -.07], t: 12 + busto * .6, giro: -14, capo: 18 + su, gs: b(.05 + dx, AZ, 0, 26), gd: fk(alza, 14, att, 26 - molle, I.fuori * .5), ...bra([48, 36, 22], [-42, 22, 22]) }, v.medio(C, volo, .45)),
      K(.32, G({ p: [.40 + dx * .4, .84, -.02], t: 12 + busto * .3, giro: -6, capo: -4, gs: b(.06 + dx, AZ + .02, .03, 58), cav: [.50, .09, .05 + att * .006], a: -4, fuori: 4, ...bra([25, 40, 20], [-18, 30, 18]) }), v.medio(C, volo, .9)),
      K(.42, G({ p: [.66 + dx * .3, .85, 0], t: 6, capo: -10, gs: b(.76, -.13, .06, 4), cav: [.50, .09, .05 + att * .006], a: 6, fuori: 4 }), v.piu(volo, [1.2, 0, 0])),
      K(.7, G({ p: [.68 + dx * .3, .85, 0], t: 5, capo: -10, gs: b(.80, -.13), cav: [.50, .09, .05 + att * .006], a: 8, fuori: 4 }), v.piu(volo, [3, 0, 0])));
  }
  return k;
}
const TIRO = (o, imp) => ({ calcio: 1, inq: [-1.12, 1.18], k: calcio(o), impatto: imp, o, errori: {
  blocca: calcio({ ...o, blocca: 1 }), molle: calcio({ ...o, molle: 42 }), appoggio: calcio({ ...o, appoggio: -.30, busto: -14 }), busto: calcio({ ...o, busto: -25, volo: [3.2, 2.3, PZ] }), guarda: calcio({ ...o, guarda: 1 }), lungo: calcio({ ...o, breve: 0, forza: 1, volo: [3.4, .9, PZ] }) } });

/* ---------- ricevere ---------- */
const arrivo = [2.3, .11, .10], ST = { t: 14, capo: 16, gs: b(.12, -.13, 0, 8, 6) };
const pronto = K(0, { ...ST, p: [.02, .81, 0], gd: b(.14, .13, 0, 10, 8) }, arrivo), incontro = K(.75, { ...ST, p: [.04, .81, -.07], gd: b(.36, .16, .07, 0, 75) }, [.50, .11, .10]);
const stop = [pronto, { ...incontro, impatto: 1 }, K(.26, { ...ST, p: [.0, .81, -.06], gd: b(.20, .16, .06, 0, 75) }, [.36, .11, .10]), K(.4, { ...ST, p: [.02, .82, -.02], gd: b(.12, .15, 0, 4, 18) }, [.50, .11, .06]), K(1, { ...ST, p: [.04, .82, 0], capo: -4, gd: b(.12, .15, 0, 4, 18) }, [.52, .11, .05])];
const rigido = [pronto, { ...incontro, impatto: 1 }, K(.26, { ...ST, p: [.05, .81, -.06], gd: b(.37, .16, .07, 0, 75) }, [.95, .11, .16]), K(.4, { ...ST, p: [.05, .82, -.04], gd: b(.35, .16, .05, 0, 70) }, [1.45, .11, .22]), K(1, { ...ST, p: [.04, .83, 0], gd: b(.14, .15, 0, 0, 14) }, [1.9, .11, .28])];
const TAL = { t: -9, capo: 8, gs: b(.13, -.11, .03, -16, 8), gd: b(.13, .11, .03, -16, 8), p: [-.03, .865, 0] };
const talloni = [K(0, TAL, arrivo), K(.95, TAL, [.36, .11, .0]), K(.3, { ...TAL, capo: 34 }, [.10, .11, .0]), K(1.4, { ...TAL, capo: 40 }, [.02, .11, .0])];
const giraS = { t: 14 };
const orientato = [K(0, { ...ST, p: [.02, .81, 0], capo: -4, gira: -55, giro: -12, gd: b(.14, .13, 0, 10, 8) }, arrivo), K(.75, { ...ST, p: [.04, .81, -.07], gd: b(.36, .16, .07, 0, 72) }, [.50, .11, .10]),
  K(.3, { ...giraS, p: [.05, .80, -.13], yaw: -38, gs: b(.12, -.13, 0, 14, 20), gd: b(.38, -.02, .06, 0, 20) }, [.62, .11, -.30]), K(.36, { ...giraS, p: [.22, .81, -.34], yaw: -62, gs: b(.12, -.13, .02, 50, 50), gd: b(.42, -.40, 0, 0, -62) }, [.72, .11, -.78]), K(.36, { ...giraS, p: [.40, .82, -.66], yaw: -66, gs: b(.56, -.92, .04, 0, 66), gd: b(.42, -.40, .02, 48, -62) }, [.88, .11, -1.25]), K(.7, { ...giraS, p: [.42, .82, -.72], yaw: -66, gs: b(.56, -.94, 0, 0, 66), gd: b(.42, -.40, .02, 50, -62) }, [.94, .11, -1.45])];
orientato[1].impatto = 1;
const sotto = [pronto, incontro, K(.3, { ...ST, p: [.02, .82, -.03], capo: 34, gd: b(.20, .17, .03, 0, 50) }, [.24, .11, .02]), K(1.5, { ...ST, p: [.0, .83, 0], capo: 42, gd: b(.13, .15, 0, 0, 14) }, [.14, .11, .0])];
// Di lato: la spalla sinistra guarda chi passa, riceve il piede destro, che è il più lontano.
const AL = { gs: b(.17, .02, 0, 0, -62) };
const apertura = [K(0, { p: [0, .83, 0], yaw: 22, giro: 34, gira: 66, capo: -2, gd: b(-.06, .14, 0, 0, 40), gs: b(.14, -.06, 0, 0, -22) }, [2.6, .11, .16]), K(.65, { p: [0, .82, 0], yaw: 60, giro: 6, gira: -50, capo: 10, gd: b(-.12, .20, 0, 6, 64), ...AL }, [1.05, .11, .19]),
  K(.42, { p: [.02, .81, .02], yaw: 72, gira: -28, capo: 24, gd: b(-.05, .22, .05, 0, 88), ...AL }, [.07, .11, .22]), K(.3, { p: [-.02, .81, .04], yaw: 100, capo: 24, gd: b(-.22, .22, .04, 0, 110), ...AL }, [-.24, .11, .25]), K(.4, { p: [-.24, .81, .07], yaw: 150, capo: 8, gd: b(-.42, .17, 0, 0, 160), gs: b(.12, .02, .02, 40, -130) }, [-.86, .11, .24]), K(.4, { p: [-.56, .82, .08], yaw: 176, capo: 0, gd: b(-.42, .17, .02, 45, 172), gs: b(-.80, .0, .02, 0, -176) }, [-1.35, .11, .20]), K(.6, { p: [-.58, .82, .08], yaw: 178, capo: 0, gd: b(-.42, .17, .02, 48, 174), gs: b(-.80, .0, 0, 0, -178) }, [-1.5, .11, .20])];
apertura[2].impatto = 1;
const chiuso = [K(0, { ...ST, p: [.02, .82, 0], capo: 14, gd: b(.14, .13) }, [2.6, .11, .10]), K(1.05, { ...ST, p: [.04, .82, -.06], capo: 22, gd: b(.32, .16, .05, 0, 70) }, [.46, .11, .10]), K(.35, { ...ST, p: [0, .83, 0], capo: 36, gd: b(.13, .14) }, [.30, .11, .04]), K(1.4, { ...ST, p: [0, .83, 0], capo: 38, gd: b(.13, .14) }, [.28, .11, .04])];

/* ---------- stop alto: il pallone scende e la parte del corpo lo accompagna ---------- */
const SU = { p: [0, .85, -.08], gs: b(.12, -.13), t: 2, capo: -14, bd: fk(20, 40, 45), bs: fk(20, 40, 45) }, T0 = x => ({ ...SU, ...x, gd: gamba({ ...SU, ...x }, [0, .085, .13], 0, 8) });
const alto = (x, y) => [x, y, .10];
const S4 = {
  interno: [K(0, T0(), alto(.40, 2.3)), K(.55, { ...SU, capo: 14, gd: gamba(SU, [.27, .36, .04], 0, 72) }, alto(.45, .40)), K(.3, { ...SU, capo: 24, gd: gamba(SU, [.25, .15, .04], 0, 72) }, alto(.43, .17)), K(.5, T0({ capo: 18 }), alto(.55, .11)), K(.7, T0({ capo: 10 }), alto(.58, .11))],
  collo: [K(0, T0(), alto(.50, 2.3)), K(.55, { ...SU, capo: 14, gd: gamba(SU, [.43, .32, .10], -2, 0) }, alto(.53, .42)), K(.36, { ...SU, capo: 24, gd: gamba(SU, [.38, .13, .10], 4, 0) }, alto(.50, .22)), K(.45, T0({ capo: 18 }), alto(.56, .11)), K(.7, T0({ capo: 10 }), alto(.58, .11))],
  coscia: [K(0, T0(), alto(.26, 2.4)), K(.5, { ...SU, capo: 18, gd: fk(84, 84, 0, 10, 0) }, alto(.27, 1.06)), K(.3, { ...SU, capo: 24, gd: fk(58, 66, 0, 10, 0) }, alto(.29, .90)), K(.4, T0({ capo: 24 }), alto(.46, .11)), K(.8, T0({ capo: 14 }), alto(.54, .11))],
  petto: [K(0, T0(), alto(.22, 2.6)), K(.5, T0({ p: [.02, .81, -.08], t: -12, curva: -14, capo: 10, bd: fk(10, 50, 62), bs: fk(10, 50, 62) }), [.09, 1.33, 0]), K(.22, T0({ p: [-.02, .78, -.08], t: -10, curva: -6, capo: 22, bd: fk(10, 50, 62), bs: fk(10, 50, 62) }), [.10, 1.24, 0]), K(.6, T0({ capo: 26 }), [.50, .11, .02]), K(.8, T0({ capo: 16 }), [.56, .11, .02])]
};
const durs = [K(0, T0(), alto(.40, 2.3)), K(.55, { ...SU, capo: 14, gd: gamba(SU, [.27, .28, .04], 0, 72) }, alto(.45, .34)), K(.3, { ...SU, capo: 14, gd: gamba(SU, [.28, .30, .04], 0, 72) }, alto(.85, .85)), K(.4, T0({ capo: 4 }), alto(1.35, .5)), K(.7, T0({ capo: 4 }), alto(1.9, .11))];

/* ---------- finte: si esce sempre verso la destra dell'atleta con il destro (la sterzata esce a sinistra) ---------- */
const F = { t: 18, capo: 6 }, B0 = [.46, .11, .06], via = [ // uscita con l'esterno destro e cambio di passo
  K(.24, { ...F, p: [.12, .79, .02], yaw: 22, gs: b(.12, -.20, 0, 24, 0), gd: b(.42, .06, .05, 6, 0) }, [.60, .11, .22]),
  K(.24, { ...F, t: 24, p: [.36, .80, .22], yaw: 38, gs: b(.14, -.18, .03, 56, -20), gd: b(.60, .28, 0, 4, 38), bd: fk(-35, 80, 10), bs: fk(45, 80, 10) }, [1.00, .11, .62]),
  K(.24, { ...F, t: 24, p: [.74, .81, .48], yaw: 38, gs: b(1.02, .54, 0, 0, -38), gd: b(.60, .28, .03, 56, 38), bd: fk(45, 80, 10), bs: fk(-35, 80, 10) }, [1.55, .11, 1.05]),
  K(.55, { ...F, t: 20, p: [.78, .81, .50], yaw: 38, gs: b(1.02, .54, 0, 0, -38), gd: b(.60, .28, .03, 60, 38), bd: fk(45, 80, 10), bs: fk(-35, 80, 10) }, [1.85, .11, 1.3])];
const inizioF = K(0, { ...F, p: [0, .80, 0], gs: b(.16, -.13, 0, 6), gd: b(.02, .13, 0, 28) }, B0);
const FINTE = {
  corpo: [inizioF, K(.38, { ...F, p: [.04, .74, -.22], roll: -14, giro: -14, gs: b(.20, -.46, 0, 0, 24), gd: b(.04, .12, 0, 30, 0) }, [.50, .11, .06]), K(.16, { ...F, p: [.06, .74, -.22], roll: -14, giro: -14, gs: b(.20, -.46, 0, 0, 24), gd: b(.04, .12, 0, 34, 0) }, [.52, .11, .06]), ...via.map((k, i) => i ? k : K(.28, { ...k.posa, gs: b(.20, -.46, 0, 40, 10) }, k.palla)).map((k, i) => i === 1 ? K(k.sec, { ...k.posa, gs: b(.24, -.34, .05, 56, -10) }, k.palla) : k)],
  // dall'esterno verso l'interno, davanti al pallone, poi esterno dello stesso piede
  doppio: [inizioF, K(.24, { ...F, p: [.02, .81, -.04], gs: b(.16, -.18), gd: b(.52, .30, .12, 6, 10) }, B0), K(.20, { ...F, p: [.05, .80, -.10], giro: -10, gs: b(.16, -.18), gd: b(.74, .02, .14, 6, -8) }, B0), K(.22, { ...F, p: [.08, .77, -.12], roll: -8, giro: -14, gs: b(.16, -.18, 0, 10), gd: b(.48, -.20, 0, 0, -10) }, B0), K(.24, { ...F, p: [.08, .79, -.06], gs: b(.14, -.20, 0, 14), gd: b(.32, -.02, .08, 6, -4) }, [.48, .11, .10]), ...via],
  // il sinistro gira dall'interno verso l'esterno, poi si esce con l'esterno destro
  forbice: [inizioF, K(.24, { ...F, p: [.04, .81, .03], gd: b(.10, .15, 0, 8), gs: b(.60, .02, .14, 6, 0) }, B0), K(.20, { ...F, p: [.05, .79, -.02], roll: -6, giro: -10, gd: b(.10, .15, 0, 12), gs: b(.70, -.26, .10, 4, 6) }, B0), K(.22, { ...F, p: [.06, .75, -.14], roll: -12, giro: -12, gd: b(.10, .15, 0, 26), gs: b(.34, -.42, 0, 0, 22) }, B0), K(.26, { ...via[0].posa, gs: b(.34, -.42, 0, 26, 8) }, via[0].palla), K(.26, { ...via[1].posa, gs: b(.36, -.30, .05, 56, -10) }, via[1].palla), via[2], via[3]],
  // interno destro che taglia il pallone: si esce a sinistra
  sterzata: [inizioF, K(.30, { ...F, t: 12, p: [.10, .77, -.04], gs: b(.32, -.20, 0, 0, 0), gd: b(.36, .24, .14, 0, 20) }, [.56, .11, .06]), K(.20, { ...F, t: 10, p: [.16, .76, -.06], yaw: -20, gs: b(.32, -.20, 0, 0, 10), gd: b(.64, .20, .07, 0, -78) }, [.60, .11, .05]),
    K(.24, { ...F, t: 14, p: [.18, .77, -.10], yaw: -62, gs: b(.32, -.20, 0, 14, 50), gd: b(.56, -.02, .05, 0, -84) }, [.48, .11, -.38]), K(.26, { ...F, t: 24, p: [.22, .80, -.42], yaw: -90, gs: b(.24, -.20, .03, 56, 90), gd: b(.36, -.64, 0, 2, -90), bs: fk(-35, 80, 10), bd: fk(45, 80, 10) }, [.32, .11, -1.00]), K(.26, { ...F, t: 24, p: [.24, .81, -.86], yaw: -90, gs: b(.18, -1.18, 0, 0, 90), gd: b(.36, -.64, .03, 56, -90), bs: fk(45, 80, 10), bd: fk(-35, 80, 10) }, [.28, .11, -1.62]), K(.5, { ...F, t: 20, p: [.24, .81, -.90], yaw: -90, gs: b(.18, -1.18, 0, 0, 90), gd: b(.36, -.64, .03, 60, -90), bs: fk(45, 80, 10), bd: fk(-35, 80, 10) }, [.26, .11, -1.9])],
  // stesso piede: interno verso sinistra, subito esterno verso destra
  tocco: [inizioF, K(.26, { ...F, p: [.04, .79, -.05], gs: b(.18, -.17), gd: b(.34, .17, .05, 0, 34) }, [.48, .11, .06]), K(.20, { ...F, p: [.06, .77, -.12], giro: -12, roll: -6, gs: b(.18, -.17), gd: b(.38, .02, .05, 0, 30) }, [.54, .11, -.12]), K(.18, { ...F, p: [.06, .77, -.12], giro: -8, gs: b(.18, -.17, 0, 8), gd: b(.36, -.16, .06, 6, -8) }, [.56, .11, -.16]), K(.24, { ...via[0].posa, gs: b(.18, -.17, 0, 26) }, via[0].palla), ...via.slice(1)]
};
const lento = [inizioF, FINTE.corpo[1], FINTE.corpo[2], ...via.map(k => K(k.sec * 2.6, { ...k.posa, t: 4, capo: 34 }, v.medio(B0, k.palla, .55)))];

/* ---------- palleggio e testa ---------- */
const PAL = { ...SU, capo: 24 }, pal = (y, h, a = 0) => ({ ...PAL, gd: gamba(PAL, [.34, h, .10], a, 0) });
const palleggio = [K(0, pal(0, .30, 0), alto(.46, .43)), K(.42, pal(0, .12, 6), alto(.46, 1.02)), K(.42, pal(0, .30, 0), alto(.46, .43))], palMolle = [K(0, pal(0, .30, 30), alto(.50, .40)), K(.42, pal(0, .12, 34), alto(.95, .80)), K(.42, pal(0, .12, 34), alto(1.35, .11)), K(.8, pal(0, .12, 20), alto(1.6, .11))];
const TS = { gs: b(.05, -.13), gd: b(.17, .12, 0, 0, 8) }, mano = { bd: fk(52, 30, 4), bs: fk(52, 30, 4) }, larghe = { bd: fk(20, 60, 50), bs: fk(20, 60, 50) };
const testa = [K(0, { ...TS, ...mano, p: [0, .82, 0], t: 2, capo: 0 }, [.42, 1.20, 0]), K(.36, { ...TS, bd: fk(95, 20, 12), bs: fk(95, 20, 12), p: [0, .82, 0], t: -4, curva: -6, capo: -26 }, [.32, 2.05, 0]), K(.40, { ...TS, ...larghe, p: [.02, .855, 0], t: 6, curva: 4, capo: 4 }, [.42, 1.61, 0]), K(.24, { ...TS, ...larghe, p: [.05, .85, 0], t: 14, curva: 8, capo: 0 }, [1.2, 1.45, 0]), K(.7, { ...TS, ...larghe, p: [.05, .85, 0], t: 10, curva: 6, capo: 0 }, [2.6, .7, 0])];
testa[2].impatto = 1;
const testaNo = [testa[0], testa[1], K(.40, { ...TS, ...larghe, p: [.02, .84, 0], t: 0, curva: 2, capo: 44 }, [.24, 1.72, 0]), K(.3, { ...TS, ...larghe, p: [.0, .83, 0], t: -2, capo: 52 }, [.34, 2.02, 0]), K(.8, { ...TS, ...larghe, p: [.0, .83, 0], t: -4, capo: 20 }, [-.45, 1.2, .1])];

/* ---------- elenco ----------
   impatto = punto del pallone da colpire visto da dietro, in raggi: [destra, alto]. */
export const TECNICA = {
  stop: { inq: [-.62, 1.75], k: stop, errori: { rigido, talloni, sotto } }, orientato: { inq: [-.60, 1.75], gradi: 34, k: orientato, errori: { sotto, talloni } }, apertura: { inq: [-1.45, 1.35], gradi: 24, k: apertura, errori: { chiuso, sotto: chiuso } },
  'alto-interno': { inq: [-.7, 1.3], h: 2.5, k: S4.interno, errori: { rimbalza: durs } }, 'alto-collo': { inq: [-.7, 1.3], h: 2.5, k: S4.collo, errori: { rimbalza: durs } }, 'alto-coscia': { inq: [-.7, 1.3], h: 2.5, k: S4.coscia, errori: { rimbalza: durs } }, 'alto-petto': { inq: [-.7, 1.3], h: 2.5, k: S4.petto, errori: { rimbalza: durs } },
  passaggio: TIRO({ colpo: 'interno', forza: .1, volo: [3.6, .11, PZ] }, [0, 0]),
  corpo: { finta: 1, k: FINTE.corpo }, doppio: { finta: 1, k: FINTE.doppio }, forbice: { finta: 1, k: FINTE.forbice }, sterzata: { finta: 1, gradi: 40, inq: [-.95, 1.45], k: FINTE.sterzata }, tocco: { finta: 1, k: FINTE.tocco },
  stretta: { corsa: .55, spinta: .10, errori: { occhi: { capo: 1 }, lunga: { spinta: .75 } } }, veloce: { corsa: .85, spinta: .62, errori: { occhi: { capo: 1 }, lunga: { spinta: 1.5 } } },
  palleggio: { inq: [-.7, 1.35], giro: 1, k: palleggio, errori: { molle: palMolle } }, testa: { inq: [-.7, 1.6], h: 2.35, k: testa, errori: { testa: testaNo } },
  facile: TIRO({ colpo: 'interno', forza: .45, volo: [3.4, .45, PZ] }, [0, 0]),
  giro: TIRO({ colpo: 'interno', forza: .75, attraversa: -20, volo: [3.3, 1.15, PZ + .35] }, [.42, -.28]),
  incrociare: TIRO({ colpo: 'collo', forza: .75, sopra: 6, attraversa: -8, volo: [3.6, .18, PZ] }, [0, .12]),
  collo: TIRO({ colpo: 'collo', forza: 1, volo: [3.8, .75, PZ] }, [0, 0]),
  volo: TIRO({ colpo: 'collo', forza: .55, y: .36, prima: [.05, 1.05, PZ], volo: [3.5, .9, PZ] }, [0, 0]),
  pallonetto: TIRO({ colpo: 'sotto', forza: .35, breve: 1, volo: [2.0, 2.0, PZ] }, [0, -.62]),
  cross: TIRO({ colpo: 'interno', forza: .8, attraversa: -14, volo: [2.8, 1.7, PZ + .2] }, [.34, -.38])
};
// Senza pallone: riscaldamento e defaticamento.
const passo = (d, s, sec) => ({ sec, posa: posa({ p: [0, .87, 0], t: 3, capo: 0, gd: b(d[0], .09, d[1], d[2]), gs: b(s[0], -.09, s[1], s[2]), bd: fk(d[3], 18, 9), bs: fk(-d[3], 18, 9) }), palla: [0, .11, 0] });
const anca = (h, k, ab, sec, pf = 0) => ({ sec, posa: posa({ p: [0, .875, -.09], t: 2, capo: 4, gs: b(.10, -.11), gd: fk(h, k, ab, pf), bd: fk(10, 20, 55), bs: fk(10, 20, 55) }), palla: [0, .11, 0] });
TECNICA.cammina = { libero: 1, giro: 1, inq: [-.9, .95], terra: .93, k: [passo([.36, 0, -6, -20], [-.16, 0, 38], 0), passo([.10, 0, 0, 0], [.14, .09, 12], .28), passo([-.16, 0, 38, 20], [.36, 0, -6], .28), passo([.14, .09, 12, 0], [.10, 0, 0], .28), passo([.36, 0, -6, -20], [-.16, 0, 38], .28)], errori: {} };
TECNICA.mobilita = { libero: 1, giro: 1, gradi: 50, inq: [-.8, .95], k: [anca(70, 85, 0, 0), anca(66, 85, 28, .8, 20), anca(38, 80, 42, .8, -10), anca(14, 70, 18, .8, 15), anca(40, 82, 2, .8, -10), anca(70, 85, 0, .8)], errori: {} };
for (const x of Object.values(TECNICA)) if (x.finta) { x.inq ||= [-.75, 1.75]; x.gradi ||= 32; x.errori = { lento }; }

/* ---------- tempo: curva morbida che passa da ogni posa senza fermarsi all'impatto ---------- */
const foglie = (o, s = [], f = []) => { if (typeof o === 'number') f.push([s, o]); else for (const k of Object.keys(o)) foglie(o[k], [...s, k], f); return f; };
const ORD = ['p', 't', 'yaw', 'roll', 'curva', 'giro', 'capo', 'gira', 'bd', 'bs', 'gd', 'gs'], piena = p => { const o = {}; for (const k of ORD) o[k] = p[k]; for (const l of ['bd', 'bs']) o[l] = { fk: [0, 1, 2].map(i => p[l].fk[i] || 0) }; if (p.gd.fk) o.gd = { fk: [0, 1, 2, 3, 4].map(i => p.gd.fk[i] || 0) }; return o; };
const memo = new WeakMap();
function curva(k) {
  let c = memo.get(k); if (c) return c; let T = 0; const x = k.map(q => T += q.sec), fo = k.map(q => foglie(piena(q.posa))), via = fo[0].map(q => q[0]), n = k.length;
  const Y = via.map((_, i) => fo.map(q => q[i][1])), M = Y.map(y => { const d = y.slice(1).map((q, i) => (q - y[i]) / (x[i + 1] - x[i])); return y.map((_, i) => { if (!i || i === n - 1) return 0; const a = d[i - 1], b = d[i]; if (a * b <= 0) return 0; const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / a + w2 / b); }); });
  c = { x, via, Y, M, T }; memo.set(k, c); return c;
}
export function posaAl(k, t) {
  const c = curva(k); t = Math.max(0, Math.min(c.T - 1e-6, t)); let i = 0; while (i < k.length - 2 && t >= c.x[i + 1]) i++;
  const h = c.x[i + 1] - c.x[i], u = (t - c.x[i]) / h, u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, e = u3 - 2 * u2 + u, f = -2 * u3 + 3 * u2, g = u3 - u2, p = {};
  c.via.forEach((s, n) => { const y = c.Y[n], m = c.M[n], val = a * y[i] + e * h * m[i] + f * y[i + 1] + g * h * m[i + 1]; let o = p; for (let q = 0; q < s.length - 1; q++) o = o[s[q]] ||= (/^\d+$/.test(s[q + 1]) ? [] : {}); o[s[s.length - 1]] = val; });
  const A = k[i].palla, Z = k[i + 1].palla, cade = Z[1] < A[1] - .4 && !k[i].impatto ? u * u : u, palla = [A[0] + (Z[0] - A[0]) * u, A[1] + (Z[1] - A[1]) * cade, A[2] + (Z[2] - A[2]) * u];
  return { p, palla, i };
}
export const durataTec = id => TECNICA[id].corsa ? .8 / TECNICA[id].corsa : curva(TECNICA[id].k).T;
export const tempoImpatto = id => { const k = TECNICA[id].k; if (!k) return 0; let t = 0; for (const q of k) { t += q.sec; if (q.impatto) return t; } return t; };

// Punti del corpo e pallone al tempo t. piede: 'd' o 's'.
export function scenaTec(id, t, { piede = 'd', errore = null } = {}) {
  const T = TECNICA[id]; let j, palla, suolo = 0, alfa = 1;
  if (T.corsa) {
    const E = errore ? T.errori[errore] : {}, tt = t * T.corsa, u = (((tt - .7) / .8) % 1 + 1) % 1, sp = E.spinta ?? T.spinta; const q = scena('scatti', tt);
    j = q.j; suolo = q.suolo; palla = [.56 + sp * 4 * u * (1 - u), .11, .10]; if (E.capo) { j = structuredClone(j); const c = .9; j.viso = [Math.cos(c), -Math.sin(c), 0]; j.T = v.piu(j.T, [.05, -.035, 0]); }
    const att = [{ tipo: 'pallone', c: palla, rot: suolo * 5 }]; return finisci(j, att, piede, suolo, 1);
  }
  const k = errore ? T.errori[errore] : T.k, D = curva(k).T, r = ((t % D) + D) % D, q = posaAl(k, r); j = risolvi(q.p); palla = q.palla;
  if (!T.giro) alfa = Math.max(.02, Math.min(1, r / .12, (D - r) / .12));
  return finisci(j, T.libero ? [] : [{ tipo: 'pallone', c: palla, rot: palla[0] * 6 }], piede, T.terra ? T.terra * t : 0, alfa);
}
function finisci(j, att, piede, suolo, alfa) { return piede === 's' ? { j: specchia(j, 'z'), att: specchiaAttrezzi(att, 'z'), suolo, alfa } : { j, att, suolo, alfa }; }
const gradiDi = (T, piede) => { const g = T.gradi ?? 16; return piede === 's' ? 180 - g : g; };
function inqDi(T, piede) { const [a, z] = T.inq || [-.95, 1.55], h = T.h || 1.92, w = z - a; return { x: piede === 's' ? -z : a, y: -h, w, h: h + .14 }; }

export function dipingiCorpo(ctx, area, id, t, { piede, errore, segno } = {}) {
  const T = TECNICA[id], q = scenaTec(id, t, { piede, errore }), pr = disegna(ctx, area, q.j, q.att, { gradi: gradiDi(T, piede), inq: inqDi(T, piede), suolo: q.suolo, alfa: q.alfa, chiaro: piede });
  if (segno) { ctx.font = '700 17px Tabellone, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = segno === 'si' ? '#3DA5FF' : '#FFB020'; ctx.fillText(segno === 'si' ? 'GIUSTO' : 'SBAGLIATO', area.x + 12, area.y + area.h - 12); }
  return pr;
}

// Dettaglio: stessa scena vista da vicino, traccia del piede, distanza del piede d'appoggio, punto da colpire.
export function dipingiPiede(ctx, area, id, t, { piede }) {
  const T = TECNICA[id], s = piede === 's' ? -1 : 1, larg = 1.25, W = area.w, H = area.h, alt = larg * H / W;
  const finto = T.calcio, cx = finto ? .02 : T.corsa ? .45 : id.startsWith('alto') || id === 'palleggio' ? .35 : id === 'testa' ? .3 : id === 'apertura' ? .05 : .45, cy = id === 'alto-coscia' ? .95 : id === 'alto-petto' ? 1.35 : id === 'testa' ? 1.6 : .36;
  const q = scenaTec(id, t, { piede }), g = gradiDi(T, piede), inq = { x: s > 0 ? cx - larg / 2 : -cx - larg / 2, y: -cy - alt / 2, w: larg, h: alt };
  const pr = disegna(ctx, area, q.j, q.att, { gradi: g, inq, suolo: q.suolo, alfa: q.alfa, chiaro: piede });
  if (!finto) return;
  const D = curva(T.k).T, r = t % D, ti = tempoImpatto(id), P = [];
  for (let x = ti - .2; x <= Math.min(r, ti + .3); x += .02) P.push(pr(scenaTec(id, x, { piede }).j['palla' + (piede === 's' ? 's' : 'd')]));
  if (P.length > 1) { ctx.save(); ctx.beginPath(); ctx.rect(area.x, area.y, W, H); ctx.clip(); ctx.strokeStyle = '#3DA5FF'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); }
  // riquadro: pallone visto da dietro con il punto da colpire e il piede d'appoggio visto dall'alto
  const R = Math.min(27, W * .085), x0 = area.x + W - R - 16, y0 = area.y + R + 34, [ix, iy] = T.impatto, X = x0 + ix * s * R, Y = y0 - iy * R;
  ctx.fillStyle = 'rgba(8,13,24,.86)'; ctx.beginPath(); ctx.roundRect(x0 - R - 12, y0 - R - 28, 2 * R + 24, 4 * R + 74, 12); ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '600 13px Tabellone, sans-serif'; ctx.fillStyle = '#F3F7FC'; ctx.fillText('Colpisci qui', x0, y0 - R - 10); pallone(ctx, x0, y0, R, .4);
  ctx.fillStyle = '#3DA5FF'; ctx.strokeStyle = '#080D18'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, 7, 0, 7); ctx.fill(); ctx.stroke();
  const y1 = y0 + 2 * R + 32, r2 = R * .55, bx = x0 + s * R * .45, ax = x0 - s * R * .72; ctx.fillStyle = '#F3F7FC'; ctx.fillText('Appoggio', x0, y0 + R + 20); pallone(ctx, bx, y1, r2, .2);
  ctx.fillStyle = '#DCE8F7'; ctx.beginPath(); ctx.ellipse(ax, y1, r2 * .32, r2 * .95, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#9FB0C6'; ctx.fillText('15-20 cm', x0, y1 + r2 + 16);
}
