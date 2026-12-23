import { useEffect, useRef, useState, memo } from 'react'

interface TradingViewWidgetLoaderProps {
  scriptSrc: string
  config: Record<string, unknown>
  className?: string
}

/**
 * Wrapper comune per i widget TradingView: mostra uno spinner durante
 * il caricamento e gestisce il cleanup dello script.
 */
function TradingViewWidgetLoader({ scriptSrc, config, className }: TradingViewWidgetLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!containerRef.current) return
    setLoading(true)
    containerRef.current.innerHTML = ''

    const script = document.createElement('script')
    script.src = scriptSrc
    script.type = 'text/javascript'
    script.async = true
    script.innerHTML = JSON.stringify(config)
    script.onload = () => setLoading(false)
    script.onerror = () => setLoading(false)

    containerRef.current.appendChild(script)

    // Timeout di sicurezza: nascondi lo spinner dopo 10s comunque
    const timeout = setTimeout(() => setLoading(false), 10000)

    return () => {
      clearTimeout(timeout)
      if (containerRef.current) containerRef.current.innerHTML = ''
    }
  }, [scriptSrc, JSON.stringify(config)])

  return (
    <div className={`tradingview-widget-wrapper ${className ?? ''}`.trim()}>
      {loading && (
        <div className="widget-loading" role="status" aria-label="Caricamento widget">
          <span className="widget-spinner" aria-hidden="true" />
          <span className="widget-loading-text">Caricamento…</span>
        </div>
      )}
      <div className="tradingview-widget-container" ref={containerRef}>
        <div className="tradingview-widget-container__widget" />
      </div>
    </div>
  )
}

export default memo(TradingViewWidgetLoader)
