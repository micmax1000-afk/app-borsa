import { memo, useEffect, useState } from 'react'

interface QuoteTickerProps {
  symbol: string
}

interface Quote {
  price: number
  changeAbs: number
  changePct: number
  currency: string | null
  pricescale: number
}

const cache = new Map<string, Quote>()

/** decimali coerenti con il simbolo: il listino espone pricescale (10^decimali) */
function decimalsFor(pricescale: number) {
  const d = Math.round(Math.log10(pricescale))
  if (!Number.isFinite(d)) return 2
  return Math.min(6, Math.max(0, d))
}

function formatValue(value: number, decimals: number) {
  return new Intl.NumberFormat('it-IT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value)
}

function formatSigned(value: number, decimals: number) {
  const text = formatValue(Math.abs(value), decimals)
  if (value > 0) return `+${text}`
  if (value < 0) return `−${text}`
  return text
}

function toQuote(data: Record<string, unknown>): Quote | null {
  const price = data.close
  if (typeof price !== 'number' || !Number.isFinite(price)) return null

  const changePct = typeof data.change === 'number' && Number.isFinite(data.change) ? data.change : 0
  const changeAbs =
    typeof data.change_abs === 'number' && Number.isFinite(data.change_abs) ? data.change_abs : 0

  return {
    price,
    changeAbs,
    changePct,
    currency: typeof data.currency === 'string' && data.currency ? data.currency : null,
    pricescale: typeof data.pricescale === 'number' && data.pricescale > 0 ? data.pricescale : 100
  }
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
 * assoluta e percentuale del simbolo attivo. Il nome del simbolo resta nel
 * pulsante accanto, così non viene duplicato né troncato.
 */
function QuoteTicker({ symbol }: QuoteTickerProps) {
  const [state, setState] = useState<{ symbol: string; quote: Quote } | null>(null)

  useEffect(() => {
    const cached = cache.get(symbol)
    if (cached) {
      setState({ symbol, quote: cached })
      return
    }

    const controller = new AbortController()
    let active = true

    fetchQuote(symbol, controller.signal)
      .then((quote) => {
        if (!active || !quote) return
        cache.set(symbol, quote)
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
  const quote = state && state.symbol === symbol ? state.quote : cache.get(symbol)

  if (!quote) {
    return <div className="quote-ticker" aria-hidden="true" />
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
