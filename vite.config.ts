import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Due build diverse dallo stesso codice:
// - `npm run build`            -> PWA per GitHub Pages, base '/app-borsa/'
// - `npm run build:android`    -> bundle per Capacitor, base relativa './'
//
// Nella build Android il service worker PWA non serve (l'app è già
// installata e gli asset sono nel pacchetto) e può creare cache "vecchie"
// dopo un aggiornamento: quindi VitePWA si attiva solo per la PWA.
export default defineConfig(({ mode }) => {
  const isCapacitor = mode === 'capacitor'

  return {
    base: isCapacitor ? './' : '/app-borsa/',
    plugins: [
      react(),
      ...(isCapacitor
        ? []
        : [
            VitePWA({
              registerType: 'autoUpdate',
              includeAssets: ['icon-192.png', 'icon-512.png', 'offline.html'],
              manifest: {
                name: 'App Borsa - Analisi Tecnica',
                short_name: 'App Borsa',
                description: 'Grafici di borsa con analisi tecnica avanzata',
                theme_color: '#131722',
                background_color: '#131722',
                display: 'standalone',
                icons: [
                  {
                    src: 'icon-192.png',
                    sizes: '192x192',
                    type: 'image/png'
                  },
                  {
                    src: 'icon-512.png',
                    sizes: '512x512',
                    type: 'image/png'
                  }
                ]
              },
              workbox: {
                navigateFallback: '/app-borsa/offline.html',
                navigateFallbackDenylist: [/^\/_/, /\/[^?]*\.[a-zA-Z0-9]+$/]
              }
            })
          ])
    ]
  }
})
