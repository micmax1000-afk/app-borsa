import { memo } from 'react'
import TradingViewWidgetLoader from './TradingViewWidgetLoader'

interface TradingViewWidgetProps {
  symbol: string
  theme?: 'light' | 'dark'
}

/**
 * Incorpora il widget gratuito "Advanced Real-Time Chart" di TradingView.
 * Documentazione: https://www.tradingview.com/widget/advanced-chart/
 *
 * Include di serie: selezione indicatori (RSI, MACD, Bollinger, medie
 * mobili, Stocastico, ecc.), disegno di trendline, più timeframe,
 * confronto simboli, tutto gestito dall'utente direttamente nel grafico.
 */
function TradingViewWidget({ symbol, theme = 'dark' }: TradingViewWidgetProps) {
  return (
    <TradingViewWidgetLoader
      scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js"
      config={{
        autosize: true,
        symbol: symbol,
        interval: 'D',
        timezone: 'Europe/Rome',
        theme: theme,
        style: '1',
        locale: 'it',
        enable_publishing: false,
        // Indicatori precaricati all'apertura del grafico; l'utente può
        // aggiungerne/rimuoverne altri dal menu "Indicatori" nel widget
        studies: ['STD;RSI', 'STD;MACD', 'STD;Bollinger_Bands'],
        hide_top_toolbar: false,
        hide_side_toolbar: false,
        hide_legend: false,
        allow_symbol_change: true,
        support_host: 'https://www.tradingview.com'
      }}
    />
  )
}

export default memo(TradingViewWidget)
