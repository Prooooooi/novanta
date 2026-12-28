// Programma: esercizi, sedute e pasti. Qui non ci sono dati personali.
export const GIORNI = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
export const GIORNI_CORTI = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
export const SETTIMANE = 8;

// Indice 0 = lunedì
export const PROGRAMMA = [
  { calcio: 'Allenamento', seduta: null }, { calcio: null, seduta: 'A' }, { calcio: 'Allenamento', seduta: 'M' }, { calcio: null, seduta: 'B' },
  { calcio: 'Allenamento', seduta: 'M' }, { calcio: null, seduta: 'C' }, { calcio: 'Partita', seduta: null }
];

export const FASI = [
  { da: 1, a: 2, titolo: 'Impara i movimenti', testo: '2 serie per esercizio, con le versioni facili.' },
  { da: 3, a: 5, titolo: 'Le serie della tabella', testo: 'Aggiungi 1 o 2 ripetizioni quando riesci.' },
  { da: 6, a: 7, titolo: 'Versioni più difficili', testo: 'Meno elastico e discesa in 4 secondi.' },
  { da: 8, a: 8, titolo: 'Recupero e test', testo: '2 serie facili per recuperare. Poi rifai il test.' }
];

// come = istruzioni della scheda; inizio, movimento, errore = testi della video spiegazione.
export const ESERCIZI = {
  corsa: { nome: 'Corsa sul posto', anim: 'corsa', come: 'Corri sul posto con un ritmo tranquillo.', inizio: 'In piedi, busto dritto e gomiti piegati.', movimento: 'Alza le ginocchia una alla volta e appoggia l’avampiede in modo leggero.', muscoli: 'Cosce, polpacci e glutei.', errore: 'Non buttare il busto indietro.' },
  cerchi: { nome: 'Cerchi con le braccia', anim: 'cerchi', come: 'Cerchi ampi e lenti.', inizio: 'In piedi, braccia lungo i fianchi.', movimento: 'Porta le braccia avanti, in alto e poi dietro, con un cerchio ampio.', muscoli: 'Spalle e parte alta della schiena.', errore: 'Non inarcare la schiena quando le braccia sono in alto.' },
  squat: { nome: 'Squat', anim: 'squat', come: 'A corpo libero, talloni a terra.', inizio: 'Piedi larghi come le spalle, punte appena in fuori.', movimento: 'Manda indietro il bacino, scendi e risali spingendo con tutto il piede.', muscoli: 'Cosce e glutei.', errore: 'Non curvare la schiena.' },
  affondi: { nome: 'Affondi', anim: 'affondi', come: 'Alterna le gambe.', inizio: 'In piedi, piedi larghi come il bacino.', movimento: 'Fai un passo lungo, scendi dritto e torna su spingendo con il piede davanti. Poi cambia gamba.', muscoli: 'Cosce e glutei.', errore: 'Non cadere in avanti con il busto.' },
  ponte: { nome: 'Ponte per i glutei', anim: 'ponte', come: 'Supino, piedi a terra: alza e abbassa il bacino.', inizio: 'Supino, ginocchia piegate e piedi a terra.', movimento: 'Spingi sui talloni, alza il bacino e scendi piano.', muscoli: 'Glutei e dietro della coscia.', errore: 'Non fermarti a metà: spalle, bacino e ginocchia vanno in linea.' },
  piegamentiFacili: { nome: 'Piegamenti facili', anim: 'piegamenti-facili', come: 'Mani su un appoggio alto e stabile.', inizio: 'Mani su un appoggio alto e stabile, corpo dritto.', movimento: 'Piega i gomiti, avvicina il petto all’appoggio e spingi.', muscoli: 'Petto, spalle e dietro del braccio.', errore: 'Non lasciar cadere il bacino.' },

  bulgaro: { nome: 'Affondo bulgaro', anim: 'bulgaro', lati: 'gamba', kg: 0, come: 'Piede dietro su una sedia stabile contro il muro. Scendi dritto. Poi aggiungi il peso da 5 kg.', inizio: 'Piede dietro su una sedia stabile, contro il muro. Il peso è sulla gamba davanti.', movimento: 'Scendi dritto piegando il ginocchio davanti, poi spingi e risali.', muscoli: 'Cosce e glutei.', errore: 'Non cadere in avanti con il busto.', difficile: 'Tieni il peso da 5 kg e scendi in 4 secondi.', kgDifficile: 5, animDifficile: 'bulgaro-peso' },
  squatPeso: { nome: 'Squat con peso da 5 kg', anim: 'squat-peso', kg: 5, come: 'Peso al petto, scendi in 3 secondi, fermati 1 secondo in basso.', inizio: 'Peso vicino al petto, piedi larghi come le spalle.', movimento: 'Scendi in 3 secondi, resta fermo 1 secondo in basso, poi risali.', muscoli: 'Cosce e glutei.', errore: 'Non curvare la schiena.', difficile: 'Scendi in 4 secondi.' },
  trazioni: { nome: 'Trazioni con elastico', anim: 'trazioni', elastico: true, due: true, come: 'Elastico sotto le ginocchia, ben fissato alla barra. Porta il mento alla barra, scendi piano.', inizio: 'Appeso alla barra, elastico ben fissato e sotto le ginocchia.', movimento: 'Tira i gomiti verso il basso, porta il mento alla barra e scendi piano.', muscoli: 'Schiena e bicipiti.', errore: 'Non dondolare e non scalciare.', difficile: 'Usa meno elastico e scendi in 4 secondi.' },
  legCurl: { nome: 'Leg curl scivolato', anim: 'legcurl', come: 'Supino, talloni su un panno, bacino alto. Allunga le gambe piano e torna. Se è duro, fai solo l’andata.', inizio: 'Supino, talloni su un panno e bacino alto.', movimento: 'Fai scivolare i talloni in avanti, piano, poi riportali verso di te.', muscoli: 'Dietro della coscia e glutei.', errore: 'Non far cadere il bacino mentre allunghi le gambe.', facile: { testo: 'Fai solo l’andata, poi appoggia il bacino e riparti.', anim: 'legcurl-andata' }, difficile: 'Allunga le gambe in 4 secondi.' },
  polpacci: { nome: 'Polpacci su una gamba', anim: 'polpacci', lati: 'gamba', come: 'Su un gradino, tieniti al muro. Sali, fermati 1 secondo, scendi piano.', inizio: 'Avampiede sul gradino, mani al muro, altra gamba sollevata.', movimento: 'Sali sulla punta, fermati 1 secondo e scendi piano.', muscoli: 'Polpacci.', errore: 'Non piegare il ginocchio per aiutarti.', difficile: 'Scendi in 4 secondi.' },
  ginocchia: { nome: 'Sollevamento ginocchia', anim: 'ginocchia', come: 'Schiena allo schienale. Porta le ginocchia verso il petto senza dondolare.', inizio: 'Schiena allo schienale, avambracci sui braccioli.', movimento: 'Porta le ginocchia verso il petto e scendi piano.', muscoli: 'Addominali.', errore: 'Non dondolare con le gambe.', difficile: 'Gambe quasi tese e discesa in 4 secondi.', animDifficile: 'ginocchia-tese' },
  plank: { nome: 'Plank', anim: 'plank', come: 'Glutei e addome stretti, schiena dritta.', inizio: 'Gomiti sotto le spalle, punte dei piedi a terra.', movimento: 'Resta fermo, stringi glutei e addome e respira.', muscoli: 'Addominali e glutei.', errore: 'Non far cadere il bacino.' },

  salto: { nome: 'Salto in lungo da fermo', anim: 'salto', libero: true, secRip: 6, come: 'Massima velocità, atterra morbido con le ginocchia in linea con i piedi.', inizio: 'Piedi larghi come il bacino, spazio libero davanti.', movimento: 'Porta indietro le braccia, salta in avanti e atterra morbido.', muscoli: 'Cosce, glutei e polpacci.', errore: 'Non far andare le ginocchia verso l’interno quando atterri.' },
  scatti: { nome: 'Scatti', nota: 'Se hai spazio', anim: 'scatti', libero: true, secRip: 6, metri: 10, come: 'Al massimo solo dopo due prove al 70%. Recupera del tutto.', inizio: 'Un piede avanti, spazio libero e terreno asciutto.', movimento: 'Busto un po’ in avanti, spingi il terreno dietro di te e muovi forte le braccia.', muscoli: 'Glutei, dietro della coscia e polpacci.', errore: 'Non correre con il busto indietro.' },
  affondiIndietro: { nome: 'Affondi indietro', anim: 'affondi-indietro', lati: 'gamba', come: 'Passo lungo, spingi forte con il piede davanti.', inizio: 'In piedi, piedi larghi come il bacino.', movimento: 'Fai un passo lungo indietro, scendi e torna su spingendo con il piede davanti.', muscoli: 'Cosce e glutei.', errore: 'Non cadere in avanti con il busto.', difficile: 'Scendi in 4 secondi.' },
  ponteUna: { nome: 'Ponte su una gamba', anim: 'ponte-una', lati: 'gamba', come: 'Spingi sul tallone, fermati 1 secondo in alto.', inizio: 'Supino, un piede a terra e l’altra gamba distesa.', movimento: 'Spingi sul tallone, alza il bacino, fermati 1 secondo e scendi.', muscoli: 'Glutei e dietro della coscia.', errore: 'Non lasciare il bacino basso o storto.', difficile: 'Scendi in 4 secondi.' },
  lateraleAdduttori: { nome: 'Plank laterale adduttori', anim: 'laterale-adduttori', lati: 'lato', come: 'Gamba sopra appoggiata alla sedia con il ginocchio, bacino alto. Aiuta l’inguine.', inizio: 'Di lato, gomito sotto la spalla. Il ginocchio della gamba sopra è sulla sedia.', movimento: 'Alza il bacino e resta in linea, respirando.', muscoli: 'Interno coscia e fianchi.', errore: 'Non far scendere il bacino.' },
  dip: { nome: 'Dip con elastico', anim: 'dip', elastico: true, due: true, come: 'Scendi finché le spalle stanno comode, al massimo a 90°. Se fa male, fai piegamenti.', inizio: 'Braccia tese sulle maniglie, elastico sotto le ginocchia.', movimento: 'Piega i gomiti finché le spalle stanno comode, al massimo a 90 gradi. Poi spingi.', muscoli: 'Petto e dietro del braccio.', errore: 'Non scendere oltre i 90 gradi.', facile: { testo: 'Se il dip dà fastidio, fai i piegamenti.', anim: 'piegamenti', etichetta: 'Piegamenti' }, difficile: 'Usa meno elastico e scendi in 4 secondi.' },
  rematore: { nome: 'Rematore', anim: 'rematore', come: 'Alla barra bassa con il corpo dritto, oppure con elastico da seduto.', avviso: 'Usa la barra bassa solo se il manuale permette di appendersi.', inizio: 'Sotto la barra bassa, corpo dritto e talloni a terra.', movimento: 'Tira il petto verso la barra e scendi piano, senza piegare il corpo.', muscoli: 'Schiena e bicipiti.', errore: 'Non lasciar cadere il bacino.', facile: { testo: 'Da seduto, con l’elastico intorno ai piedi.', anim: 'rematore-elastico', etichetta: 'Con elastico' }, difficile: 'Scendi in 4 secondi.' },
  deadBug: { nome: 'Dead bug', anim: 'deadbug', perLato: true, come: 'Supino, allunga braccio e gamba opposti, schiena a terra.', inizio: 'Supino, braccia verso l’alto e ginocchia piegate sopra il bacino.', movimento: 'Allunga un braccio e la gamba opposta, torna e cambia lato.', muscoli: 'Addominali.', errore: 'Non staccare la schiena da terra.' },

  piegamenti: { nome: 'Piegamenti', anim: 'piegamenti', come: 'Mani sulle maniglie a terra.', inizio: 'Mani sulle maniglie a terra, corpo dritto dai piedi alla testa.', movimento: 'Piega i gomiti, porta giù il petto e spingi.', muscoli: 'Petto, spalle e dietro del braccio.', errore: 'Non lasciar cadere il bacino.', facile: { testo: 'Metti le mani su un appoggio alto.', anim: 'piegamenti-facili' }, difficile: 'Scendi in 4 secondi.' },
  rematoreElastico: { nome: 'Rematore con elastico', anim: 'rematore-elastico', come: 'Tira i gomiti indietro e stringi le scapole.', inizio: 'Seduto, schiena dritta, elastico intorno ai piedi.', movimento: 'Tira i gomiti indietro, stringi le scapole e torna piano.', muscoli: 'Schiena e bicipiti.', errore: 'Non tirare buttando indietro la schiena.', difficile: 'Torna avanti in 4 secondi.' },
  spinte: { nome: 'Spinte sopra la testa con elastico', anim: 'spinte', come: 'Elastico sotto i piedi, addome stretto, non inarcare la schiena.', inizio: 'Elastico sotto i piedi, mani all’altezza delle spalle.', movimento: 'Spingi le mani verso l’alto e torna alle spalle.', muscoli: 'Spalle e dietro del braccio.', errore: 'Non inarcare la schiena.', difficile: 'Scendi in 4 secondi.' },
  curl: { nome: 'Curl bicipiti con elastico', anim: 'curl', come: 'Gomiti fermi, scendi in 3 secondi.', inizio: 'Elastico sotto i piedi, gomiti vicini al corpo.', movimento: 'Porta le mani verso le spalle e scendi in 3 secondi.', muscoli: 'Bicipiti.', errore: 'Non spostare i gomiti in avanti.', difficile: 'Scendi in 4 secondi.' },
  laterale: { nome: 'Plank laterale', anim: 'laterale', lati: 'lato', come: 'Corpo in linea, bacino alto.', inizio: 'Di lato, gomito sotto la spalla e piedi uno sopra l’altro.', movimento: 'Alza il bacino, resta in linea e respira.', muscoli: 'Fianchi e spalle.', errore: 'Non far cadere il bacino.' },
  bicicletta: { nome: 'Crunch bicicletta', anim: 'bicicletta', perLato: true, come: 'Lento, spalla verso il ginocchio opposto.', inizio: 'Supino, mani vicino alla testa e ginocchia piegate.', movimento: 'Porta una spalla verso il ginocchio opposto, piano, poi cambia lato.', muscoli: 'Addominali e fianchi.', errore: 'Non tirare il collo con le mani.' },
  crunchInverso: { nome: 'Crunch inverso', anim: 'crunch-inverso', come: 'Supino, stacca il bacino piano.', inizio: 'Supino, braccia a terra e ginocchia sopra il bacino.', movimento: 'Porta le ginocchia verso il petto, stacca il bacino piano e scendi piano.', muscoli: 'Addominali.', errore: 'Non lanciare le gambe in avanti.' },
  rotazione: { nome: 'Rotazione frenata', anim: 'rotazione', lati: 'lato', come: 'Elastico fissato di lato, spingi le mani avanti senza girare il busto.', inizio: 'Elastico fissato di lato a un punto stabile, mani al petto.', movimento: 'Spingi le mani avanti, resta dritto e torna.', muscoli: 'Fianchi e addominali.', errore: 'Non lasciare che l’elastico giri il busto.' }
};

