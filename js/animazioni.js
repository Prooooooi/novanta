// Pose e tempi di ogni esercizio. Ogni posa contiene solo numeri: le mescola figura.js.
import { risolvi, mescola, specchia, specchiaAttrezzi, camera, v } from './figura.js';

const RAD = Math.PI / 180;
const piede = (x, z, a = 0, yaw = 0) => ({ b: [x, 0, z], a, yaw });
const tubo = (a, b, r = .022, col = 'ferro', extra = 0) => ({ tipo: 'tubo', a, b, r, col, extra });
const elast = (a, b) => ({ tipo: 'elastico', a, b, r: .010, col: 'elastico', extra: .03 });
const scat = (c, m, col, extra) => ({ tipo: 'scatola', c, m, col, extra });
const fk = (...a) => ({ fk: a });
const DRITTE = { bd: fk(6, 10, 9), bs: fk(6, 10, 9) };
const sposta = (p, d) => { const q = structuredClone(p); d(q); return q; };

// Corpo dritto a faccia in giù, appoggiato sulle punte dei piedi: e = inclinazione in gradi.
function asse(e, mani, altro = {}) {
  const A = [.056, .142], d = [Math.cos(e * RAD), Math.sin(e * RAD)];
  return { p: [A[0] + .8188 * d[0], A[1] + .8188 * d[1], 0], t: 90 - e, capo: -12, gd: piede(0, .08, 80), gs: piede(0, -.08, 80), bd: { m: [...mani, .24], polo: [-1, .3, .7] }, bs: { m: [...mani, -.24], polo: [-1, .3, -.7] }, ...altro };
}

/* ---------- attrezzi ---------- */
// Torre: montanti in x0, tutto il resto davanti (verso = 1) o dall'altra parte (verso = -1).
export function torre(x0 = 0, verso = 1) {
  const X = d => x0 + d * verso, o = [];
  for (const z of [-.30, .30]) {
    o.push(tubo([X(0), 0, z], [X(0), 2.12, z], .026), tubo([X(0), 2.12, z], [X(.30), 2.25, z], .024));
    o.push(tubo([X(-.35), .03, z], [X(.72), .03, z], .028, 'ferroS'), tubo([X(-.28), .05, z], [X(0), .55, z], .02, 'ferroS'));
    o.push(tubo([X(0), 1.21, z], [X(.46), 1.21, z], .02), tubo([X(.46), 1.21, z], [X(.46), 1.36, z], .018), scat([X(.17), 1.235, z], [.28, .05, .1], 'imbott'));
    o.push(tubo([X(.50), .03, z], [X(.50), .12, z], .014, 'ferroS'), tubo([X(.50), .12, z], [X(.70), .12, z], .016), tubo([X(.70), .12, z], [X(.70), .03, z], .014, 'ferroS'));
  }
  o.push(tubo([X(.30), 2.25, -.42], [X(.30), 2.25, .42], .018), tubo([X(0), .90, -.30], [X(0), .90, .30], .018), tubo([X(-.33), .03, -.30], [X(-.33), .03, .30], .024, 'ferroS'), tubo([X(0), 1.5, -.30], [X(0), 1.5, .30], .018));
  o.push(scat([X(.05), 1.54, 0], [.06, .46, .28], 'imbott'));
  return o;
}
// Sedia: x = bordo del sedile verso l'atleta, verso = da che parte continua.
const sedia = (x, verso) => {
  const X = d => x + d * verso, o = [scat([X(.2), .455, 0], [.4, .04, .40], 'legno'), scat([X(.39), .72, 0], [.03, .28, .40], 'legno')];
  for (const z of [-.18, .18]) o.push(tubo([X(.03), 0, z], [X(.03), .44, z], .016, 'ferroS'), tubo([X(.38), 0, z], [X(.38), .84, z], .016, 'ferroS'));
  return o;
};
const peso = j => { const c = v.medio(j.mand, j.mans); return [tubo(v.piu(c, [.02, -.07, 0]), v.piu(c, [.02, .07, 0]), .018, 'ferroS', .05), { tipo: 'palla', c: v.piu(c, [.02, .08, 0]), r: .05 }, { tipo: 'palla', c: v.piu(c, [.02, -.08, 0]), r: .05 }]; };

