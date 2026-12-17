// Shared charts. Price charts: TradingView lightweight-charts (Apache-2.0; its NOTICE asks for an
// attribution link, shown in the chart corner). Everything else: Apache ECharts.
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import {
  CandlestickSeries,
  ColorType,
  createChart,
  createSeriesMarkers,
  HistogramSeries,
  LineSeries,
  LineStyle,
  type IChartApi,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts'

export const C = {
  bg: '#13161b',
  rule: '#20242c',
  ink: '#e6e8ec',
  ink2: '#8b919c',
  ink3: '#666c78',
  up: '#26a69a',
  down: '#ef5350',
  fn: '#4c8dff',
  sym: '#e8a33d',
  chip: '#232833',
  series: ['#4c8dff', '#e8a33d', '#26a69a', '#ef5350', '#a78bfa', '#22d3ee', '#f472b6', '#8b919c'],
}

/** Any ECharts option, themed dark; resizes with its box. Give the parent a height. */
export function EChart({ option, className, onClick }: { option: echarts.EChartsCoreOption; className?: string; onClick?: (p: unknown) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  useEffect(() => {
    if (!ref.current) return
    const c = echarts.init(ref.current, undefined, { renderer: 'canvas' })
    chart.current = c
    const ro = new ResizeObserver(() => c.resize())
    ro.observe(ref.current)
    return () => {
      ro.disconnect()
      c.dispose()
    }
  }, [])
  useEffect(() => {
    const c = chart.current
    if (!c) return
    c.setOption(
      {
        backgroundColor: 'transparent',
        textStyle: { color: C.ink2, fontFamily: 'Inter, system-ui, sans-serif', fontSize: 11 },
        grid: { left: 44, right: 12, top: 16, bottom: 24, containLabel: false },
        tooltip: { backgroundColor: C.chip, borderColor: C.rule, textStyle: { color: C.ink, fontSize: 11 } },
        color: C.series,
        ...option,
      } as echarts.EChartsCoreOption,
      true
    )
    c.off('click')
    if (onClick) c.on('click', onClick)
  }, [option, onClick])
  return <div ref={ref} className={className ?? 'h-full w-full'} />
}

/** Axis defaults for ECharts cartesian charts in the desk style. */
export const axis = {
  x: (data?: unknown[]) => ({
    type: data ? 'category' : 'time',
    data,
    axisLine: { lineStyle: { color: C.rule } },
    axisLabel: { color: C.ink3, fontSize: 10 },
    splitLine: { show: false },
  }),
  y: (fmt?: (v: number) => string) => ({
    type: 'value',
    scale: true,
    axisLabel: { color: C.ink3, fontSize: 10, formatter: fmt },
    splitLine: { lineStyle: { color: C.rule } },
  }),
}

export type Bar = { time: string; open: number; high: number; low: number; close: number; volume?: number }
export type Level = { price: number; label: string; color?: string; dashed?: boolean }
export type Marker = { time: string; label: string; color?: string; position?: 'above' | 'below'; shape?: 'arrowUp' | 'arrowDown' | 'circle' | 'square' }

const toTime = (d: string) => (Math.floor(Date.parse(d.length === 10 ? d + 'T00:00:00Z' : d) / 1000) as UTCTimestamp)

/** Candles (or a line when bars have only close), volume underneath, horizontal levels, markers. */
export function PriceChart(props: { bars: Bar[]; levels?: Level[]; markers?: Marker[]; line?: boolean; compare?: { time: string; value: number }[]; className?: string }) {
  const { bars, levels, markers, line, compare, className } = props
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current || bars.length === 0) return
    const chart: IChartApi = createChart(ref.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: C.ink3, fontSize: 10, attributionLogo: true },
      grid: { vertLines: { color: 'transparent' }, horzLines: { color: C.rule } },
      rightPriceScale: { borderColor: C.rule },
      timeScale: { borderColor: C.rule },
      crosshair: { mode: 0 },
    })
    const data = [...bars].sort((a, b) => a.time.localeCompare(b.time))
    const main = line
      ? chart.addSeries(LineSeries, { color: C.fn, lineWidth: 2 })
      : chart.addSeries(CandlestickSeries, { upColor: C.up, downColor: C.down, borderVisible: false, wickUpColor: C.up, wickDownColor: C.down })
    if (line) main.setData(data.map((b) => ({ time: toTime(b.time), value: b.close })))
    else main.setData(data.map((b) => ({ time: toTime(b.time), open: b.open, high: b.high, low: b.low, close: b.close })))
    if (data.some((b) => b.volume)) {
      const vol = chart.addSeries(HistogramSeries, { priceScaleId: 'vol', priceFormat: { type: 'volume' }, color: '#2a3140' })
      chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } })
      vol.setData(data.map((b) => ({ time: toTime(b.time), value: b.volume ?? 0, color: b.close >= b.open ? '#1f4d49' : '#5a2a2a' })))
    }
    if (compare?.length) {
      const cmp = chart.addSeries(LineSeries, { color: C.ink3, lineWidth: 1, priceScaleId: 'left' })
      chart.priceScale('left').applyOptions({ visible: false })
      cmp.setData([...compare].sort((a, b) => a.time.localeCompare(b.time)).map((p) => ({ time: toTime(p.time), value: p.value })))
    }
    for (const l of levels ?? [])
      main.createPriceLine({ price: l.price, color: l.color ?? C.sym, lineWidth: 1, lineStyle: l.dashed === false ? LineStyle.Solid : LineStyle.Dashed, axisLabelVisible: true, title: l.label })
    if (markers?.length) {
      const ms: SeriesMarker<Time>[] = markers
        .map((m) => ({ time: toTime(m.time), position: m.position === 'below' ? 'belowBar' : 'aboveBar', color: m.color ?? C.sym, shape: m.shape ?? 'circle', text: m.label }) as SeriesMarker<Time>)
        .sort((a, b) => (a.time as number) - (b.time as number))
      createSeriesMarkers(main, ms)
    }
    chart.timeScale().fitContent()
    return () => chart.remove()
  }, [bars, levels, markers, line, compare])
  return <div ref={ref} className={className ?? 'h-full w-full'} />
}

/** A thin horizontal share bar (0–1). */
export function ShareBar({ value, color = C.fn }: { value: number; color?: string }) {
  const w = Math.max(0, Math.min(1, value)) * 100
  return (
    <span className='inline-block h-[5px] w-full rounded bg-desk-chip align-middle'>
      <span className='block h-[5px] rounded' style={{ width: `${w}%`, background: color }} />
    </span>
  )
}