// [esercizio, serie, da, a, pausa in secondi]; u = unità: rip, s (secondi), m (metri)
const r = (es, serie, min, max, pausa, u = 'rip') => ({ es, serie, min, max, pausa, u });
export const RISCALDAMENTO = [r('corsa', 1, 120, 120, 0, 's'), r('cerchi', 1, 10, 10, 0), r('squat', 1, 10, 10, 0), r('affondi', 1, 8, 8, 0), r('ponte', 1, 10, 10, 0), r('piegamentiFacili', 1, 8, 8, 0)];
export const SEDUTE = {
  A: { nome: 'Seduta A', titolo: 'Gambe e trazioni', esercizi: [r('bulgaro', 3, 8, 8, 90), r('squatPeso', 3, 12, 12, 90), r('trazioni', 3, 5, 8, 120), r('legCurl', 3, 6, 8, 90), r('polpacci', 3, 12, 12, 60), r('ginocchia', 3, 8, 12, 60), r('plank', 3, 30, 45, 45, 's')] },
  B: { nome: 'Seduta B', titolo: 'Rapidità e spinta', esercizi: [r('salto', 3, 4, 4, 90), r('scatti', 5, 10, 10, 90, 'm'), r('affondiIndietro', 3, 10, 10, 90), r('ponteUna', 3, 10, 10, 60), r('lateraleAdduttori', 2, 15, 15, 45, 's'), r('dip', 3, 5, 8, 120), r('rematore', 3, 8, 12, 90), r('deadBug', 3, 8, 8, 45)] },
  C: { nome: 'Seduta C', titolo: 'Parte alta e addominali', nota: 'È leggera apposta: domani giochi. Nessun esercizio per le gambe.', esercizi: [r('piegamenti', 3, 8, 12, 90), r('rematoreElastico', 3, 12, 12, 60), r('spinte', 2, 12, 12, 60), r('curl', 2, 12, 12, 45), r('ginocchia', 3, 8, 12, 60), r('laterale', 2, 25, 40, 45, 's'), r('bicicletta', 3, 10, 10, 45)] },
  M: { nome: 'Mini addominali', titolo: 'Prima del calcio', nota: 'Deve restarti energia per il calcio.', giri: true, esercizi: [r('deadBug', 3, 8, 8, 30), r('crunchInverso', 3, 10, 10, 30), r('laterale', 3, 20, 20, 30, 's'), r('rotazione', 3, 8, 8, 30)] }
};
// La scheda indica 60-90 s di pausa per gli scatti: si usa il valore più alto, perché dice "recupera del tutto".
export const PAUSA_TESTO = { scatti: '60-90 s' };