/* ---------- pose di base ---------- */
const inPiedi = { p: [0, .897, 0], t: 0, gd: piede(.13, .10, 0, 8), gs: piede(.13, -.10, 0, 8), ...DRITTE };
const mani = (x, y, z, polo) => ({ bd: { m: [x, y, z], ...(polo && { polo: [polo[0], polo[1], polo[2]] }) }, bs: { m: [x, y, -z], ...(polo && { polo: [polo[0], polo[1], -polo[2]] }) } });
const alPetto = { bd: { l: [.20, -.14, .05], polo: [0, -1, .35] }, bs: { l: [.20, -.14, .05], polo: [0, -1, -.35] } };
const squatSu = { ...inPiedi, gd: piede(.13, .16, 0, 18), gs: piede(.13, -.16, 0, 18) };
const squatGiu = { ...squatSu, p: [-.20, .47, 0], t: 38, curva: -6, capo: -22 };
const affSu = { ...inPiedi, p: [-.02, .885, 0] };
const affGiu = { p: [-.42, .50, 0], t: 8, gd: piede(.13, .10), gs: piede(-.88, -.10, 58), ...DRITTE };
const affMezzo = sposta(mescola(affSu, affGiu, .5), q => { q.gs.b[1] = .10; q.p[1] = .80; });
const supino = { p: [0, .11, 0], t: -90, capo: 8, ...mani(-.02, .06, .25, [0, .6, 1]) };
const ponteGiu = { ...supino, gd: piede(.53, .10), gs: piede(.53, -.10) };
const ponteSu = { ...ponteGiu, p: [-.07, .335, 0], t: -119, capo: 32 };
const bulgSu = { p: [-.10, .845, 0], t: 6, gd: piede(.13, .09), gs: { cav: [-.655, .575, -.10], fw: [-1, -.22, 0], polo: [1, -.9, 0] }, ...DRITTE };
const bulgGiu = { ...bulgSu, p: [-.20, .52, 0], t: 14, capo: -8 };
const tavolo = { fk: [90, 88] };
const deadBase = { p: [0, .11, 0], t: -90, capo: 8, gd: tavolo, gs: tavolo, bd: fk(90, 0), bs: fk(90, 0) };
const seduto = { p: [0, .11, 0], t: 4, gd: { cav: [.74, .085, .09], fw: [.12, 1, 0], polo: [0, 1, 0] }, gs: { cav: [.74, .085, -.09], fw: [.12, 1, 0], polo: [0, 1, 0] } };
const trazGiu = { p: [.215, 1.205, 0], t: 0, capo: -8, gd: fk(30, 78, 0, 25), gs: fk(30, 78, 0, 25), ...mani(.30, 2.25, .25, [-.35, -1, .5]) };
const trazSu = { ...trazGiu, p: [.225, 1.665, 0], t: -10, capo: -2, gd: fk(26, 78, 0, 25), gs: fk(26, 78, 0, 25) };
const dipSu = { p: [.30, 1.335, 0], t: 6, gd: fk(50, 95, 0, 20), gs: fk(50, 95, 0, 20), ...mani(.32, 1.25, .28, [-1, .1, .2]) };
const dipGiu = { ...dipSu, p: [.32, 1.135, 0], t: 20, capo: -10, gd: fk(62, 95, 0, 20), gs: fk(62, 95, 0, 20) };
const ginSu0 = { p: [.20, 1.12, 0], t: 0, ...mani(.44, 1.30, .28, [-1, -1.2, .3]), gd: fk(6, 10, 0, 20), gs: fk(6, 10, 0, 20) };
const remSu = { ...asseSupino(30.6), ...mani(0, .90, .21, [.2, -1, .15]) };
const remGiu = { ...asseSupino(13.4), ...mani(0, .90, .21, [.2, -1, .15]) };
function asseSupino(e) { const c = Math.cos(e * RAD), s = Math.sin(e * RAD), A = [1.03, .10]; return { p: [A[0] - .8188 * c, A[1] + .8188 * s, 0], t: -(90 - e), capo: 10, gd: { cav: [...A, .08], fw: [.35, 1, 0], polo: [0, 1, 0] }, gs: { cav: [...A, -.08], fw: [.35, 1, 0], polo: [0, 1, 0] } }; }
const latoSu = { p: [-.05, .352, 0], yaw: 90, roll: 77, gd: { cav: [.728, .075, 0], fw: [0, 0, 1], polo: [0, 0, 1] }, gs: { cav: [.728, .165, 0], fw: [0, 0, 1], polo: [0, 0, 1] }, bd: { m: [-.56, .05, .27], polo: [0, -1, -.4] }, bs: { l: [.05, -.40, .13], polo: [0, 1, -.3] } };
const latoGiu = sposta(latoSu, q => { q.p[1] = .175; q.p[0] = -.04; q.roll = 62; q.gd.cav = [.72, .075, 0]; });
const addSu = { p: [-.05, .475, 0], yaw: 90, roll: 90, gs: fk(0, 72), gd: fk(8, 14, 24), bd: { m: [-.55, .05, .27], polo: [0, -1, -.4] }, bs: { l: [.05, -.40, .13], polo: [0, 1, -.3] } };
const cicB = { p: [0, .11, 0], t: -90, curva: 30, capo: 22, bd: { l: [.03, .17, .15], polo: [0, .2, 1] }, bs: { l: [.03, .17, .15], polo: [0, .2, -1] } };
const rotB = { p: [0, .86, 0], t: 4, gd: piede(.13, .16, 0, 8), gs: piede(.13, -.16, 0, 8) };
const poloSp = [.1, -1, .5];

