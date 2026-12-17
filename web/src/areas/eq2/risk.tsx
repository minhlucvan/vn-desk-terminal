// EQ RISK: the stock risk card (`invest risk stocks --sym SYM`): 13 dimensions, measures vs peers and vs the
// stock's own history, flags, and the dossier's Risks page as the reading.
import { useState } from 'react'
import { useSource } from '@/data/api'
import { C, EChart } from '@/widgets/charts'
import { Frame, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { gate, Md, NA, num, pct0, symOf, useNote } from './common'
import { t } from '@/lib/i18n'

export type RiskMetric = {
  metric: string
  dim: string
  label: string
  value: number | null
  xs_pct: number | null
  own_pct: number | null
  own_pct_3m_ago: number | null
  flag: string
  moving: boolean
}
export type RiskCard = {
  symbol: string
  sector: string
  bank: boolean
  metrics: RiskMetric[]
  dims: Record<string, number | null>
  score: number
  red: string[]
  amber: string[]
  moving: string[]
  notes: string[]
  radar: string[]
}

const src = (s: string) => `invest risk stocks --sym ${s}`

function useCard(sym: string) {
  return useSource<RiskCard | null>('eq.risk.card', { symbol: sym })
}

export function RiskDims({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useCard(sym)
  const d = q.data
  const g = gate(q, src(sym))
  if (g || !d) return <Frame title='Risk by dimension' size={size} src={src(sym)} meta={q.meta}>{g ?? <NA why={`no risk card for ${sym}`} />}</Frame>
  const dims = Object.entries(d.dims)
  const option = {
    grid: { left: 80, right: 16, top: 8, bottom: 20 },
    xAxis: { type: 'value', min: 0, max: 1, axisLabel: { color: C.ink3, fontSize: 10, formatter: (v: number) => `${v * 100}%` }, splitLine: { lineStyle: { color: C.rule } } },
    yAxis: { type: 'category', data: dims.map(([k]) => k).reverse(), axisLabel: { color: C.ink2, fontSize: 10.5 }, axisLine: { lineStyle: { color: C.rule } } },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    series: [
      {
        type: 'bar',
        barWidth: 9,
        data: dims
          .map(([, v]) => ({ value: v, itemStyle: { color: v === null ? C.ink3 : v >= 0.8 ? C.down : v >= 0.6 ? C.sym : C.fn } }))
          .reverse(),
        markLine: { silent: true, symbol: 'none', lineStyle: { color: C.ink3, type: 'dashed' }, data: [{ xAxis: 0.5 }], label: { show: false } },
      },
    ],
  }
  return (
    <Frame
      title='Risk by dimension'
      size={size}
      src={src(sym)}
      meta={q.meta}
      head={
        <span className='text-[11px] text-ink-2'>
          {d.sector} · score <b className='text-ink'>{num(d.score)}</b>
        </span>
      }
    >
      <div className='flex h-full min-h-[220px] flex-col'>
        <div className='min-h-0 flex-1'>
          <EChart option={option} />
        </div>
        <div className='px-3 pb-1 text-[10.5px] text-ink-3'>Each dimension's worst-side percentile (100% = the riskiest side among peers and its own history).</div>
      </div>
    </Frame>
  )
}

export function RiskMeasures({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useCard(sym)
  const [dim, setDim] = useState('all')
  const d = q.data
  const g = gate(q, src(sym))
  if (g || !d) return <Frame title='Measures' size={size} src={src(sym)} meta={q.meta}>{g ?? <NA why={`no risk card for ${sym}`} />}</Frame>
  const dims = ['all', ...Array.from(new Set(d.metrics.map((m) => m.dim)))]
  const rows = d.metrics.filter((m) => dim === 'all' || m.dim === dim)
  return (
    <Frame
      title='Measures'
      size={size}
      src={src(sym)}
      meta={q.meta}
      head={
        <select value={dim} onChange={(e) => setDim(e.target.value)} className='rounded bg-desk-chip px-1 text-[11px] text-ink'>
          {dims.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      }
    >
      <table className='w-full text-[11.5px]'>
        <thead className='sticky top-0 bg-desk-panel'>
          <tr className='border-b border-desk-rule'>
            <th className={th}>{t('dimension')}</th>
            <th className={cn(th, 'text-left')}>{t('measure')}</th>
            <th className={th}>{t('value')}</th>
            <th className={th}>{t('vs peers')}</th>
            <th className={th}>{t('vs own')}</th>
            <th className={th}>{t('3m ago')}</th>
            <th className={th}>{t('flag')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.metric} className='border-b border-desk-rule/50'>
              <td className={cn(td, 'text-ink-2')}>{m.dim}</td>
              <td className={cn(td, 'text-left')}>{m.label}</td>
              <td className={cn(td, 'font-mono')}>{num(m.value)}</td>
              <td className={td}>{pct0(m.xs_pct)}</td>
              <td className={td}>{pct0(m.own_pct)}</td>
              <td className={cn(td, 'text-ink-3')}>{pct0(m.own_pct_3m_ago)}</td>
              <td className={cn(td, m.flag === 'RED' ? 'text-down' : m.flag === 'AMBER' ? 'text-sym' : 'text-ink-3')}>
                {m.flag || '–'}
                {m.moving ? ' · moving' : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

export function RiskFlags({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useCard(sym)
  const d = q.data
  const g = gate(q, src(sym))
  if (g || !d) return <Frame title='Flags' size={size} src={src(sym)} meta={q.meta}>{g ?? <NA why={`no risk card for ${sym}`} />}</Frame>
  const label = (k: string) => d.metrics.find((m) => m.metric === k)?.label ?? k
  const group = (title: string, ks: string[], tone: string) => (
    <div className='py-1'>
      <div className='text-[11px] text-ink-2'>{title}</div>
      {ks.length ? (
        ks.map((k) => (
          <div key={k} className={cn('text-[12px]', tone)}>
            {label(k)}
          </div>
        ))
      ) : (
        <div className='text-[12px] text-ink-3'>none</div>
      )}
    </div>
  )
  return (
    <Frame title='Flags' size={size} src={src(sym)} meta={q.meta}>
      <div className='px-3 py-1'>
        {group('RED (worse than peers and its own history)', d.red, 'text-down')}
        {group('AMBER', d.amber, 'text-sym')}
        {group('Moving (worsening)', d.moving, 'text-ink')}
        {group('Emerging-risk radar', d.radar, 'text-ink')}
        {d.notes.length > 0 && group('Notes', d.notes, 'text-ink-2')}
        <div className='pt-1 text-[10.5px] text-ink-3'>Context for research and ops; no limits are set from these.</div>
      </div>
    </Frame>
  )
}

export function RiskReading({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useNote(sym, 'Risks')
  const g = gate(q, `${sym} Risks`)
  return (
    <Frame title='Reading' size={size} src={`vault: ${sym} Risks`}>
      {q.error ? <NA why={`no Risks page in the ${sym} dossier`} /> : g ?? <Md text={q.data ?? ''} fn='RISK' />}
    </Frame>
  )
}