export const serieDi = (riga, settimana) => settimana <= 2 || settimana >= 8 ? Math.min(2, riga.serie) : riga.serie;
export function obiettivo(riga) {
  const q = riga.min === riga.max ? `${riga.min}` : `${riga.min}-${riga.max}`, e = ESERCIZI[riga.es];
  const u = riga.u === 's' ? ' s' : riga.u === 'm' ? ' m' : '';
  return q + u + (e.lati ? ` per ${e.lati}` : e.perLato ? ' per lato' : riga.es === 'affondi' ? ' per gamba' : riga.es === 'cerchi' ? ' per braccio' : '');
}

export const REGOLE = ['Fermati quando ne faresti ancora 2 o 3 bene. Mai arrivare a cedere.', 'Se superi il numero più alto in tutte le serie, la volta dopo passa a una versione più difficile.', 'Se non arrivi al numero più basso, usa la versione facile.'];
export const SICUREZZA = ['Metti la macchina in piano, stringi viti e pomelli e controlla che non dondoli. Rispetta il peso massimo del manuale.', 'Controlla gli elastici: se hanno tagli o crepe, buttali. Fissali solo a punti stabili.', 'Le prime volte allenati con un adulto vicino, o fatti correggere la tecnica dal preparatore della squadra.', 'Dolore a un’articolazione, capogiri o dolore al petto: fermati. Se il dolore resta, vai dal medico.'];
export const CONSIGLI = [
  ['Sonno', 'Ne servono 8-10 ore. Anticipa di 15 minuti ogni 3 o 4 giorni, fino all’ora che hai scelto.'],
  ['Acqua', 'Tieni sempre con te la borraccia.'], ['Energy drink', 'Meglio di no.'],
  ['Tecnica prima dei numeri', 'Una ripetizione fatta bene vale più di tre storte.'],
  ['Quando ridurre', 'Se per più giorni hai gambe pesanti, dormi male o rendi meno in campo, fai una settimana con metà delle serie e salta il sabato. Se non passa, senti il medico.']
];

