/** decimali coerenti con il simbolo: il listino espone pricescale (10^decimali) */
export function decimalsFor(pricescale: number): number {
  const d = Math.round(Math.log10(pricescale))
  if (!Number.isFinite(d)) return 2
  return Math.min(6, Math.max(0, d))
}

export function formatValue(value: number, decimals: number): string {
  return new Intl.NumberFormat('it-IT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value)
}

export function formatSigned(value: number, decimals: number): string {
  const text = formatValue(Math.abs(value), decimals)
  if (value > 0) return `+${text}`
  if (value < 0) return `−${text}`
  return text
}

export interface Quote {
  price: number
  changeAbs: number
  changePct: number
  currency: string | null
  pricescale: number
}

export function toQuote(data: Record<string, unknown>): Quote | null {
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
