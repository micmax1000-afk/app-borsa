import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import QuoteBadge from '../components/QuoteBadge'
import { clearQuoteCache, setCachedQuote } from '../utils/quoteCache'

const mockFetch = vi.fn()
global.fetch = mockFetch

describe('QuoteBadge', () => {
  beforeEach(() => {
    mockFetch.mockClear()
    localStorage.clear()
    clearQuoteCache()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('mostra prezzo e badge percentuale dopo il fetch', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        close: 97432.1,
        change: -2.34,
        change_abs: -2332.5,
        currency: 'USD',
        pricescale: 100
      })
    })

    const { container } = render(<QuoteBadge symbol="BITSTAMP:BTCUSD" />)

    await waitFor(() => {
      expect(container.querySelector('.quote-pct-badge.is-down')).toBeInTheDocument()
    })
    expect(screen.getByText(/97\.432,10/)).toBeInTheDocument()
    expect(screen.getByText(/USD/)).toBeInTheDocument()
    expect(container.querySelector('.quote-pct-badge')?.textContent).toBe('−2,34%')
  })

  it('usa la cache senza fare fetch', () => {
    setCachedQuote('NASDAQ:AAPL', {
      price: 150.25,
      changeAbs: 2.25,
      changePct: 1.5,
      currency: 'USD',
      pricescale: 100
    })

    const { container } = render(<QuoteBadge symbol="NASDAQ:AAPL" />)

    expect(mockFetch).not.toHaveBeenCalled()
    expect(screen.getByText(/150,25/)).toBeInTheDocument()
    expect(container.querySelector('.quote-pct-badge.is-up')?.textContent).toBe('+1,50%')
  })

  it('non mostra nulla se il fetch fallisce', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))

    const { container } = render(<QuoteBadge symbol="NASDAQ:AAPL" />)

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalled()
    })
    expect(container.querySelector('.quote-badge')).not.toBeInTheDocument()
  })
})
