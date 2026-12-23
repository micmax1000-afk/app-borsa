import { memo } from 'react'
import { decimalsFor, formatSigned, formatValue } from '../utils/format'
import { useQuote } from '../hooks/useQuote'

/** Badge percentuale a pillola, verde/rosso secondo il segno della variazione. */
export function QuotePctBadge({ changePct }: { changePct: number }) {
  const trend = changePct > 0 ? 'is-up' : changePct < 0 ? 'is-down' : 'is-flat'
  return (
    <span className={`quote-pct-badge ${trend}`}>{`${formatSigned(changePct, 2)}%`}</span>
  )
}

/**
 * Quotazione compatta per le righe delle liste (foglio simbolo e Altro):
 * prezzo e badge percentuale allineati a destra. Solo testo, nessun pulsante:
 * il tocco resta quello della riga. Se la quotazione non arriva non mostra
 * nulla e la riga resta com'era.
 */
function QuoteBadge({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  if (!quote) return null

  const price = formatValue(quote.price, decimalsFor(quote.pricescale))

  return (
    <span className="quote-badge">
      <span className="quote-badge-price">
        {price}
        {quote.currency && <span className="quote-currency">{quote.currency}</span>}
      </span>
      <QuotePctBadge changePct={quote.changePct} />
    </span>
  )
}

export default memo(QuoteBadge)
