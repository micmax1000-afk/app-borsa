import { useState, useEffect, useCallback } from 'react'

export interface WatchlistItem {
  label: string
  symbol: string
}

export interface WatchlistTab {
  id: string
  name: string
  items: WatchlistItem[]
}

const STORAGE_LISTS = 'appBorsa:lists'
const STORAGE_ACTIVE_LIST = 'appBorsa:activeListId'
const LEGACY_KEY = 'appBorsa:watchlist'

export const DEFAULT_ITEMS: WatchlistItem[] = [
  { label: 'FTSE MIB', symbol: 'INDEX:FTSEMIB' },
  { label: 'S&P 500', symbol: 'SP:SPX' },
  { label: 'Apple', symbol: 'NASDAQ:AAPL' },
  { label: 'Bitcoin', symbol: 'BITSTAMP:BTCUSD' },
  { label: 'EUR/USD', symbol: 'FX:EURUSD' }
]

function makeId() {
  return Math.random().toString(36).slice(2, 9)
}

function loadLists(): WatchlistTab[] {
  try {
    const raw = localStorage.getItem(STORAGE_LISTS)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const items = JSON.parse(legacy)
      if (Array.isArray(items) && items.length > 0) {
        return [{ id: 'default', name: 'Preferiti', items }]
      }
    }
  } catch {
    // ignora
  }
  return [{ id: 'default', name: 'Preferiti', items: DEFAULT_ITEMS }]
}

function loadActiveListId(lists: WatchlistTab[]): string {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_LIST)
    if (raw && lists.some((l) => l.id === raw)) return raw
  } catch {
    // ignora
  }
  return lists[0].id
}

export function useWatchlist() {
  const [lists, setLists] = useState<WatchlistTab[]>(loadLists)
  const [activeListId, setActiveListId] = useState<string>(() => loadActiveListId(lists))

  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0]

  useEffect(() => {
    localStorage.setItem(STORAGE_LISTS, JSON.stringify(lists))
  }, [lists])

  useEffect(() => {
    localStorage.setItem(STORAGE_ACTIVE_LIST, activeListId)
  }, [activeListId])

  const updateActiveListItems = useCallback(
    (updater: (items: WatchlistItem[]) => WatchlistItem[]) => {
      setLists((prev) =>
        prev.map((l) => (l.id === activeListId ? { ...l, items: updater(l.items) } : l))
      )
    },
    [activeListId]
  )

  const addToWatchlist = useCallback(
    (sym: string, label: string) => {
      const upper = sym.toUpperCase()
      updateActiveListItems((items) =>
        items.some((item) => item.symbol === upper) ? items : [...items, { label, symbol: upper }]
      )
    },
    [updateActiveListItems]
  )

  const removeFromWatchlist = useCallback(
    (sym: string) => {
      updateActiveListItems((items) => items.filter((item) => item.symbol !== sym))
    },
    [updateActiveListItems]
  )

  const moveItem = useCallback(
    (index: number, direction: 1 | -1) => {
      updateActiveListItems((items) => {
        const target = index + direction
        if (target < 0 || target >= items.length) return items
        const copy = [...items]
        ;[copy[index], copy[target]] = [copy[target], copy[index]]
        return copy
      })
    },
    [updateActiveListItems]
  )

  const addList = useCallback((name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return null
    const id = makeId()
    setLists((prev) => [...prev, { id, name: trimmed, items: [] }])
    setActiveListId(id)
    return id
  }, [])

  const deleteList = useCallback(
    (id: string) => {
      setLists((prev) => {
        if (prev.length <= 1) return prev
        const next = prev.filter((l) => l.id !== id)
        if (activeListId === id) {
          setActiveListId(next[0]?.id ?? prev[0].id)
        }
        return next
      })
    },
    [activeListId]
  )

  const switchList = useCallback((id: string) => {
    setActiveListId(id)
  }, [])

  return {
    lists,
    activeList,
    activeListId,
    addToWatchlist,
    removeFromWatchlist,
    moveItem,
    addList,
    deleteList,
    switchList
  }
}
