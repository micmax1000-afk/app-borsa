import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import QuoteTicker from '../components/QuoteTicker'
import { clearQuoteCache } from '../utils/quoteCache'

const mockFetch = vi.fn()
global.fetch = mockFetch

describe('QuoteTicker', () => {
  beforeEach(() => {
    mockFetch.mockClear()
    localStorage.clear()
    clearQuoteCache()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('mostra loading state inizialmente', () => {
    mockFetch.mockReturnValue(new Promise(() => {}))
    render(<QuoteTicker symbol="NASDAQ:AAPL" />)
    expect(screen.getByLabelText('Caricamento quotazione')).toBeInTheDocument()
  })

  it('mostra la quotazione dopo il fetch', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        close: 150.25,
        change: 1.5,
        change_abs: 2.25,
        currency: 'USD',
        pricescale: 100
      })
    })

    render(<QuoteTicker symbol="NASDAQ:AAPL" />)

    await waitFor(
      () => {
        expect(screen.queryByLabelText('Caricamento quotazione')).not.toBeInTheDocument()
      },
      { timeout: 3000 }
    )
    expect(screen.getByText(/USD/)).toBeInTheDocument()
  })

  it('mostra Trend positivo per variazione positiva', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        close: 150.25,
        change: 1.5,
        change_abs: 2.25,
        currency: 'USD',
        pricescale: 100
      })
    })

    const { container } = render(<QuoteTicker symbol="NASDAQ:AAPL" />)

    await waitFor(
      () => {
        expect(container.querySelector('.is-up')).toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })

  it('mostra la percentuale come badge senza parentesi', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        close: 150.25,
        change: 1.5,
        change_abs: 2.25,
        currency: 'USD',
        pricescale: 100
      })
    })

    const { container } = render(<QuoteTicker symbol="NASDAQ:AAPL" />)

    await waitFor(() => {
      expect(container.querySelector('.quote-pct-badge.is-up')).toBeInTheDocument()
    })
    expect(container.querySelector('.quote-pct-badge')?.textContent).toBe('+1,50%')
    expect(container.textContent).not.toContain('(+1,50%)')
  })

  it('mostra Trend negativo per variazione negativa', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        close: 150.25,
        change: -1.5,
        change_abs: -2.25,
        currency: 'USD',
        pricescale: 100
      })
    })

    const { container } = render(<QuoteTicker symbol="NASDAQ:AAPL" />)

    await waitFor(
      () => {
        expect(container.querySelector('.is-down')).toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })

  it('restಾ senza prezzo se il fetch fallisce', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))

    render(<QuoteTicker symbol="NASDAQ:AAPL" />)

    await waitFor(
      () => {
        expect(mockFetch).toHaveBeenCalled()
      },
      { timeout: 3000 }
    )
    expect(screen.getByLabelText('Caricamento quotazione')).toBeInTheDocument()
  })
})