/* ---------- animazioni ----------
   fasi: [posa, secondi, etichetta, 'giu' se è la discesa]; la prima posa è quella di partenza.
   specchio: come si fa l'altro lato. alterna: una ripetizione comprende i due lati. */
const FASE = (posa, sec, testo = '', giu = '') => ({ posa, sec, testo, giu });
export const ANIM = {
  corsa: { gradi: 25, da: sposta(inPiedi, q => { q.p[1] = .87; q.t = 5; q.gd = piede(.13, .10, 8); q.gs = { b: [.17, .40, -.10], a: 25 }; q.bd = fk(38, 85, 8); q.bs = fk(-32, 85, 8); }),
    fasi: [FASE(sposta(inPiedi, q => { q.p[1] = .85; q.t = 5; q.gd = piede(.13, .10, 14); q.gs = piede(.13, -.10, 14); q.bd = fk(3, 85, 8); q.bs = fk(3, 85, 8); }), .22), FASE(sposta(inPiedi, q => { q.p[1] = .87; q.t = 5; q.gs = piede(.13, -.10, 8); q.gd = { b: [.17, .40, .10], a: 25 }; q.bs = fk(38, 85, 8); q.bd = fk(-32, 85, 8); }), .22), FASE(sposta(inPiedi, q => { q.p[1] = .85; q.t = 5; q.gd = piede(.13, .10, 14); q.gs = piede(.13, -.10, 14); q.bd = fk(3, 85, 8); q.bs = fk(3, 85, 8); }), .22), FASE('da', .22)],
    muscoli: ['quadricipiti', 'polpacci', 'glutei'], errore: q => { q.t = -14; q.curva = -6; } },
  cerchi: { gradi: 30, lineare: 1, da: { ...inPiedi, bd: fk(0, 4, 14), bs: fk(0, 4, 14) }, fasi: [FASE({ ...inPiedi, bd: fk(180, 4, 14), bs: fk(180, 4, 14) }, 1.2, 'Su'), FASE({ ...inPiedi, bd: fk(360, 4, 14), bs: fk(360, 4, 14) }, 1.2, 'Dietro e giù')],
    muscoli: ['spalle', 'schiena'], errore: q => { q.t = -10; q.curva = -14; } },
  squat: { gradi: 30, da: { ...squatSu, bd: fk(30, 8, 6), bs: fk(30, 8, 6) }, fasi: [FASE({ ...squatGiu, bd: fk(118, 4, 4), bs: fk(118, 4, 4) }, 1.8, 'Scendi', 'giu'), FASE('da', 1.2, 'Sali')],
    muscoli: ['quadricipiti', 'glutei'], errore: q => { q.curva = 34; q.capo = 20; } },
  affondi: { gradi: 25, specchio: 'z', alterna: 1, da: affSu, fasi: [FASE(affMezzo, .8, 'Passo'), FASE(affGiu, 1, 'Scendi', 'giu'), FASE(affMezzo, .8, 'Spingi'), FASE('da', .7, 'Torna')],
    muscoli: ['quadricipiti', 'glutei'], errore: q => { q.t = 40; q.curva = 15; } },
  ponte: { gradi: 20, da: ponteGiu, fasi: [FASE(ponteSu, 1.2, 'Sali'), FASE(ponteSu, .6, 'Stringi'), FASE('da', 1.4, 'Scendi', 'giu')],
    muscoli: ['glutei', 'femorali'], errore: q => { if (q.p[1] > .2) { q.p = [-.05, .21, 0]; q.t = -102; q.capo = 18; } } },
  'piegamenti-facili': { gradi: 25, attrezzi: () => [scat([1.33, .225, 0], [.42, .45, .80], 'legno')], da: asse(40, [1.17, .475]), fasi: [FASE(asse(25, [1.17, .475]), 1.8, 'Scendi', 'giu'), FASE('da', 1.2, 'Spingi')],
    muscoli: ['petto', 'tricipiti', 'spalle'], errore: q => { q.p[1] -= .10; q.curva = -26; } },
  bulgaro: { gradi: 25, specchio: 'z', attrezzi: () => [...sedia(-.63, -1), scat([-1.08, 1.0, 0], [.05, 2, 1.3], 'muro', -.6)], da: bulgSu, fasi: [FASE(bulgGiu, 2, 'Scendi', 'giu'), FASE('da', 1.3, 'Sali')],
    muscoli: ['quadricipiti', 'glutei'], errore: q => { q.t += 30; q.curva = 14; } },
  'squat-peso': { gradi: 30, attrezzi: j => peso(j), da: { ...squatSu, ...alPetto }, fasi: [FASE({ ...squatGiu, t: 32, ...alPetto }, 3, 'Scendi', 'giu'), FASE({ ...squatGiu, t: 32, ...alPetto }, 1, 'Fermo'), FASE('da', 1.4, 'Sali')],
    muscoli: ['quadricipiti', 'glutei'], errore: q => { q.curva = 30; q.capo = 18; } },
  trazioni: { gradi: 38, attrezzi: j => { const s = l => v.piu(j['gin' + l], [-.05, -.055, 0]); return [...torre(), elast([.30, 2.25, .03], s('d')), elast([.30, 2.25, -.03], s('s')), elast(s('d'), s('s'))]; }, da: trazGiu, fasi: [FASE(trazSu, 1.4, 'Sali'), FASE('da', 2.6, 'Scendi piano', 'giu')],
    muscoli: ['schiena', 'bicipiti'], errore: q => { q.gd = fk(78, 60, 0, 20); q.gs = fk(20, 60, 0, 20); q.t -= 8; q.p[0] += .03; } },
  legcurl: { gradi: 18, attrezzi: j => [scat([v.medio(j.tald, j.tals)[0], .008, 0], [.22, .016, .42], 'calze')], da: lcurl(.40), fasi: [FASE(lcurl(.74), 2.4, 'Allunga piano', 'giu'), FASE('da', 1.6, 'Torna')],
    muscoli: ['femorali', 'glutei'], errore: q => { q.p[1] = Math.max(.115, q.p[1] - .14); q.t = -92; q.capo = 8; } },
  'legcurl-andata': { gradi: 18, attrezzi: j => [scat([v.medio(j.tald, j.tals)[0], .008, 0], [.22, .016, .42], 'calze')], da: lcurl(.40), fasi: [FASE(lcurl(.74), 3, 'Allunga piano', 'giu'), FASE({ ...supino, ...lgambe(.78) }, .8, 'Appoggia'), FASE({ ...supino, ...lgambe(.40) }, 1.2, 'Riporta i piedi'), FASE('da', 1, 'Alza il bacino')], muscoli: ['femorali', 'glutei'] },
  polpacci: { gradi: 25, specchio: 'z', attrezzi: () => [scat([.17, .09, 0], [.34, .18, .7], 'legno'), scat([.60, 1, 0], [.05, 2, 1.1], 'muro', -.5)], da: polp(-16), fasi: [FASE(polp(38), 1.2, 'Sali'), FASE(polp(38), 1, 'Fermo'), FASE('da', 1.8, 'Scendi piano', 'giu')],
    muscoli: ['polpacci'], errore: q => { q.p[1] -= .05; q.p[0] -= .02; q.t = 10; } },
  ginocchia: { gradi: 32, attrezzi: () => torre(), da: ginSu0, fasi: [FASE({ ...ginSu0, t: -6, curva: 6, gd: fk(112, 112, 0, 20), gs: fk(112, 112, 0, 20) }, 1.3, 'Su le ginocchia'), FASE('da', 1.7, 'Scendi piano', 'giu')],
    muscoli: ['addominali'], errore: q => { q.gd = fk(-28, 30, 0, 20); q.gs = fk(-28, 30, 0, 20); q.curva = -10; } },
  'ginocchia-tese': { gradi: 32, attrezzi: () => torre(), da: ginSu0, fasi: [FASE({ ...ginSu0, t: -6, curva: 6, gd: fk(88, 16, 0, 20), gs: fk(88, 16, 0, 20) }, 1.5, 'Su le gambe'), FASE('da', 2, 'Scendi piano', 'giu')], muscoli: ['addominali'] },
  plank: { gradi: 20, tenuta: 1, da: plk(0), fasi: [FASE(plk(.006), 1.6), FASE('da', 1.6)], muscoli: ['addominali', 'glutei'], errore: q => { q.p[1] -= .13; q.t = 92; q.curva = -34; q.capo = 0; } },
  salto: { gradi: 12, taglio: 1, da: squatSu, fasi: [
      FASE({ ...squatSu, p: [-.16, .60, 0], t: 42, capo: -20, bd: fk(-50, 10, 8), bs: fk(-50, 10, 8) }, .8, 'Carica'),
      FASE({ ...squatSu, p: [.36, .90, 0], t: 22, gd: piede(.13, .16, 58, 0), gs: piede(.13, -.16, 58, 0), bd: fk(150, 10, 8), bs: fk(150, 10, 8) }, .28, 'Salta'),
      FASE({ ...squatSu, p: [1.02, 1.02, 0], t: 18, gd: { b: [1.24, .40, .14], a: 5, yaw: 0 }, gs: { b: [1.24, .40, -.14], a: 5, yaw: 0 }, bd: fk(110, 15, 8), bs: fk(110, 15, 8) }, .30, 'Vola'),
      FASE({ ...squatSu, p: [1.42, .58, 0], t: 36, capo: -18, gd: piede(1.75, .16, 0, 18), gs: piede(1.75, -.16, 0, 18), bd: fk(85, 10, 6), bs: fk(85, 10, 6) }, .30, 'Atterra morbido'),
      FASE({ ...squatSu, p: [1.42, .55, 0], t: 36, capo: -18, gd: piede(1.75, .16, 0, 18), gs: piede(1.75, -.16, 0, 18), bd: fk(85, 10, 6), bs: fk(85, 10, 6) }, .5, 'Fermo'),
      FASE({ ...squatSu, p: [1.62, .893, 0], gd: piede(1.75, .16, 0, 18), gs: piede(1.75, -.16, 0, 18) }, .8, 'Rialzati')],
    muscoli: ['quadricipiti', 'glutei', 'polpacci'], errore: q => { if (q.p[0] > 1.3 && q.p[1] < .8) { for (const l of ['gd', 'gs']) q[l] = { ...q[l], polo: [1, 0, l === 'gd' ? -.75 : .75] }; } }, erroreGradi: 72 },
  scatti: { gradi: 12, lineare: 1, suolo: .59 / .20, da: scat4(0), fasi: [FASE(scat4(1), .20), FASE(scat4(2), .20), FASE(scat4(3), .20), FASE('da', .20)], muscoli: ['glutei', 'femorali', 'polpacci'], errore: q => { q.t = -8; q.curva = -8; } },
  'affondi-indietro': { gradi: 25, specchio: 'z', da: affSu, fasi: [FASE(affMezzo, .8, 'Passo lungo'), FASE(affGiu, 1.1, 'Scendi', 'giu'), FASE(affMezzo, .7, 'Spingi'), FASE('da', .6, 'Torna')],
    muscoli: ['quadricipiti', 'glutei'], errore: q => { if (q.gs.b[0] < -.3) { q.t = 40; q.curva = 15; } } },
  'ponte-una': { gradi: 20, specchio: 'z', da: { ...ponteGiu, gs: fk(40, 6, 0, 0) }, fasi: [FASE({ ...ponteSu, gs: fk(6, 6, 0, 0) }, 1.2, 'Sali'), FASE({ ...ponteSu, gs: fk(6, 6, 0, 0) }, 1, 'Fermo'), FASE('da', 1.4, 'Scendi', 'giu')],
    muscoli: ['glutei', 'femorali'], errore: q => { if (q.p[1] > .2) { q.p = [-.05, .22, 0]; q.t = -103; q.roll = -14; q.capo = 18; } } },
  'laterale-adduttori': { gradi: 12, tenuta: 1, specchio: 'x', attrezzi: () => sedia(.26, 1), da: addSu, fasi: [FASE(sposta(addSu, q => { q.p[1] += .005; }), 1.6), FASE('da', 1.6)], muscoli: ['adduttori', 'obliqui'], errore: q => { q.p[1] = .37; q.roll = 77; q.gs = fk(0, 72, 14); q.gd = fk(8, 14, 6); } },
  dip: { gradi: 32, attrezzi: j => [...torre(), elast([.30, 1.23, .28], v.piu(j.gind, [-.03, -.055, 0])), elast([.30, 1.23, -.28], v.piu(j.gins, [-.03, -.055, 0])), elast(v.piu(j.gind, [-.03, -.055, 0]), v.piu(j.gins, [-.03, -.055, 0]))], da: dipSu, fasi: [FASE(dipGiu, 2.2, 'Scendi', 'giu'), FASE('da', 1.4, 'Spingi')],
    muscoli: ['petto', 'tricipiti'], errore: q => { if (q.p[1] < 1.25) q.p[1] -= .13; } },
  rematore: { gradi: 22, attrezzi: () => torre(0, 1), da: remGiu, fasi: [FASE(remSu, 1.3, 'Tira il petto'), FASE('da', 1.9, 'Scendi piano', 'giu')], muscoli: ['schiena', 'bicipiti'], errore: q => { q.p[1] -= .14; q.curva = 24; } },
  deadbug: { gradi: 22, specchio: 'z', alterna: 1, da: deadBase, fasi: [FASE({ ...deadBase, bs: fk(168, 0), gd: fk(12, 6) }, 1.8, 'Allunga'), FASE('da', 1.2, 'Torna')], muscoli: ['addominali'], errore: q => { q.p[1] = .15; q.t = -78; q.curva = -24; } },
  piegamenti: { gradi: 25, attrezzi: () => torre(1.93, -1), da: asse(23.5, [1.30, .155]), fasi: [FASE(asse(6.5, [1.30, .155]), 1.8, 'Scendi', 'giu'), FASE('da', 1.2, 'Spingi')], muscoli: ['petto', 'tricipiti', 'spalle'], errore: q => { q.p[1] = Math.max(.14, q.p[1] - .12); q.curva = -26; } },
  'rematore-elastico': { gradi: 28, attrezzi: j => { const f = l => v.medio(j['palla' + l], j['cav' + l], .25); return [elast(f('d'), j.mand), elast(f('s'), j.mans), elast(f('d'), f('s'))]; }, da: { ...seduto, ...mani(.54, .44, .10, [-1, -.5, .5]) }, fasi: [FASE({ ...seduto, t: 0, ...mani(.17, .37, .20, [-1, -.25, .15]) }, 1.2, 'Tira indietro'), FASE('da', 1.8, 'Torna piano', 'giu')],
    muscoli: ['schiena', 'bicipiti'], errore: q => { q.curva = 26; q.t = -16; } },
  spinte: { gradi: 40, attrezzi: j => [elast(v.piu(j.pallad, [-.05, .02, .03]), j.mand), elast(v.piu(j.pallas, [-.05, .02, -.03]), j.mans), elast(v.piu(j.pallad, [-.05, .012, 0]), v.piu(j.pallas, [-.05, .012, 0]))], da: { ...inPiedi, ...mani(.12, 1.42, .24, poloSp) }, fasi: [FASE({ ...inPiedi, ...mani(.05, 1.925, .20, poloSp) }, 1.3, 'Spingi su'), FASE('da', 1.9, 'Scendi', 'giu')],
    muscoli: ['spalle', 'tricipiti'], errore: q => { q.t = 12; q.curva = -24; q.p[0] = .05; } },
  curl: { gradi: 40, attrezzi: j => [elast(v.piu(j.pallad, [-.05, .02, .03]), j.mand), elast(v.piu(j.pallas, [-.05, .02, -.03]), j.mans), elast(v.piu(j.pallad, [-.05, .012, 0]), v.piu(j.pallas, [-.05, .012, 0]))], da: { ...inPiedi, bd: fk(2, 14, 7), bs: fk(2, 14, 7) }, fasi: [FASE({ ...inPiedi, bd: fk(6, 132, 7), bs: fk(6, 132, 7) }, 1.2, 'Sali'), FASE('da', 3, 'Scendi in 3 secondi', 'giu')],
    muscoli: ['bicipiti'], errore: q => { q.bd.fk[0] = q.bs.fk[0] = 48; q.t = -14; } },
  laterale: { gradi: 12, tenuta: 1, specchio: 'x', da: latoSu, fasi: [FASE(sposta(latoSu, q => { q.p[1] += .005; }), 1.6), FASE('da', 1.6)], muscoli: ['obliqui', 'spalle'], errore: () => 0, posaErrore: latoGiu },
  bicicletta: { gradi: 24, specchio: 'z', alterna: 1, da: { ...cicB, curva: 24, gd: fk(70, 85), gs: fk(70, 85) }, fasi: [FASE({ ...cicB, giro: 30, gd: fk(110, 112), gs: fk(22, 6) }, 1.4, 'Spalla verso il ginocchio'), FASE('da', 1, 'Torna')], muscoli: ['addominali', 'obliqui'], errore: q => { q.capo = 62; q.curva = 12; q.giro = 0; } },
  'crunch-inverso': { gradi: 20, da: { ...supino, gd: fk(88, 96), gs: fk(88, 96) }, fasi: [FASE({ ...supino, p: [-.045, .215, 0], t: -122, curva: 32, gd: fk(112, 112), gs: fk(112, 112) }, 1.5, 'Stacca il bacino'), FASE('da', 2, 'Scendi piano', 'giu')], muscoli: ['addominali'], errore: q => { q.gd = fk(20, 20); q.gs = fk(20, 20); } },
  rotazione: { gradi: 62, specchio: 'z', attrezzi: j => [tubo([.25, 0, -1.0], [.25, 1.9, -1.0], .026), tubo([-.05, .03, -1.0], [.55, .03, -1.0], .028, 'ferroS'), elast([.25, 1.22, -1.0], v.medio(j.mand, j.mans))], da: { ...rotB, ...mani(.24, 1.20, .03, [0, -1, .7]) }, fasi: [FASE({ ...rotB, ...mani(.57, 1.22, .03, [0, -1, .7]) }, 1.4, 'Spingi avanti'), FASE({ ...rotB, ...mani(.57, 1.22, .03, [0, -1, .7]) }, .8, 'Resta dritto'), FASE('da', 1.4, 'Torna')],
    muscoli: ['obliqui', 'addominali'], errore: q => { q.giro = -34; for (const l of ['bd', 'bs']) { q[l].m[2] -= .26; q[l].m[0] -= q[l].m[0] > .4 ? .12 : 0; } } },
};
ANIM['bulgaro-peso'] = { ...ANIM.bulgaro, attrezzi: j => [...ANIM.bulgaro.attrezzi(j), ...peso(j)], da: { ...bulgSu, ...alPetto }, fasi: [FASE({ ...bulgGiu, ...alPetto }, 2, 'Scendi', 'giu'), FASE('da', 1.3, 'Sali')] };
// Esercizi in cui la vista di fronte aiuta
export const FRONTE = new Set(['corsa', 'cerchi', 'squat', 'squat-peso', 'affondi', 'affondi-indietro', 'bulgaro', 'bulgaro-peso', 'trazioni', 'ginocchia', 'ginocchia-tese', 'dip', 'salto', 'spinte', 'curl', 'polpacci', 'rematore-elastico']);
function lgambe(x) { const g = z => ({ cav: [x, .10, z], fw: [.55, .83, 0], polo: [0, 1, 0] }); return { gd: g(.09), gs: g(-.09) }; }
function lcurl(x) { return x < .5 ? { ...ponteSu, ...lgambe(x) } : { ...ponteSu, p: [-.02, .225, 0], t: -104, capo: 18, ...lgambe(x) }; }
function polp(a) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return { p: [.0, .18 + .13 * s + .08 * c + .808, 0], t: 2, gd: { b: [.09, .18, .08], a }, gs: fk(4, 78, 0, 20), ...mani(.555, 1.44, .20, [0, -1, .4]) }; }
function plk(d) { const q = asse(8.6, [1.60, .045]); q.p[1] += d; for (const l of ['bd', 'bs']) { q[l].m[2] = l === 'bd' ? .17 : -.17; q[l].polo = [-.35, -1, 0]; } return q; }
// Corsa veloce: 4 momenti del passo. Il piede a terra arretra alla stessa velocità del terreno.
function scat4(i) {
  const gamba = [{ b: [.22, 0], a: 4 }, { b: [-.37, 0], a: 54 }, { b: [-.34, .46], a: 88 }, { b: [.36, .42], a: 18 }];
  const G = (n, z) => { const g = gamba[n % 4]; return { b: [...g.b, z], a: g.a }; }, br = [fk(-42, 88, 8), fk(10, 85, 8), fk(58, 92, 8), fk(10, 88, 8)];
  return { p: [0, i % 2 ? .87 : .84, 0], t: 14, capo: -8, gd: G(i, .09), gs: G(i + 2, -.09), bd: br[i], bs: br[(i + 2) % 4] };
}

