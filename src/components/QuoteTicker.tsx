import { memo } from 'react'
import { decimalsFor, formatSigned, formatValue } from '../utils/format'
import { useQuote } from '../hooks/useQuote'
import { QuotePctBadge } from './QuoteBadge'

interface QuoteTickerProps {
  symbol: string
}

/**
 * Riga di quotazione compatta per la barra superiore: prezzo, variazione
 * assoluta e badge percentuale del simbolo attivo. I dati sono cachati in
 * memoria e in localStorage per 5 minuti (vedi useQuote).
 */
function QuoteTicker({ symbol }: QuoteTickerProps) {
  const quote = useQuote(symbol)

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
        <span className="quote-change-abs">{changeAbs}</span>
        <QuotePctBadge changePct={quote.changePct} />
      </span>
    </div>
  )
}

export default memo(QuoteTicker)
