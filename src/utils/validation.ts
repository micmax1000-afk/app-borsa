const SYMBOL_REGEX = /^[A-Z0-9_.!:\-/]+$/i

/** Valida e normalizza un simbolo TradingView (es. "NASDAQ:AAPL"). */
export function sanitizeSymbol(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  if (!SYMBOL_REGEX.test(trimmed)) return null
  if (trimmed.length > 64) return null
  return trimmed.toUpperCase()
}

/** Estrae il ticker da un simbolo completo "BORSA:TICKER". */
export function tickerFromSymbol(symbol: string): string {
  return symbol.includes(':') ? symbol.split(':')[1] : symbol
}

/** Rimuove tag <em> dari risposte API TradingView. */
export function stripTags(text: string): string {
  return text.replace(/<\/?em>/g, '')
}
