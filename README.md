# Novanta

App di allenamento di 8 settimane per iPhone. HTML, CSS e JavaScript senza framework e senza build. Funziona anche senza rete dopo la prima apertura.

I dati inseriti restano solo sul telefono: niente account, niente statistiche, nessuna richiesta a servizi esterni.

Programma informativo: non sostituisce il medico.

## Aprirla in locale

Serve un piccolo server, per esempio `npx serve` nella cartella. Aprire il file direttamente non basta.

## Pubblicare una versione nuova

Cambia `VERSIONE` in `sw.js`. Chi ha già l'app vede "Aggiornamento pronto". Se aggiungi un file, mettilo anche nell'elenco `FILE`.

## File

| File | Contenuto |
|---|---|
| `js/dati.js` | esercizi, sedute, pasti, premi |
| `js/figura.js`, `js/animazioni.js` | scheletro dell'atleta e movimenti |
| `js/motore.js` | passi, tempi e pause della seduta |
| `js/allenamento.js`, `js/spiegazione.js` | schermate con le animazioni |
| `js/archivio.js` | salvataggio, migrazione, backup |
| `js/programma.js`, `js/tempo.js` | settimane, date, serie di giorni |
| `js/campo-dati.js` | esercizi con il pallone, schemi in metri, sedute pronte |
| `js/campo-motore.js` | limiti del giorno, creazione della seduta, passi, progressi |
| `js/campo-schema.js`, `js/campo-tecnica.js`, `js/campo-video.js` | campo dall'alto, movimenti con il pallone, copione dei video |
| `js/campo.js`, `js/campo-gara.js` | schermata Campo e modalità al sole |
| `js/app.js` | le altre schermate |

## Clip reali facoltative

Se esiste `media/<id>.mp4`, l'app la mostra al posto dell'animazione: senza audio, a ripetizione, a tutto riquadro. Se manca o non si apre, resta l'animazione. Usa solo video tuoi: il sito è pubblico, quindi non devono comparire volti o luoghi riconoscibili.

| Esercizio | File |
|---|---|
| Corsa sul posto | `media/corsa.mp4` |
| Cerchi con le braccia | `media/cerchi.mp4` |
| Squat | `media/squat.mp4` |
| Affondi | `media/affondi.mp4` |
| Ponte per i glutei | `media/ponte.mp4` |
| Piegamenti facili | `media/piegamentiFacili.mp4` |
| Affondo bulgaro | `media/bulgaro.mp4` |
| Squat con peso da 5 kg | `media/squatPeso.mp4` |
| Trazioni con elastico | `media/trazioni.mp4` |
| Leg curl scivolato | `media/legCurl.mp4` |
| Polpacci su una gamba | `media/polpacci.mp4` |
| Sollevamento ginocchia | `media/ginocchia.mp4` |
| Plank | `media/plank.mp4` |
| Salto in lungo da fermo | `media/salto.mp4` |
| Scatti | `media/scatti.mp4` |
| Affondi indietro | `media/affondiIndietro.mp4` |
| Ponte su una gamba | `media/ponteUna.mp4` |
| Plank laterale adduttori | `media/lateraleAdduttori.mp4` |
| Dip con elastico | `media/dip.mp4` |
| Rematore | `media/rematore.mp4` |
| Dead bug | `media/deadBug.mp4` |
| Piegamenti | `media/piegamenti.mp4` |
| Rematore con elastico | `media/rematoreElastico.mp4` |
| Spinte sopra la testa con elastico | `media/spinte.mp4` |
| Curl bicipiti con elastico | `media/curl.mp4` |
| Plank laterale | `media/laterale.mp4` |
| Crunch bicicletta | `media/bicicletta.mp4` |
| Crunch inverso | `media/crunchInverso.mp4` |
| Rotazione frenata | `media/rotazione.mp4` |
| Muro e stop | `media/muro-stop.mp4` |
| Controllo orientato | `media/controllo-orientato.mp4` |
| Apertura di corpo | `media/apertura-corpo.mp4` |
| Stop alto | `media/stop-alto.mp4` |
| Passaggio nella porticina | `media/passaggio-porticina.mp4` |
| Palleggi | `media/palleggi.mp4` |
| Slalom stretto | `media/slalom.mp4` |
| Uno contro uno | `media/uno-contro-uno.mp4` |
| Rientro dell’ala | `media/rientro-ala.mp4` |
| Conduzione veloce | `media/conduzione-veloce.mp4` |
| Accompagna la gamba | `media/accompagna-gamba.mp4` |
| Tiro a giro | `media/tiro-giro.mp4` |
| Tiro a incrociare | `media/tiro-incrociare.mp4` |
| Collo pieno | `media/collo-pieno.mp4` |
| Tiro al volo | `media/tiro-volo.mp4` |
| Pallonetto | `media/pallonetto.mp4` |
| Rigori | `media/rigori.mp4` |
| Punizioni | `media/punizioni.mp4` |
| Cross | `media/cross.mp4` |
| Colpo di testa leggero | `media/colpo-testa.mp4` |

## Licenze

Font Barlow Condensed, SIL Open Font License: `font/LICENZA-OFL.txt`. Atleta, pallone, icona e simboli sono originali.
