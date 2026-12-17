// EQ GP: Price (candles, volume) · Desk levels (zone, targets, review line) · Performance · Trading.
import { useMemo } from 'react'
import { useBars } from '@/data/api'
import { C, PriceChart, type Level, type Marker } from '@/widgets/charts'
import { Frame, Kv, Loading, td, th } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { bn, isNews, NotAvailable, num, pc, sc, symOf, useOr, useThesis, vnd, type Company, type Filing, type P, type ThesisEval } from './lib'
import { t as tr } from '@/lib/i18n'

/** The thesis's own levels, as written in it and as `invest thesis eval` prices its scenarios. */
function levelsOf(t?: ThesisEval): Level[] {
  if (!t) return []
  const th = t.thesis
  const L: Level[] = []
  const [lo, hi] = th.entry?.zone ?? []
  if (lo) L.push({ price: lo, label: 'zone low', color: C.up })
  if (hi) L.push({ price: hi, label: 'zone high', color: C.up })
  if (th.review_line) L.push({ price: th.review_line, label: 'review line', color: C.down, dashed: false })
  if (th.exit?.trim_at) L.push({ price: th.exit.trim_at, label: 'trim', color: C.sym })
  if (th.exit?.fair_value) L.push({ price: th.exit.fair_value, label: 'fair value', color: C.fn })
  for (const r of t.now.ev.rows) L.push({ price: r.target, label: `${r.name} ${pc(r.p, 0, false)}`, color: C.ink3 })
  return L
}

export function GpChart({ size, params }: P) {
  const sym = symOf(params)
  const b = useBars(sym, 520)
  const t = useThesis(sym)
  const fl = useOr<Filing[]>('eq.fil.list', 'invest disclosures list', { symbol: sym })
  const levels = useMemo(() => levelsOf(t.d), [t.d])
  const markers = useMemo<Marker[]>(() => {
    const days = new Set((b.data ?? []).map((x) => x.time))
    return (fl.d ?? [])
      .filter((f) => !isNews(f) && f.status !== 'dropped' && f.status !== 'baseline' && days.has(f.date))
      .map((f) => ({ time: f.date, label: f.type, color: C.fn, position: 'below', shape: 'arrowUp' }))
  }, [b.data, fl.d])
  const bars = useMemo(() => (b.data ?? []).map((x) => ({ ...x, volume: x.volume ?? undefined })), [b.data])
  const src = `/api/bars/${sym}` + (t.id ? `, invest thesis eval ${t.id}` : '')
  return (
    <Frame
      title={`Price · ${sym}`}
      size={size}
      src={src}
      meta={b.meta}
      asOf={b.data?.at(-1)?.time}
      head={<span className='text-[11px] text-ink-3'>{t.id ? `levels from ${t.id}` : t.listLoading ? '' : 'no active thesis: no desk levels'} · ▲ filings</span>}
    >
      {b.isLoading ? (
        <Loading what='bars' />
      ) : !bars.length ? (
        <NotAvailable why={`no cached bars for ${sym}`} />
      ) : (
        <div className={size === 'L' ? 'h-full min-h-[240px] p-1' : 'h-[220px]'}>
          <PriceChart bars={bars} levels={levels} markers={markers} />
        </div>
      )}
    </Frame>
  )
}

