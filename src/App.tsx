import { useEffect, useMemo, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import TradingViewWidget from './components/TradingViewWidget'
import TechnicalAnalysisWidget from './components/TechnicalAnalysisWidget'
import QuoteTicker from './components/QuoteTicker'
import QuoteBadge from './components/QuoteBadge'
import NewsWidget from './components/NewsWidget'
import ToastContainer from './components/ToastContainer'
import FocusTrap from './components/FocusTrap'
import { useWatchlist, DEFAULT_ITEMS } from './hooks/useWatchlist'
import { useTheme, type Theme } from './hooks/useTheme'
import { useToast } from './hooks/useToast'
import { sanitizeSymbol, tickerFromSymbol, stripTags } from './utils/validation'

type RemoteResult = { symbol: string; label: string; exchange: string }
type TradingViewSymbolResult = {
  symbol?: string
  prefix?: string
  exchange?: string
  description?: string
}
type MainView = 'chart' | 'compare' | 'more'

const STORAGE_LAST_SYMBOL = 'appBorsa:lastSymbol'
const STORAGE_RECENTS = 'appBorsa:recents'
const STORAGE_MULTI = 'appBorsa:multiSymbols'
const MAX_RECENTS = 8

function loadLastSymbol(fallback: string): string {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('s')
    const sanitized = fromUrl ? sanitizeSymbol(fromUrl) : null
    if (sanitized) return sanitized
  } catch {
    // ignora
  }
  try {
    const raw = localStorage.getItem(STORAGE_LAST_SYMBOL)
    if (raw) return raw
  } catch {
    // ignora
  }
  return fallback
}

function loadRecents(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_RECENTS)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignora
  }
  return []
}

function loadMultiSymbols(fallback: string[]): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_MULTI)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length === 4) return parsed
    }
  } catch {
    // ignora
  }
  return fallback
}

function labelFromSymbol(symbol: string): string {
  return tickerFromSymbol(symbol)
}

/* Icone disegnate a mano: niente emoji nella barra */
function IconShare() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M12 15V4m0 0L8.5 7.5M12 4l3.5 3.5M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconTheme({ theme }: { theme: Theme }) {
  if (theme === 'dark') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconChart() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M4 19V9m0 10h16M8 19V5m0 14h0M12 19v-7m4 7V8m4 11v-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconCompare() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function IconMore() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="5" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="19" cy="12" r="1.6" fill="currentColor" />
    </svg>
  )
}

function IconExpand() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <path
        d="M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconCycle() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <path
        d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconSignal() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M4 19a9 9 0 1 1 16 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M12 19l4.2-5.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="12" cy="19" r="1.4" fill="currentColor" />
    </svg>
  )
}

