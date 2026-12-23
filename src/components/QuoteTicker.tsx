import { memo, useEffect, useState } from 'react'
import { decimalsFor, formatSigned, formatValue, toQuote, type Quote } from '../utils/format'
import { getCachedQuote, setCachedQuote } from '../utils/quoteCache'

interface QuoteTickerProps {
  symbol: string
}

async function fetchQuote(symbol: string, signal: AbortSignal): Promise<Quote | null> {
  const fields = 'close,change,change_abs,currency,pricescale'
  const url = `https://scanner.tradingview.com/symbol?symbol=${encodeURIComponent(symbol)}&fields=${fields}&no_404=true`
  const response = await fetch(url, { signal })
  if (!response.ok) return null
  return toQuote(await response.json())
}

/**
 * Riga di quotazione compatta per la barra superiore: prezzo, variazione
 * assoluta e percentuale del simbolo attivo. I dati sono cachati in memoria
 * e in localStorage per 5 minuti.
 */
function QuoteTicker({ symbol }: QuoteTickerProps) {
  const [state, setState] = useState<{ symbol: string; quote: Quote } | null>(null)

  useEffect(() => {
    const cached = getCachedQuote(symbol)
    if (cached) {
      setState({ symbol, quote: cached })
      return
    }

    const controller = new AbortController()
    let active = true

    fetchQuote(symbol, controller.signal)
      .then((quote) => {
        if (!active || !quote) return
        setCachedQuote(symbol, quote)
        setState({ symbol, quote })
      })
      .catch(() => {
        // quotazione non disponibile: la barra resta senza prezzo
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [symbol])

  // cache-first: quando si torna su un simbolo già visto il prezzo è subito lì
  const quote = state && state.symbol === symbol ? state.quote : getCachedQuote(symbol)

  if (!quote) {
    return <div className="quote-ticker quote-loading" aria-label="Caricamento quotazione" />
  }

  const decimals = decimalsFor(quote.pricescale)
  const changeDecimals = Math.max(2, decimals)
  const price = formatValue(quote.price, decimals)
  const changeAbs = formatSigned(quote.changeAbs, changeDecimals)
  const changePct = `${formatSigned(quote.changePct, 2)}%`
  const trend = quote.changePct > 0 ? 'is-up' : quote.changePct < 0 ? 'is-down' : ''

  return (
    <div
      className={`quote-ticker ${trend}`.trim()}
      title={`${symbol}: ${price} ${quote.currency ?? ''} ${changeAbs} ${changePct}`.replace(/\s+/g, ' ')}
    >
      <span className="quote-price">
        {price}
        {quote.currency && <span className="quote-currency">{quote.currency}</span>}
      </span>
      <span className="quote-change">
        {changeAbs}
        <span className="quote-pct">({changePct})</span>
      </span>
    </div>
  )
}

export default memo(QuoteTicker)
