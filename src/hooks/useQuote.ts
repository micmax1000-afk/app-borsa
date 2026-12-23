import { useEffect, useState } from 'react'
import { toQuote, type Quote } from '../utils/format'
import { getCachedQuote, setCachedQuote } from '../utils/quoteCache'

async function fetchQuote(symbol: string, signal: AbortSignal): Promise<Quote | null> {
  const fields = 'close,change,change_abs,currency,pricescale'
  const url = `https://scanner.tradingview.com/symbol?symbol=${encodeURIComponent(symbol)}&fields=${fields}&no_404=true`
  const response = await fetch(url, { signal })
  if (!response.ok) return null
  return toQuote(await response.json())
}

/**
 * Quotazione di un simbolo dallo scanner TradingView, condivisa da barra
 * superiore e righe delle liste. Cache-first (memoria + localStorage, 5
 * minuti): se il simbolo è già in cache non parte nessuna richiesta.
 * La richiesta parte solo quando il componente è montato e viene annullata
 * allo smontaggio; se fallisce restituisce null senza errori da mostrare.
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
