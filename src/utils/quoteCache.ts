import type { Quote } from './format'

const CACHE_TTL = 5 * 60 * 1000
const STORAGE_KEY = 'appBorsa:quoteCache'

type CacheEntry = { quote: Quote; timestamp: number }

const memoryCache = new Map<string, CacheEntry>()

function loadPersistentCache(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Record<string, CacheEntry>
    const now = Date.now()
    for (const [symbol, entry] of Object.entries(parsed)) {
      if (now - entry.timestamp < CACHE_TTL) memoryCache.set(symbol, entry)
    }
  } catch {
    // ignora
  }
}

function savePersistentCache(): void {
  try {
    const now = Date.now()
    const valid: Record<string, CacheEntry> = {}
    for (const [symbol, entry] of memoryCache.entries()) {
      if (now - entry.timestamp < CACHE_TTL) valid[symbol] = entry
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(valid))
  } catch {
    // ignora
  }
}

loadPersistentCache()

export function getCachedQuote(symbol: string): Quote | null {
  const entry = memoryCache.get(symbol)
  if (!entry) return null
  if (Date.now() - entry.timestamp >= CACHE_TTL) {
    memoryCache.delete(symbol)
    return null
  }
  return entry.quote
}

export function setCachedQuote(symbol: string, quote: Quote): void {
  memoryCache.set(symbol, { quote, timestamp: Date.now() })
  savePersistentCache()
}

export function clearQuoteCache(): void {
  memoryCache.clear()
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignora
  }
}
