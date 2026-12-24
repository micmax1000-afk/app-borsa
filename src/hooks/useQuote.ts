import { useEffect, useState } from 'react'
import { Capacitor, CapacitorHttp } from '@capacitor/core'
import { toQuote, type Quote } from '../utils/format'
import { getCachedQuote, setCachedQuote } from '../utils/quoteCache'

function quoteUrl(symbol: string): string {
  const fields = 'close,change,change_abs,currency,pricescale'
  return `https://scanner.tradingview.com/symbol?symbol=${encodeURIComponent(symbol)}&fields=${fields}&no_404=true`
}

async function fetchQuote(symbol: string, signal: AbortSignal): Promise<Quote | null> {
  const url = quoteUrl(symbol)

  // Su Android la richiesta parte dal layer nativo di Capacitor: la fetch
  // del WebView verso lo scanner TradingView sul telefono non restituiva
  // le quotazioni delle liste, anche se l'endpoint risponde per tutti i
  // simboli predefiniti. Nel browser/PWA resta la fetch normale.
  if (Capacitor.isNativePlatform()) {
    const response = await CapacitorHttp.get({
      url,
      connectTimeout: 10000,
      readTimeout: 10000
    })
    if (response.status < 200 || response.status >= 300) return null
    const data =
      typeof response.data === 'string' ? JSON.parse(response.data) : response.data
    return toQuote(data)
  }

  const response = await fetch(url, { signal })
  if (!response.ok) return null
  return toQuote(await response.json())
}

/**
 * Quotazione di un simbolo dallo scanner TradingView, condivisa da barra
 * superiore e righe delle liste. Cache-first (memoria + localStorage, 5
 * minuti): se il simbolo è già in cache non parte nessuna richiesta.
 * Se la richiesta fallisce restituisce null senza errori da mostrare.
 */
export function useQuote(symbol: string): Quote | null {
  const [state, setState] = useState<{ symbol: string; quote: Quote } | null>(null)

  useEffect(() => {
    if (getCachedQuote(symbol)) return

    const controller = new AbortController()
    let active = true
    fetchQuote(symbol, controller.signal)
      .then((quote) => {
        if (!active || !quote) return
        setCachedQuote(symbol, quote)
        setState({ symbol, quote })
      })
      .catch(() => {
        // quotazione non disponibile: chi la mostra resta senza prezzo
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [symbol])

  // cache-first: quando si torna su un simbolo già visto il prezzo è subito lì
  return state && state.symbol === symbol ? state.quote : getCachedQuote(symbol)
}
