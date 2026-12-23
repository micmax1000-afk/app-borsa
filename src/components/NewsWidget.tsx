import { memo } from 'react'
import TradingViewWidgetLoader from './TradingViewWidgetLoader'

interface NewsWidgetProps {
  symbol: string
  theme: 'light' | 'dark'
}

/**
 * Widget gratuito "Timeline" di TradingView: mostra le ultime notizie
 * relative al simbolo attivo. Documentazione:
 * https://www.tradingview.com/widget/timeline/
 */
function NewsWidget({ symbol, theme }: NewsWidgetProps) {
  return (
    <TradingViewWidgetLoader
      scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-timeline.js"
      config={{
        feedMode: 'symbol',
        symbol: symbol,
        colorTheme: theme,
        isTransparent: false,
        displayMode: 'regular',
        width: '100%',
        height: '100%',
        locale: 'it'
      }}
    />
  )
}

export default memo(NewsWidget)