/* ---------- tempo ---------- */
export function fasiDi(a, lenta) { return a.fasi.map(f => ({ ...f, sec: lenta && f.giu ? 4 : f.sec })); }
export const durataGiro = (id, lenta) => fasiDi(ANIM[id], lenta).reduce((t, f) => t + f.sec, 0);
export const durataRip = (id, lenta) => durataGiro(id, lenta) * (ANIM[id].alterna ? 2 : 1);

// Posa al tempo t. lato 1 = specchiato. Restituisce punti, attrezzi, etichetta della fase.
export function scena(id, t, { lenta, lato = 0, errore = false } = {}) {
  const a = ANIM[id], fasi = fasiDi(a, lenta), giro = fasi.reduce((s, f) => s + f.sec, 0);
  let r = ((t % giro) + giro) % giro, n = Math.floor(t / giro + 1e-9);
  if (r > giro - 1e-6) r = 0;
  let prec = a.da, i = 0; while (i < fasi.length - 1 && r >= fasi[i].sec) { r -= fasi[i].sec; prec = fasi[i].posa === 'da' ? a.da : fasi[i].posa; i++; }
  const dopo = fasi[i].posa === 'da' ? a.da : fasi[i].posa, x = Math.min(1, r / fasi[i].sec), e = a.lineare ? x : x * x * (3 - 2 * x);
  let p = mescola(prec, dopo, e);
  if (errore) { if (a.posaErrore) p = mescola(a.posaErrore, a.posaErrore, 0); else { p = structuredClone(p); a.errore?.(p); } }
  let j = risolvi(p), att = a.attrezzi ? a.attrezzi(j) : [];
  const spec = a.alterna ? n % 2 : lato;
  if (spec && a.specchio) { j = specchia(j, a.specchio); att = specchiaAttrezzi(att, a.specchio); }
  const passato = giro * (t / giro - Math.floor(t / giro)), alfa = a.taglio ? Math.min(1, passato / .15, (giro - passato) / .15) : 1;
  return { j, att, testo: fasi[i].testo, alfa: Math.max(.02, alfa), suolo: a.suolo ? a.suolo * t : 0 };
}

const memo = new Map();
export function inquadra(id, gradi, lato = 0) {
  const k = id + gradi + lato; if (memo.has(k)) return memo.get(k);
  const cam = camera(gradi), g = durataGiro(id); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  const metti = (a, r) => { const q = cam(a); x0 = Math.min(x0, q[0] - r); x1 = Math.max(x1, q[0] + r); y0 = Math.min(y0, q[1] - r); y1 = Math.max(y1, q[1] + r); };
  for (let i = 0; i < 20; i++) { const { j } = scena(id, g * i / 20 * (ANIM[id].alterna ? 2 : 1), { lato }); for (const p of ['P', 'N', 'gind', 'gins', 'puntad', 'puntas', 'tald', 'tals', 'gomd', 'goms', 'mand', 'mans']) metti(j[p], .07); metti(j.T, .13); }
  metti([(x0 + x1) / 2 * Math.cos(gradi * RAD), 0, 0], .06);
  const m = .10, q = { x: x0 - m, y: y0 - m, w: x1 - x0 + 2 * m, h: y1 - y0 + 2 * m }; memo.set(k, q); return q;
}
