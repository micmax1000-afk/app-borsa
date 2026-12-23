import { memo } from 'react'
import TradingViewWidgetLoader from './TradingViewWidgetLoader'

interface TechnicalAnalysisWidgetProps {
  symbol: string
  theme?: 'light' | 'dark'
}

/**
 * Widget gratuito "Technical Analysis" di TradingView: mostra un gauge
 * aggregato Comprare/Vendere/Neutrale calcolato da medie mobili e
 * oscillatori (RSI, MACD, Stocastico, ecc.).
 *
 * IMPORTANTE: è un indicatore algoritmico, non un consiglio di
 * investimento. Non esegue operazioni: è puramente informativo.
 * Documentazione: https://www.tradingview.com/widget/technical-analysis/
 */
function TechnicalAnalysisWidget({ symbol, theme = 'dark' }: TechnicalAnalysisWidgetProps) {
  return (
    <TradingViewWidgetLoader
      scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js"
      config={{
        interval: '1D',
        width: '100%',
        isTransparent: false,
        height: '100%',
        symbol: symbol,
        showIntervalTabs: true,
        locale: 'it',
        colorTheme: theme
      }}
    />
  )
}

export default memo(TechnicalAnalysisWidget)
