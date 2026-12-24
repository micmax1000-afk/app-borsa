# App Borsa - Analisi Tecnica

PWA gratuita e senza server per consultare grafici di borsa con analisi
tecnica avanzata, basata sul widget "Advanced Real-Time Chart" di
TradingView (RSI, MACD, Bollinger Bands e decine di altri indicatori
selezionabili direttamente nel grafico).

Lo stesso codice si può impacchettare come app Android con Capacitor
(vedi [App Android](#app-android-capacitor)).

## Avvio in locale

```bash
npm install
npm run dev
```

Apri l'indirizzo mostrato nel terminale (di solito http://localhost:5173).

## Personalizzare la watchlist iniziale

Modifica l'array `DEFAULT_ITEMS` in `src/App.tsx`: viene usato solo al
primo avvio, poi le liste sono quelle salvate sul dispositivo e si
gestiscono dall'app. Formato simbolo TradingView: `BORSA:TICKER`, ad esempio:

- FTSE MIB: `INDEX:FTSEMIB`
- Apple: `NASDAQ:AAPL`
- Bitcoin: `BITSTAMP:BTCUSD`
- EUR/USD: `FX:EURUSD`

Puoi anche cercare o digitare un simbolo personalizzato direttamente nell'app.

## Interfaccia

La barra in basso ha due voci:

- **Grafico**: grafico a tutta altezza del simbolo attivo, con prezzo e
  variazione percentuale nella barra superiore.
- **Altro**: tema, condivisione, gestione di liste e preferiti, aggiunta di
  simboli. Nelle liste ogni simbolo mostra prezzo e variazione percentuale
  quando la quotazione è disponibile.

Per cambiare simbolo tocca il nome in alto: si apre un foglio con ricerca,
preferiti e recenti. Scorrendo (swipe) sul nome si passa al simbolo
successivo della lista.

## Script disponibili

| Comando | Cosa fa |
|---|---|
| `npm run dev` | server di sviluppo |
| `npm run test` | esegue i test unitari (Vitest) |
| `npm run test:watch` | test in modalità watch |
| `npm run build` | build PWA per GitHub Pages (base `/app-borsa/`) |
| `npm run build:android` | build del bundle per Capacitor (base relativa, senza service worker) |
| `npm run android:add` | crea la cartella `android/` (solo la prima volta) |
| `npm run android:sync` | build Capacitor + copia gli asset nel progetto Android |
| `npm run android:apk` | come `android:sync` + `./gradlew assembleDebug` |
| `npm run android:icons` | genera icone e splash Android da `assets/logo.png` |
| `npm run android:open` | apre il progetto in Android Studio |

## Pubblicazione su GitHub Pages

Il workflow `.github/workflows/deploy.yml` pubblica `dist` su GitHub Pages
a ogni push su `main`. In `vite.config.ts` il `base` della build PWA deve
restare `/app-borsa/` (nome del repository).

## App Android (Capacitor)

Il progetto Android è committato nella cartella `android/` perché include
l'intent filter per i deep link (`?s=`). Il workflow la riusa invece di
rigenerarla.

### Requisiti in locale

- Node 22 o superiore (richiesto dalla CLI di Capacitor)
- JDK 21
- Android SDK (il modo più semplice è Android Studio)

### Comandi

```bash
npm install
npm run android:add   # solo la prima volta: crea android/
npm run android:apk   # genera l'APK
```

L'APK finisce in `android/app/build/outputs/apk/debug/app-debug.apk` e si
installa sul telefono abilitando "installa da origini sconosciute".

Per lavorare in Android Studio: `npm run android:sync && npm run android:open`.

### APK automatico con GitHub Actions

Il workflow `.github/workflows/android-apk.yml` parte su push in `main`,
sui tag `v*` e manualmente. Per scaricare un APK:

1. Vai su **Actions → APK Android → Run workflow**
2. Apri la run conclusa e scarica l'artifact `app-borsa-debug-apk`

Sui tag `v*` lo stesso APK viene allegato automaticamente alla release.

### Icona e splash

`assets/logo.png` (copia di `public/icon-512.png`) è la sorgente unica delle
icone Android: `npm run android:icons` genera icone adattive e splash nelle
varie densità dentro `android/app/src/main/res/`. Se cambi l'icona, sostituisci
quel file (e `public/icon-512.png`, `public/icon-192.png` per la PWA).

### Barre di sistema e schermi con notch

L'app Android usa l'edge-to-edge imposto da Android 15 e successivi: il
contenuto passa sotto status bar e barra gesture. Il layout lo gestisce con
`--safe-area-inset-*` (iniettate da `SystemBars`, plugin incluso in Capacitor)
e con `env(safe-area-inset-*)` come riserva, più `viewport-fit=cover` nel
meta viewport. Su browser e PWA gli inset valgono `0`, quindi il layout non
cambia.

### Tasto indietro

L'app ascolta l'evento `backButton` di `@capacitor/app`: il tasto indietro
chiude prima il foglio o il dialog aperto, poi esce dall'eventuale schermo
intero del grafico, da **Altro** torna a **Grafico** e solo alla fine esce
dall'app. Nel browser il listener non viene registrato, quindi resta il
comportamento del browser.

### App ID

L'identificativo del pacchetto è `com.micmax1000.appborsa` in
`capacitor.config.ts`. Cambialo prima del primo caricamento su Google Play:
dopo la pubblicazione non è più modificabile.

### Firma per Google Play

L'APK del workflow è di debug: si installa sul telefono, ma non è
pubblicabile. Per firmare una release serve un keystore tuo:

```bash
keytool -genkey -v -keystore release.keystore -alias app-borsa \
  -keyalg RSA -keysize 2048 -validity 10000
```

Poi, con la cartella `android/` committata, aggiungi in
`android/key.properties` i dati del keystore e un `signingConfig` in
`android/app/build.gradle`, e fai girare `./gradlew bundleRelease` per
l'AAB da caricare sul Play Console. Tieni il keystore fuori dal repository:
in CI va letto da un secret in base64.

### Limiti noti dell'app Android

- I widget TradingView sono web: servono connessione e WebView aggiornata.
- La ricerca simboli chiama `symbol-search.tradingview.com` dal WebView. Se
  l'endpoint non risponde per la nuova origine, resta l'inserimento manuale
  del simbolo (già previsto).
- Le quotazioni (barra superiore e liste) chiamano
  `scanner.tradingview.com`: su Android con la richiesta HTTP nativa di
  Capacitor, nel browser con `fetch`. Se l'endpoint non risponde, le righe
  restano senza prezzo mentre il resto dell'app continua a funzionare.
- Il colore delle icone di status bar e barra gesture segue il sistema; per
  allinearlo al tema chiaro/scuro dell'app servirebbe `SystemBars.setStyle()`
  chiamato dal JS quando cambia il tema.

## Icone PWA

Servono `icon-192.png` e `icon-512.png` nella cartella `public/` perché
l'app sia installabile come PWA (icona quadrata, senza trasparenza).

## Offline

Quando la connessione manca, la PWA mostra una pagina offline
(`public/offline.html`) con un pulsante per riprovare. I widget TradingView
richiedono comunque una connessione attiva per funzionate.

## Cache quotazioni

Le quotazioni nella barra superiore sono cachate in memoria e in
`localStorage` per 5 minuti, per ridurre le richieste allo scanner
TradingView.

## Test

I test unitari usano Vitest + Testing Library. Esegui con `npm run test`.
Coprono le utility di validazione simboli, formattazione quotazioni e il
componente `QuoteTicker`.

## Note

- I dati del widget TradingView sono gratuiti ma su alcuni mercati/piani
  possono avere un delay rispetto al tempo reale. La quotazione in barra
  superiore arriva dallo stesso listino e può avere lo stesso ritardo.
- Nessun backend, nessuna chiave API richiesta, nessun costo.