export const TEST = [
  { id: 'trazioni', nome: 'Trazioni pulite', u: 'rip', max: 60, elastico: true }, { id: 'dip', nome: 'Dip puliti', u: 'rip', max: 80, elastico: true },
  { id: 'piegamenti', nome: 'Piegamenti puliti', u: 'rip', max: 120 }, { id: 'plank', nome: 'Plank', u: 's', max: 90, nota: 'Massimo 90 secondi' }, { id: 'salto', nome: 'Salto in lungo da fermo', u: 'cm', max: 400 }
];

/* ---------- pasti ---------- */
const COLAZIONE = ['Pane o fette biscottate con marmellata o miele, e un frutto', 'Toast con tacchino', 'Se non hai fame, parti da una banana'];
const PANINO = ['Panino con tacchino e un frutto', 'Panino con bresaola e un frutto', 'Panino con parmigiano e un frutto'];
const MERENDA = ['Pane con miele e un frutto', 'Pane con tacchino e un frutto'];
const PRANZI = ['Riso con olio e parmigiano, frutta', 'Pasta al pomodoro, petto di tacchino, insalata', 'Pasta con zucchine e parmigiano, pollo', 'Pasta al ragù di manzo, insalata', 'Riso al pomodoro e parmigiano, poca carne, frutta', 'Pasta al pomodoro, tacchino, verdura', 'Pasta al ragù, frutta'];
const CENE = ['Pollo, patate al forno, zucchine', 'Hamburger di manzo fatto in casa, pane, verdura', 'Riso, tacchino, carote', 'Pollo al forno con patate, spinaci', 'Cotoletta al forno, pane, verdura', 'Riso o pasta in bianco, pollo, poca verdura', 'Pizza rossa, bresaola, insalata'];
const Q_PRANZO = 'Indicativo: pasta o riso 100-120 g da crudi, parmigiano 20-30 g, carne 100-120 g, verdura e olio d’oliva.';
const Q_CENA = 'Indicativo: carne 130-150 g da cruda, pane, patate o riso, verdura e olio d’oliva.';
// fino = ora indicativa oltre la quale si passa al pasto successivo
export function pastiDi(g) {
  const altri = (l, i) => [l[i], ...l.filter((_, k) => k !== i)];
  if (g === 6) return [
    { id: 'colazione', nome: 'Colazione', fino: 9, scelte: ['Pane con marmellata o miele, una banana, acqua'], nota: 'Pochi grassi. Prova questa colazione prima, in un giorno di scuola.' },
    { id: 'prima', nome: 'Prima del riscaldamento', fino: 11, scelte: ['Mezza banana'], nota: 'Solo se hai fame.' },
    { id: 'dopo', nome: 'Entro un’ora dalla fine', fino: 13, scelte: ['Panino con tacchino, un frutto e acqua'] },
    { id: 'pranzo', nome: 'Pranzo, dopo la partita', fino: 17, scelte: altri(PRANZI, 6), dettagli: Q_PRANZO },
    { id: 'cena', nome: 'Cena', fino: 24, scelte: altri(CENE, 6), dettagli: Q_CENA }];
  const calcio = !!PROGRAMMA[g].calcio;
  return [
    { id: 'colazione', nome: 'Colazione', fino: 10, scelte: COLAZIONE },
    { id: 'scuola', nome: g === 5 ? 'Metà mattina' : 'A scuola', fino: 13, scelte: PANINO, ...(g === 0 && { due: true, nota: 'Oggi porta due panini: il secondo per l’ora di pranzo.' }) },
    { id: 'pranzo', nome: g === 0 ? 'Pranzo, tardi e leggero' : 'Pranzo', fino: g === 0 ? 17 : 16, scelte: altri(PRANZI, g), ...(g !== 0 && { dettagli: Q_PRANZO }) },
    { id: 'merenda', nome: 'Merenda', fino: 19, scelte: MERENDA, nota: g === 0 ? 'Se hai ancora fame dopo il pranzo leggero, 60-90 minuti prima del calcio.' : `60-90 minuti prima ${g === 2 || g === 4 ? 'di mini addominali o calcio' : 'della scheda'}.` },
    { id: 'cena', nome: calcio ? 'Cena, dopo il calcio' : g === 5 ? 'Cena della vigilia' : 'Cena', fino: 24, scelte: altri(CENE, g), dettagli: Q_CENA }];
}

