import type { CapacitorConfig } from '@capacitor/cli'

// Configurazione dell'app Android (Capacitor).
// - appId: identificativo del pacchetto Android. Cambialo prima del primo
//   caricamento su Google Play, perché dopo non è più modificabile.
// - webDir: cartella prodotta da `npm run build:android`.
const config: CapacitorConfig = {
  appId: 'com.micmax1000.appborsa',
  appName: 'App Borsa',
  webDir: 'dist',
  android: {
    // I widget e la ricerca simboli usano solo HTTPS: niente mixed content.
    allowMixedContent: false
  },
  plugins: {
    // Da Android 15 il sistema impone l'edge-to-edge: il contenuto finisce
    // sotto status bar e barra gesture. Il plugin SystemBars (incluso in
    // @capacitor/core) inietta --safe-area-inset-* nel documento, che il CSS
    // legge insieme a env(safe-area-inset-*).
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover'
    }
  }
}

export default config
