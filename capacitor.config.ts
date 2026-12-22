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
  }
}

export default config