function IconNews() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="3.5" y="5" width="14" height="14" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M17.5 9H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H6M7 9h7M7 12.5h7M7 16h4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function App() {
  const { lists, activeList, activeListId, addToWatchlist, removeFromWatchlist, moveItem, addList, deleteList, switchList } =
    useWatchlist()
  const { theme, toggleTheme } = useTheme()
  const { toasts, showToast, dismissToast } = useToast()

  const [symbol, setSymbolState] = useState(() =>
    loadLastSymbol(activeList.items[0]?.symbol ?? DEFAULT_ITEMS[0].symbol)
  )
  const [recents, setRecents] = useState<string[]>(loadRecents)
  const [mainView, setMainView] = useState<MainView>('chart')
  const [multiSymbols, setMultiSymbols] = useState<string[]>(() =>
    loadMultiSymbols(
      Array.from({ length: 4 }, (_, i) => activeList.items[i]?.symbol ?? DEFAULT_ITEMS[i % DEFAULT_ITEMS.length].symbol)
    )
  )

  const [showSignal, setShowSignal] = useState(false)
  const [showNews, setShowNews] = useState(false)
  const [showSymbolSheet, setShowSymbolSheet] = useState(false)
  const [query, setQuery] = useState('')
  const [remoteResults, setRemoteResults] = useState<RemoteResult[]>([])
  const [searching, setSearching] = useState(false)
  const [showAddListDialog, setShowAddListDialog] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [listToDelete, setListToDelete] = useState<string | null>(null)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const touchStartX = useRef<number | null>(null)

  // Persistenza
  useEffect(() => {
    localStorage.setItem(STORAGE_LAST_SYMBOL, symbol)
  }, [symbol])

  useEffect(() => {
    localStorage.setItem(STORAGE_RECENTS, JSON.stringify(recents))
  }, [recents])

  useEffect(() => {
    localStorage.setItem(STORAGE_MULTI, JSON.stringify(multiSymbols))
  }, [multiSymbols])

  // Rimuove ?s= dall'indirizzo dopo averlo letto
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has('s')) {
      url.searchParams.delete('s')
      window.history.replaceState(null, '', url.toString())
    }
  }, [])

  // Tasto Esc chiude il pannello aperto
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setShowSymbolSheet(false)
      setShowSignal(false)
      setShowNews(false)
      setShowAddListDialog(false)
      setListToDelete(null)
      setQuery('')
      setRemoteResults([])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Ricerca simboli live su TradingView
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setRemoteResults([])
      return
    }
    const controller = new AbortController()
    setSearching(true)
    const timer = setTimeout(() => {
      fetch(
        `https://symbol-search.tradingview.com/symbol_search/v3/?text=${encodeURIComponent(q)}&hl=1&lang=it&domain=production`,
        { signal: controller.signal }
      )
        .then((res) => res.json())
        .then((data) => {
          const symbols = (data?.symbols ?? data ?? [])
            .slice(0, 12)
            .map((item: TradingViewSymbolResult) => {
              const ticker = stripTags(item.symbol || '')
              const exchange = stripTags(item.prefix || item.exchange || '')
              return {
                symbol: ticker ? (exchange ? `${exchange}:${ticker}` : ticker).toUpperCase() : '',
                label: stripTags(item.description || ticker),
                exchange: stripTags(item.exchange || '')
              }
            })
            .filter((item: RemoteResult) => item.symbol)
          setRemoteResults(symbols)
        })
        .catch(() => setRemoteResults([]))
        .finally(() => setSearching(false))
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const currentLabel =
    activeList.items.find((item) => item.symbol === symbol)?.label ?? labelFromSymbol(symbol)

  const filteredWatchlist = useMemo(() => {
    const q = query.trim().toUpperCase()
    if (!q) return activeList.items
    return activeList.items.filter(
      (item) => item.label.toUpperCase().includes(q) || item.symbol.toUpperCase().includes(q)
    )
  }, [query, activeList])

  const recentItems = useMemo(
    () =>
      recents
        .filter((s) => s !== symbol)
        .slice(0, MAX_RECENTS)
        .map((s) => ({ symbol: s, label: labelFromSymbol(s) })),
    [recents, symbol]
  )

  const openSymbolSheet = () => {
    setShowSymbolSheet(true)
    setQuery('')
    setRemoteResults([])
    setTimeout(() => searchInputRef.current?.focus(), 50)
  }

  const closeSymbolSheet = () => {
    setShowSymbolSheet(false)
    setQuery('')
    setRemoteResults([])
  }

  const selectSymbol = (sym: string) => {
    const sanitized = sanitizeSymbol(sym)
    if (!sanitized) {
      showToast('Simbolo non valido', 'error')
      return
    }
    setSymbolState(sanitized)
    setRecents((prev) => [sanitized, ...prev.filter((s) => s !== sanitized)].slice(0, MAX_RECENTS))
    closeSymbolSheet()
    setMainView('chart')
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      const sanitized = sanitizeSymbol(query.trim())
      if (sanitized) {
        selectSymbol(sanitized)
      } else {
        showToast('Simbolo non valido. Usa il formato BORSA:TICKER', 'error')
      }
    }
  }

  const handleAddToWatchlist = (sym: string, label: string) => {
    addToWatchlist(sym, label)
    showToast(`${label} aggiunto alla watchlist`, 'success')
  }

  const handleRemoveFromWatchlist = (sym: string, label: string) => {
    removeFromWatchlist(sym)
    showToast(`${label} rimosso dalla watchlist`, 'info')
  }

  const handleAddList = () => {
    const id = addList(newListName)
    if (id) {
      setShowAddListDialog(false)
      setNewListName('')
      showToast(`Lista "${newListName}" creata`, 'success')
    } else {
      showToast('Inserisci un nome per la lista', 'error')
    }
  }

  const confirmDeleteList = () => {
    if (!listToDelete) return
    const list = lists.find((l) => l.id === listToDelete)
    deleteList(listToDelete)
    setListToDelete(null)
    if (list) showToast(`Lista "${list.name}" eliminata`, 'info')
  }

  const changeSymbolBy = (direction: 1 | -1) => {
    const items = activeList.items
    if (items.length < 2) return
    const index = items.findIndex((item) => item.symbol === symbol)
    if (index === -1) return
    const nextIndex = (index + direction + items.length) % items.length
    selectSymbol(items[nextIndex].symbol)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) < 45) return
    changeSymbolBy(delta < 0 ? 1 : -1)
  }

  const isInWatchlist = (sym: string) => activeList.items.some((item) => item.symbol === sym)

  const cycleMultiSlot = (slotIndex: number) => {
    const pool = activeList.items.length > 0 ? activeList.items.map((i) => i.symbol) : DEFAULT_ITEMS.map((i) => i.symbol)
    setMultiSymbols((prev) => {
      const current = prev[slotIndex]
      const currentIndex = pool.indexOf(current)
      let next = pool[(currentIndex + 1) % pool.length]
      let attempts = 0
      while (prev.includes(next) && attempts < pool.length) {
        const i = pool.indexOf(next)
        next = pool[(i + 1) % pool.length]
        attempts++
      }
      const copy = [...prev]
      copy[slotIndex] = next
      return copy
    })
  }

  const shareSymbol = async () => {
    const url = new URL(window.location.href)
    url.search = ''
    url.hash = ''
    url.searchParams.set('s', symbol)
    const shareData = {
      title: 'App Borsa',
      text: `Guarda ${currentLabel} (${symbol}) su App Borsa`,
      url: url.toString()
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`)
        showToast('Link copiato negli appunti', 'success')
      }
    } catch {
      // l'utente ha annullato la condivisione
    }
  }

  // Tasto indietro di Android
  const backActionRef = useRef<() => boolean>(() => false)
  backActionRef.current = () => {
    if (showSymbolSheet) {
      closeSymbolSheet()
      return true
    }
    if (showSignal) {
      setShowSignal(false)
      return true
    }
    if (showNews) {
      setShowNews(false)
      return true
    }
    if (showAddListDialog) {
      setShowAddListDialog(false)
      return true
    }
    if (listToDelete) {
      setListToDelete(null)
      return true
    }
    return false
  }

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    let cancelled = false
    let handle: { remove: () => Promise<void> } | undefined

    CapacitorApp.addListener('backButton', () => {
      if (!backActionRef.current()) void CapacitorApp.exitApp()
    }).then((registered) => {
      if (cancelled) void registered.remove()
      else handle = registered
    })

    return () => {
      cancelled = true
      void handle?.remove()
    }
  }, [])

  return (
    <div className="app">
      <header
        className="topbar"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button className="topbar-symbol" onClick={openSymbolSheet} aria-haspopup="dialog">
          <span className="topbar-symbol-label">{currentLabel}</span>
          <span className="topbar-symbol-full">{symbol}</span>
        </button>
        <div className="topbar-ticker">
          <QuoteTicker symbol={symbol} />
        </div>
        <div className="topbar-actions">
          <button className="icon-btn" onClick={toggleTheme} aria-label="Cambia tema">
            <IconTheme theme={theme} />
          </button>
          <button className="icon-btn" onClick={shareSymbol} aria-label="Condividi">
            <IconShare />
          </button>
        </div>
      </header>

      <main className="main">
        {mainView === 'chart' && (
          <div className="chart-view">
            <div className="chart-slot">
              <TradingViewWidget symbol={symbol} theme={theme} />
            </div>
            <div className="chart-actions">
              <button className="action-pill" onClick={() => setShowSignal(true)}>
                <IconSignal />
                Segnale
              </button>
              <button className="action-pill" onClick={() => setShowNews(true)}>
                <IconNews />
                News
              </button>
            </div>
          </div>
        )}

        {mainView === 'compare' && (
          <div className="multi-grid">
            {multiSymbols.map((sym, i) => (
              <div className="multi-cell" key={i}>
                <div className="multi-cell-header">
                  <span>{labelFromSymbol(sym)}</span>
                  <button
                    className="multi-cycle-btn"
                    onClick={() => selectSymbol(sym)}
                    aria-label={`Apri ${labelFromSymbol(sym)} a schermo intero`}
                  >
                    <IconExpand />
                  </button>
                  <button
                    className="multi-cycle-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      cycleMultiSlot(i)
                    }}
                    aria-label="Cambia simbolo"
                  >
                    <IconCycle />
                  </button>
                </div>
                <div className="multi-cell-chart">
                  <TradingViewWidget symbol={sym} theme={theme} compact />
                </div>
              </div>
            ))}
          </div>
        )}

        {mainView === 'more' && (
          <div className="more-view">
            <section className="card">
              <h2 className="card-title">Aspetto</h2>
              <button className="setting-row" onClick={toggleTheme} aria-pressed={theme === 'dark'}>
                <span className="setting-label">Tema scuro</span>
                <span className="setting-value">{theme === 'dark' ? 'Attivo' : 'Spento'}</span>
              </button>
              <button className="setting-row" onClick={shareSymbol}>
                <span className="setting-label">Condividi {currentLabel}</span>
                <IconShare />
              </button>
            </section>

            <section className="card">
              <div className="card-head">
                <h2 className="card-title">Liste</h2>
                <button className="text-btn" onClick={() => setShowAddListDialog(true)}>
                  Nuova lista
                </button>
              </div>

              <div className="list-tabs">
                {lists.map((l) => (
                  <button
                    key={l.id}
                    className={`list-tab ${l.id === activeListId ? 'active' : ''}`}
                    onClick={() => switchList(l.id)}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
              {lists.length > 1 && (
                <button className="list-delete" onClick={() => setListToDelete(activeList.id)}>
                  Elimina la lista "{activeList.name}"
                </button>
              )}

              <ul className="watchlist-list">
                {activeList.items.map((item, index) => (
                  <li key={item.symbol} className="watchlist-row">
                    <div className="reorder-col">
                      <button
                        className="reorder-btn"
                        disabled={index === 0}
                        onClick={() => moveItem(index, -1)}
                        aria-label="Sposta su"
                      >
                        ▲
                      </button>
                      <button
                        className="reorder-btn"
                        disabled={index === activeList.items.length - 1}
                        onClick={() => moveItem(index, 1)}
                        aria-label="Sposta giù"
                      >
                        ▼
                      </button>
                    </div>
                    <button
                      className={`row-main ${item.symbol === symbol ? 'active' : ''}`}
                      onClick={() => selectSymbol(item.symbol)}
                    >
                      <span className="row-main-text">
                        <span className="watchlist-item-label">{item.label}</span>
                        <span className="watchlist-item-symbol">{item.symbol}</span>
                      </span>
                      <QuoteBadge symbol={item.symbol} />
                    </button>
                    <button
                      className="watchlist-remove"
                      onClick={() => handleRemoveFromWatchlist(item.symbol, item.label)}
                      aria-label={`Rimuovi ${item.label}`}
                    >
                      ✕
                    </button>
                  </li>
                ))}
                {activeList.items.length === 0 && <li className="search-hint">Lista vuota.</li>}
              </ul>

              <button className="primary-btn" onClick={openSymbolSheet}>
                Aggiungi un simbolo
              </button>
            </section>

            <p className="foot-note">
              Il Segnale e l'analisi tecnica sono indicatori algoritmici basati su medie mobili e
              oscillatori: non sono consigli di investimento.
            </p>
          </div>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Sezioni">
        <button
          className={`bottom-nav-item ${mainView === 'chart' ? 'active' : ''}`}
          onClick={() => setMainView('chart')}
          aria-current={mainView === 'chart' ? 'page' : undefined}
        >
          <span className="bottom-nav-icon">
            <IconChart />
          </span>
          <span>Grafico</span>
        </button>
        <button
          className={`bottom-nav-item ${mainView === 'compare' ? 'active' : ''}`}
          onClick={() => setMainView('compare')}
          aria-current={mainView === 'compare' ? 'page' : undefined}
        >
          <span className="bottom-nav-icon">
            <IconCompare />
          </span>
          <span>Confronta</span>
        </button>
        <button
          className={`bottom-nav-item ${mainView === 'more' ? 'active' : ''}`}
          onClick={() => setMainView('more')}
          aria-current={mainView === 'more' ? 'page' : undefined}
        >
          <span className="bottom-nav-icon">
            <IconMore />
          </span>
          <span>Altro</span>
        </button>
      </nav>

      {/* Sheet cambia simbolo */}
      <div
        className={`sheet-overlay ${showSymbolSheet ? 'open' : ''}`}
        onClick={closeSymbolSheet}
      >
        <FocusTrap active={showSymbolSheet}>
          <div
            className="sheet-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Scegli un simbolo"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="sheet-grip" aria-hidden="true" />
            <div className="sheet-head">
              <span className="sheet-title">Cambia simbolo</span>
              <button className="icon-btn" onClick={closeSymbolSheet} aria-label="Chiudi">
                ✕
              </button>
            </div>
            <form className="sheet-search" onSubmit={handleSearchSubmit}>
              <input
                ref={searchInputRef}
                type="search"
                placeholder="Cerca simbolo o azienda"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cerca simbolo"
              />
            </form>

            <ul className="sheet-list">
              {filteredWatchlist.length > 0 && (
                <li className="sheet-section">{activeList.name}</li>
              )}
              {filteredWatchlist.map((item) => (
                <li key={item.symbol}>
                  <button
                    className={`sheet-row ${item.symbol === symbol ? 'active' : ''}`}
                    onClick={() => selectSymbol(item.symbol)}
                  >
                    <span className="sheet-row-main">
                      <span className="watchlist-item-label">{item.label}</span>
                      <span className="watchlist-item-symbol">{item.symbol}</span>
                    </span>
                    {showSymbolSheet && <QuoteBadge symbol={item.symbol} />}
                  </button>
                </li>
              ))}

              {!query.trim() && recentItems.length > 0 && (
                <>
                  <li className="sheet-section">Recenti</li>
                  {recentItems.map((item) => (
                    <li key={`recent-${item.symbol}`}>
                      <button className="sheet-row" onClick={() => selectSymbol(item.symbol)}>
                        <span className="sheet-row-main">
                          <span className="watchlist-item-label">{item.label}</span>
                          <span className="watchlist-item-symbol">{item.symbol}</span>
                        </span>
                        {showSymbolSheet && <QuoteBadge symbol={item.symbol} />}
                      </button>
                    </li>
                  ))}
                </>
              )}

              {query.trim().length >= 2 && (
                <li className="sheet-section">
                  {searching ? 'Ricerca in corso…' : 'Altri risultati'}
                </li>
              )}
              {remoteResults
                .filter((r) => !isInWatchlist(r.symbol))
                .map((item) => (
                  <li key={item.symbol} className="sheet-result">
                    <button className="sheet-row" onClick={() => selectSymbol(item.symbol)}>
                      <span className="sheet-row-main">
                        <span className="watchlist-item-label">{item.label}</span>
                        <span className="watchlist-item-symbol">
                          {item.symbol} · {item.exchange}
                        </span>
                      </span>
                    </button>
                    <button
                      className="watchlist-add"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAddToWatchlist(item.symbol, item.label)
                      }}
                      aria-label={`Aggiungi ${item.label} alla watchlist`}
                    >
                      +
                    </button>
                  </li>
                ))}

              {query.trim() && filteredWatchlist.length === 0 && remoteResults.length === 0 && !searching && (
                <li className="search-hint">Premi Invio per aprire "{query}"</li>
              )}
            </ul>
          </div>
        </FocusTrap>
      </div>

      {/* Pannello segnale */}
      <div
        className={`signal-overlay ${showSignal ? 'open' : ''}`}
        onClick={() => setShowSignal(false)}
      >
        <FocusTrap active={showSignal}>
          <div className="signal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="signal-panel-header">
              <p className="signal-disclaimer">
                Indicatore algoritmico basato su medie mobili e oscillatori — non è un consiglio di investimento
              </p>
              <button
                className="signal-close"
                onClick={() => setShowSignal(false)}
                aria-label="Chiudi"
              >
                ✕
              </button>
            </div>
            {showSignal && <TechnicalAnalysisWidget symbol={symbol} theme={theme} />}
          </div>
        </FocusTrap>
      </div>

      {/* Pannello news */}
      <div
        className={`signal-overlay news-overlay ${showNews ? 'open' : ''}`}
        onClick={() => setShowNews(false)}
      >
        <FocusTrap active={showNews}>
          <div className="signal-panel news-panel" onClick={(e) => e.stopPropagation()}>
            <div className="signal-panel-header">
              <p className="signal-disclaimer">News · {currentLabel}</p>
              <button
                className="signal-close"
                onClick={() => setShowNews(false)}
                aria-label="Chiudi"
              >
                ✕
              </button>
            </div>
            {showNews && <NewsWidget symbol={symbol} theme={theme} />}
          </div>
        </FocusTrap>
      </div>

      {/* Dialog nuova lista */}
      {showAddListDialog && (
        <div className="dialog-overlay" onClick={() => setShowAddListDialog(false)}>
          <FocusTrap active={showAddListDialog}>
            <div
              className="dialog-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Nuova lista"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="dialog-title">Nuova lista</h3>
              <input
                type="text"
                className="dialog-input"
                placeholder="Nome della lista"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddList()
                }}
                autoFocus
              />
              <div className="dialog-actions">
                <button className="dialog-btn" onClick={() => setShowAddListDialog(false)}>
                  Annulla
                </button>
                <button className="dialog-btn dialog-btn-primary" onClick={handleAddList}>
                  Crea
                </button>
              </div>
            </div>
          </FocusTrap>
        </div>
      )}

      {/* Dialog confirma eliminazione */}
      {listToDelete && (
        <div className="dialog-overlay" onClick={() => setListToDelete(null)}>
          <FocusTrap active={!!listToDelete}>
            <div
              className="dialog-panel"
              role="alertdialog"
              aria-modal="true"
              aria-label="Elimina lista"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="dialog-title">Elimina lista</h3>
              <p className="dialog-text">
                Eliminare la lista "{lists.find((l) => l.id === listToDelete)?.name}"?
              </p>
              <div className="dialog-actions">
                <button className="dialog-btn" onClick={() => setListToDelete(null)}>
                  Annulla
                </button>
                <button className="dialog-btn dialog-btn-danger" onClick={confirmDeleteList}>
                  Elimina
                </button>
              </div>
            </div>
          </FocusTrap>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}

export default App
