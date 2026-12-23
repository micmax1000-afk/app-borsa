import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import App from './App'
import { clearQuoteCache } from './utils/quoteCache'

// Il grafico TradingView è un widget esterno: nei test basta un segnaposto.
vi.mock('./components/TradingViewWidget', () => ({
  default: ({ symbol }: { symbol: string }) => <div data-testid="chart">{symbol}</div>
}))

// Simula la piattaforma nativa per provare il tasto Indietro Android.
const backHandlers: Array<() => void> = []
const exitApp = vi.fn()
vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true },
  CapacitorHttp: { get: vi.fn() }
}))
vi.mock('@capacitor/app', () => ({
  App: {
    addListener: vi.fn(async (_event: string, handler: () => void) => {
      backHandlers.push(handler)
      return { remove: vi.fn(async () => undefined) }
    }),
    exitApp: () => exitApp()
  }
}))

const mockFetch = vi.fn()
global.fetch = mockFetch

function pressBack() {
  act(() => {
    backHandlers.forEach((handler) => handler())
  })
}

describe('App semplificata', () => {
  beforeEach(() => {
    localStorage.clear()
    clearQuoteCache()
    backHandlers.length = 0
    exitApp.mockClear()
    mockFetch.mockReset()
    // Quotazioni non disponibili: le righe restano senza prezzo, senza errori.
    mockFetch.mockRejectedValue(new Error('offline'))
  })

  it('ha solo Grafico e Altro, senza Segnale, News e Confronta', () => {
    render(<App />)

    const nav = screen.getByLabelText('Sezioni')
    expect(nav.querySelectorAll('button')).toHaveLength(2)
    expect(screen.getByText('Grafico')).toBeInTheDocument()
    expect(screen.getByText('Altro')).toBeInTheDocument()
    expect(screen.queryByText('Segnale')).not.toBeInTheDocument()
    expect(screen.queryByText('News')).not.toBeInTheDocument()
    expect(screen.queryByText('Confronta')).not.toBeInTheDocument()
    expect(screen.getByTestId('chart')).toBeInTheDocument()
  })

  it('il foglio simbolo si chiude con la X e con il tocco fuori', () => {
    const { container } = render(<App />)
    const overlay = container.querySelector('.sheet-overlay') as HTMLElement

    fireEvent.click(screen.getAllByText('FTSE MIB')[0])
    expect(overlay.className).toContain('open')
    expect(screen.getByText('Cambia simbolo')).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Chiudi'))
    expect(overlay.className).not.toContain('open')

    fireEvent.click(screen.getAllByText('FTSE MIB')[0])
    expect(overlay.className).toContain('open')
    fireEvent.click(overlay)
    expect(overlay.className).not.toContain('open')
  })

  it('Indietro chiude il foglio, da Altro torna a Grafico, poi esce', async () => {
    const { container } = render(<App />)
    const overlay = container.querySelector('.sheet-overlay') as HTMLElement
    // aspetta la registrazione del listener nativo
    await act(async () => undefined)
    expect(backHandlers.length).toBeGreaterThan(0)

    fireEvent.click(screen.getAllByText('FTSE MIB')[0])
    expect(overlay.className).toContain('open')
    pressBack()
    expect(overlay.className).not.toContain('open')
    expect(exitApp).not.toHaveBeenCalled()

    fireEvent.click(screen.getByText('Altro'))
    expect(screen.getByText('Aspetto')).toBeInTheDocument()
    pressBack()
    expect(screen.queryByText('Aspetto')).not.toBeInTheDocument()
    expect(screen.getByTestId('chart')).toBeInTheDocument()
    expect(exitApp).not.toHaveBeenCalled()

    pressBack()
    expect(exitApp).toHaveBeenCalledTimes(1)
  })
})
