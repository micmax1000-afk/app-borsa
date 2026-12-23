import { describe, it, expect } from 'vitest'
import { sanitizeSymbol, tickerFromSymbol, stripTags } from '../utils/validation'

describe('sanitizeSymbol', () => {
  it('accetta simboli validi', () => {
    expect(sanitizeSymbol('NASDAQ:AAPL')).toBe('NASDAQ:AAPL')
    expect(sanitizeSymbol('BITSTAMP:BTCUSD')).toBe('BITSTAMP:BTCUSD')
    expect(sanitizeSymbol('FX:EURUSD')).toBe('FX:EURUSD')
    expect(sanitizeSymbol('INDEX:FTSEMIB')).toBe('INDEX:FTSEMIB')
  })

  it('normalizza in maiuscolo', () => {
    expect(sanitizeSymbol('nasdaq:aapl')).toBe('NASDAQ:AAPL')
  })

  it('rimuove spazi bianchi', () => {
    expect(sanitizeSymbol('  NASDAQ:AAPL  ')).toBe('NASDAQ:AAPL')
  })

  it('rifiuta stringa vuota', () => {
    expect(sanitizeSymbol('')).toBeNull()
    expect(sanitizeSymbol('   ')).toBeNull()
  })

  it('rifiuta caratteri non validi', () => {
    expect(sanitizeSymbol('NASDAQ:AAPL;DROP')).toBeNull()
    expect(sanitizeSymbol('<script>')).toBeNull()
    expect(sanitizeSymbol('NASDAQ:AAPL$')).toBeNull()
  })

  it('rifiuta simboli troppo lunghi', () => {
    expect(sanitizeSymbol('A'.repeat(65))).toBeNull()
  })
})

describe('tickerFromSymbol', () => {
  it('estrae il ticker da simbolo con exchange', () => {
    expect(tickerFromSymbol('NASDAQ:AAPL')).toBe('AAPL')
    expect(tickerFromSymbol('BITSTAMP:BTCUSD')).toBe('BTCUSD')
  })

  it('restituisce il simbolo se non ha exchange', () => {
    expect(tickerFromSymbol('AAPL')).toBe('AAPL')
  })
})

describe('stripTags', () => {
  it('rimuove tag <em>', () => {
    expect(stripTags('<em>Apple</em>')).toBe('Apple')
    expect(stripTags('A<em>B</em>C')).toBe('ABC')
  })

  it('gestisce testo senza tag', () => {
    expect(stripTags('Simple text')).toBe('Simple text')
  })
})
