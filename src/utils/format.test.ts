import { describe, it, expect } from 'vitest'
import { decimalsFor, formatValue, formatSigned, toQuote } from '../utils/format'

describe('decimalsFor', () => {
  it('calcola decimali da pricescale', () => {
    expect(decimalsFor(100)).toBe(2)
    expect(decimalsFor(1000)).toBe(3)
    expect(decimalsFor(1)).toBe(0)
  })

  it('limita a massimo 6 decimali', () => {
    expect(decimalsFor(10000000)).toBe(6)
  })

  it('gestisce valori non finite', () => {
    expect(decimalsFor(NaN)).toBe(2)
    expect(decimalsFor(Infinity)).toBe(2)
  })
})

describe('formatValue', () => {
  it('formatta con decimali corretti', () => {
    // jsdom non ha ICU completo: verifichiamo solo la presenza dei decimali
    const result = formatValue(1234.56, 2)
    expect(result).toContain(',')
    expect(result.replace(/\D/g, '')).toBe('123456')
  })

  it('formatta interi senza decimali', () => {
    const result = formatValue(1234, 0)
    expect(result).not.toContain(',')
    expect(result.replace(/\D/g, '')).toBe('1234')
  })
})

describe('formatSigned', () => {
  it('formatta valori positivi con +', () => {
    const result = formatSigned(10.5, 2)
    expect(result.startsWith('+')).toBe(true)
    expect(result.replace(/\D/g, '')).toBe('1050')
  })

  it('formatta valori negativi con −', () => {
    const result = formatSigned(-10.5, 2)
    expect(result.startsWith('−')).toBe(true)
    expect(result.replace(/\D/g, '')).toBe('1050')
  })

  it('formatta zero senza segno', () => {
    const result = formatSigned(0, 2)
    expect(result.startsWith('+')).toBe(false)
    expect(result.startsWith('−')).toBe(false)
    expect(result.replace(/\D/g, '')).toBe('000')
  })
})

describe('toQuote', () => {
  it('parse una risposta valida', () => {
    const result = toQuote({
      close: 150.25,
      change: 1.5,
      change_abs: 2.25,
      currency: 'USD',
      pricescale: 100
    })
    expect(result).toEqual({
      price: 150.25,
      changePct: 1.5,
      changeAbs: 2.25,
      currency: 'USD',
      pricescale: 100
    })
  })

  it('restituisce null se close non è un numero', () => {
    expect(toQuote({ close: 'invalid' })).toBeNull()
    expect(toQuote({})).toBeNull()
  })

  it('usa valori di default per campi mancanti', () => {
    const result = toQuote({ close: 100 })
    expect(result).toEqual({
      price: 100,
      changePct: 0,
      changeAbs: 0,
      currency: null,
      pricescale: 100
    })
  })
})