export function GpLevels({ size, params }: P) {
  const sym = symOf(params)
  const t = useThesis(sym)
  const src = t.id ? `invest thesis eval ${t.id}` : 'invest thesis list'
  if (t.listLoading || t.isLoading) return <Frame title='Desk levels' size={size} src={src}><Loading what={src} /></Frame>
  if (!t.id) return <Frame title='Desk levels' size={size} src={src}><NotAvailable why={`no active thesis on ${sym}: no thesis, no buy, so no zone or review line`} /></Frame>
  if (!t.d) return <Frame title='Desk levels' size={size} src={src}><div className='p-3 text-down'>{String(t.error ?? 'no data')}</div></Frame>
  const tt = t.d.thesis
  const px = t.d.now.price
  return (
    <Frame title='Desk levels' size={size} src={src} meta={t.meta} asOf={`last ${vnd(px)}`}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        <Kv k='Entry zone' v={`${vnd(tt.entry.zone[0])} – ${vnd(tt.entry.zone[1])}`} className='text-up' />
        <Kv k='Review line' v={vnd(tt.review_line)} className='text-down' />
        <Kv k='Trim at' v={vnd(tt.exit?.trim_at)} />
        <Kv k='Fair value' v={vnd(tt.exit?.fair_value)} />
        <Kv k='Review by' v={tt.review_by ?? '–'} />
        <table className='mt-1 w-full text-[11.5px]'>
          <thead>
            <tr>
              <th className={th}>{tr('Scenario')}</th>
              <th className={th}>{tr('p')}</th>
              <th className={th}>{tr('Target')}</th>
              <th className={th}>{tr('Return')}</th>
            </tr>
          </thead>
          <tbody>
            {t.d.now.ev.rows.map((r) => (
              <tr key={r.name} className='border-t border-desk-rule/60' title={r.note}>
                <td className={td}>{r.name}</td>
                <td className={td}>{pc(r.p, 0, false)}</td>
                <td className={td}>{vnd(r.target)}</td>
                <td className={cn(td, sc(r.return))}>{pc(r.return)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

export function GpPerf({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  if (!d) return <Frame title='Performance' size={size} src={src}>{gate}</Frame>
  const f = d.price_features
  const br = d.base_rate_6m
  const r: [string, number, boolean?][] = [
    ['1 month', f.ret_1m],
    ['3 months', f.ret_3m],
    ['6 months', f.ret_6m],
    ['12 months less the last', f.ret_12_1],
    ['Off the 52-week high', f.off_high],
    ['Max drawdown, 1y', f.max_dd_1y],
    ['vs 50-day average', f.dist_ma50],
    ['vs 200-day average', f.dist_ma200],
  ]
  return (
    <Frame title='Performance' size={size} src={src} meta={meta}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        {r.map(([k, v]) => (
          <Kv key={k} k={k} v={pc(v)} className={sc(v)} />
        ))}
        <Kv k='52-week range' v={`${vnd(f.low_52w)} – ${vnd(f.high_52w)}`} />
        <Kv k='Volatility 1y / beta' v={`${pc(f.vol_1y, 0, false)} / ${num(f.beta, 2)}`} />
        {br && (
          <div className='mt-1 border-t border-desk-rule pt-1 text-[11.5px] text-ink-2'>
            Own history, {br.horizon_days} sessions ahead: all days mean {pc(br.unconditional.mean)}, up {pc(br.unconditional.hit, 0, false)}, p10 {pc(br.unconditional.p10)} / p90{' '}
            {pc(br.unconditional.p90)} (n_eff {br.unconditional.n_eff}); similar state n {br.similar_state.n}
            {br.similar_state.n ? `, mean ${pc(br.similar_state.mean)}` : ': out of sample'}.
          </div>
        )}
      </div>
    </Frame>
  )
}

export function GpTrading({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  if (!d) return <Frame title='Trading' size={size} src={src}>{gate}</Frame>
  const s = d.supply_demand
  const se = d.seasonality
  const spikes = (s.volume_spikes ?? []) as { date: string; ret: number; x_avg?: number }[]
  return (
    <Frame title='Trading' size={size} src={src} meta={meta}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        <Kv k='Traded / day (20d)' v={bn(d.price_features.adv20_value)} />
        <Kv k={`Up / down volume (${s.window_days}d)`} v={num(s.up_down_volume, 2)} />
        <Kv k='Accumulation' v={num(s.accumulation, 2)} className={sc(s.accumulation)} />
        <Kv k='OBV slope' v={num(s.obv_slope, 2)} className={sc(s.obv_slope)} />
        <Kv k='Volume 20d / 60d' v={num(s.vol_trend_20_60, 2)} />
        <Kv k='vs 1y VWAP' v={pc(s.vs_vwap_1y)} className={sc(s.vs_vwap_1y)} />
        {spikes.length > 0 && (
          <div className='text-[11.5px] text-ink-2'>
            spikes: {spikes.map((x) => `${x.date} ${pc(x.ret)}${x.x_avg ? ` ×${num(x.x_avg, 1)}` : ''}`).join(' · ')}
          </div>
        )}
        <div className='mt-1 text-[11px] text-ink-3'>{s.read_hint}</div>
        <div className='mt-1 border-t border-desk-rule pt-1 text-[11.5px] text-ink-2'>
          Month {se.next_month}: mean {pc(se.next_month_stats?.mean)}, up {pc(se.next_month_stats?.hit, 0, false)} (n {se.next_month_stats?.n}). After reports, 20d: mean{' '}
          {pc(se.post_report_20d?.mean)}, up {pc(se.post_report_20d?.hit, 0, false)} (n {se.post_report_20d?.n}). <span className='text-ink-3'>{se.note}</span>
        </div>
      </div>
    </Frame>
  )
}