export const PREMI = [
  { id: 'prima', nome: 'Calcio d’inizio', testo: 'Prima seduta completata' }, { id: 'test', nome: 'Punto di partenza', testo: 'Primo test salvato' },
  { id: 'g7', nome: 'Una settimana', testo: '7 giorni di programma seguiti' }, { id: 'g28', nome: 'Metà campo', testo: '28 giorni di programma seguiti' }, { id: 'g56', nome: 'Novantesimo', testo: '56 giorni di programma seguiti' },
  { id: 'riposo', nome: 'Panchina intelligente', testo: 'Hai scelto il riposo quando serviva' }, { id: 'recupero', nome: 'Fiato pieno', testo: 'Una seduta con tutte le pause rispettate' },
  { id: 'campoMira', nome: 'Mira', testo: 'Campo: almeno 8 su 10 in un esercizio' }, { id: 'campoPiedi', nome: 'Due piedi', testo: 'Campo: almeno 6 su 10 con destro e sinistro nello stesso esercizio' }, { id: 'campoGamba', nome: 'Gamba libera', testo: 'Campo: la gamba ha accompagnato sempre, in due sedute' }, { id: 'campoCostanza', nome: 'Campo fisso', testo: 'Campo in quattro settimane diverse' },
  { id: 'tecnica', nome: 'Occhio alla tecnica', testo: '10 spiegazioni guardate fino in fondo' }, { id: 'maestro', nome: 'Manuale completo', testo: 'Tutte le spiegazioni guardate' }
];
