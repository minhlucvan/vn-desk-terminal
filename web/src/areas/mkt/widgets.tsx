// Market area widgets (DESIGN_DASHBOARD_UI.md §4.3). Every number comes from an `invest` source as given;
// the web only formats, sorts and colours. PAPER ONLY: no order control anywhere.
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useBars, useMarketBoard, useSource, type BoardRow } from '@/data/api'
import { pct, price, signClass } from '@/lib/format'
import { cn } from '@/lib/utils'
import { C, EChart, PriceChart, ShareBar, axis } from '@/widgets/charts'
import { Failed, Frame, Kv, Loading, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import {
  MIN_ADV,
  SECTORS,
  SUBSECTORS,
  TOPS,
  screenRows,
  type Flows,
  type GaugeFull,
  type Market,
  type Monthly,
  type Playbook,
  type ScreenOut,
  type ScreenRow,
  type SectorRow,
} from './data'
import { t } from '@/lib/i18n'
import { BreadthHistory } from './breadth'

type P = WidgetProps

// ---------- helpers (formatting only)
const fp = (x: number | null | undefined, d = 1) => (x == null || Number.isNaN(x) ? '—' : pct(x, d))
const sc = (x: number | null | undefined) => (x == null ? 'text-ink-3' : signClass(x))
const bnVnd = (vnd: number | null | undefined) => (vnd == null ? '—' : `${(vnd / 1e9).toLocaleString('en-US', { maximumFractionDigits: vnd >= 1e11 ? 0 : 1 })}bn`)
const bn = (x: number | null | undefined) => (x == null ? '—' : `${x > 0 ? '+' : ''}${x.toLocaleString('en-US', { maximumFractionDigits: 1 })}bn`)
const num = (x: number | null | undefined, d = 1) => (x == null || Number.isNaN(x) ? '—' : x.toFixed(d))
const px = (x: number | null | undefined) => (x == null ? '—' : price(x))

function useOr<T>(name: string, cmd: string, params?: Record<string, string | undefined>) {
  const q = useSource<T>(name, params)
  const gate = q.isLoading ? <Loading what={cmd} /> : q.error ? <Failed what={cmd} error={q.error} /> : null
  return { d: q.data, gate, src: cmd, meta: q.meta }
}

export function NotAvail({ why }: { why: ReactNode }) {
  return <div className='p-3 text-[11.5px] leading-relaxed text-ink-3'>not available yet: {why}</div>
}

const Sym = ({ s }: { s: string }) => (
  <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: s }} className='font-semibold text-sym'>
    {s}
  </Link>
)

/** Change colour for the heatmap: a fixed ramp, ±`full` at full colour. */
function heat(r: number | null | undefined, full = 0.3) {
  if (r == null || Number.isNaN(r)) return '#2a3140'
  const t = Math.max(-1, Math.min(1, r / full))
  const base = [0x2a, 0x31, 0x40]
  const to = t >= 0 ? [0x26, 0xa6, 0x9a] : [0xef, 0x53, 0x50]
  const a = Math.abs(t)
  const c = base.map((b, i) => Math.round(b + (to[i] - b) * a))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

// ---------- mkt.strip: VNINDEX and the world tape
const TAPE = ['SPX', 'VIX', 'US10Y', 'DXY', 'USDVND', 'OIL', 'GOLD', 'HSI', 'NIKKEI', 'EEM', 'VNM_ETF']
export function MktStrip({ size }: P) {
  const { d, gate, src, meta } = useOr<Market>('mkt.market', 'invest market')
  const b = useMarketBoard()
  if (!d) return <Frame title='Indices' size={size} src={src}>{gate}</Frame>
  const v = d.vn
  const vni = b.data?.find((r) => r.symbol === 'VNINDEX')
  const vn30 = b.data?.find((r) => r.symbol === 'VN30')
  return (
    <Frame title='Indices' size={size} src={src} meta={meta} asOf={v.date}>
      <div className='flex h-full items-center gap-5 overflow-x-auto px-3 text-[11.5px] whitespace-nowrap'>
        <span>
          <b className='text-[13px]'>VNINDEX {v.vnindex.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b>{' '}
          <span className='text-ink-3'>1d</span> <b className={sc(vni?.chg_1d)}>{fp(vni?.chg_1d, 2)}</b>{' '}
          <span className='text-ink-3'>1w</span> <span className={sc(v.chg_1w)}>{fp(v.chg_1w)}</span>{' '}
          <span className='text-ink-3'>1m</span> <span className={sc(v.chg_1m)}>{fp(v.chg_1m)}</span>{' '}
          <span className='text-ink-3'>3m</span> <span className={sc(v.chg_3m)}>{fp(v.chg_3m)}</span>{' '}
          <span className='text-ink-3'>1y</span> <span className={sc(v.chg_1y)}>{fp(v.chg_1y)}</span>{' '}
          <span className='text-ink-3'>DD</span> <span className='text-down'>{fp(v.drawdown)}</span>
        </span>
        {vn30 && (
          <span title={`market board, ${vn30.date}`}>
            <b>VN30 {vn30.close.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b> <span className={sc(vn30.chg_1d)}>{fp(vn30.chg_1d, 2)}</span>{' '}
            <span className='text-ink-3'>1d</span>
          </span>
        )}
        {TAPE.filter((k) => d.global[k]).map((k) => {
          const g = d.global[k]
          return (
            <span key={k} title={`as of ${g.date}`}>
              <span className='text-ink-2'>{k}</span> <b>{g.last.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b>{' '}
              <span className={sc(g.chg_1w)}>{fp(g.chg_1w)}</span> <span className='text-ink-3'>1w</span>
            </span>
          )
        })}
      </div>
    </Frame>
  )
}

// ---------- mkt.chart: index chart from the price cache
export function MktChart({ size, params }: P) {
  const sym = params?.symbol ?? 'VNINDEX'
  const days = Number(params?.days ?? 260)
  const q = useBars(sym, days)
  const title = `${sym} daily`
  if (!q.data) return <Frame title={title} size={size} src={`price cache ${sym}`}>{q.isLoading ? <Loading what={sym} /> : <Failed what={sym} error={q.error} />}</Frame>
  return (
    <Frame title={title} size={size} src={`price cache ${sym}`} meta={q.meta} asOf={q.data.at(-1)?.time}>
      <div className={size === 'L' ? 'h-full p-1' : 'h-56'}>
        <PriceChart bars={q.data.map((b) => ({ ...b, volume: b.volume ?? undefined }))} />
      </div>
    </Frame>
  )
}

// ---------- mkt.breadth: core-universe breadth, trend, turnover, regime
export function MktBreadth({ size }: P) {
  const { d, gate, src, meta } = useOr<Market>('mkt.market', 'invest market')
  if (!d) return <Frame title='Breadth' size={size} src={src}>{gate}</Frame>
  const v = d.vn
  const br = d.vnindex_base_rate_63d
  return (
    <Frame title='Breadth' size={size} src={src} meta={meta} asOf={v.date}>
      <div className={cn('text-[11.5px]', size === 'L' && 'px-3 py-2')}>
        {v.breadth_n == null ? (
          <NotAvail why='breadth needs the core universe price cache' />
        ) : (
          <>
            <div className='mb-1 text-ink-3'>core universe, {v.breadth_n} names</div>
            <div className='flex items-center gap-2 py-[3px]'>
              <span className='w-24 text-ink-2'>above MA50</span>
              <ShareBar value={v.pct_above_ma50 ?? 0} color={(v.pct_above_ma50 ?? 0) >= 0.5 ? C.up : C.down} />
              <b className='w-12 text-right'>{fp(v.pct_above_ma50, 0).replace('+', '')}</b>
            </div>
            <div className='flex items-center gap-2 py-[3px]'>
              <span className='w-24 text-ink-2'>above MA200</span>
              <ShareBar value={v.pct_above_ma200 ?? 0} color={(v.pct_above_ma200 ?? 0) >= 0.5 ? C.up : C.down} />
              <b className='w-12 text-right'>{fp(v.pct_above_ma200, 0).replace('+', '')}</b>
            </div>
            <Kv k='near 52w high / low' v={<><span className='text-up'>{v.near_52w_high}</span> / <span className='text-down'>{v.near_52w_low}</span></>} />
            <Kv k='turnover, 20-day avg' v={`${num(v.turnover_20d_bn, 0)}bn/day`} />
            <Kv k='turnover 20d / 120d' v={num(v.turnover_ratio_20_120, 2)} />
          </>
        )}
        <Kv k='VNINDEX > MA50 / MA200' v={`${v.above_ma50 ? 'yes' : 'no'} / ${v.above_ma200 ? 'yes' : 'no'}`} className={v.above_ma200 ? 'text-up' : 'text-down'} />
        <Kv k='vol 20d / 1y' v={`${fp(v.vol_20d, 0).replace('+', '')} / ${fp(v.vol_1y, 0).replace('+', '')}`} />
        <Kv
          k='regime score'
          v={`${d.regime.score > 0 ? '+' : ''}${d.regime.score} (${Object.entries(d.regime.parts).map(([k, x]) => `${k} ${x > 0 ? '+' : ''}${x}`).join(', ')})`}
          className={signClass(d.regime.score)}
        />
        {size === 'L' && br && (
          <div className='mt-1 text-ink-2'>
            Next 3 months from a state like today ({br.now.bucket}, {br.now.above_ma200 ? 'above' : 'below'} MA200): mean {fp(br.similar_state.mean)}, hit{' '}
            {fp(br.similar_state.hit, 0).replace('+', '')}, n_eff {br.similar_state.n_eff ?? '—'}; all days mean {fp(br.unconditional.mean)}.
          </div>
        )}
      </div>
    </Frame>
  )
}

// ---------- mkt.flow: foreign net flow, 20 sessions
export function MktFlow({ size, params }: P) {
  const days = params?.days ?? '20'
  const { d, gate, src, meta } = useOr<Flows>('mkt.flows', `invest data flows --days ${days}`, { days })
  const option = useMemo(
    () =>
      d && {
        grid: { left: 48, right: 8, top: 8, bottom: 20 },
        xAxis: axis.x(d.days.map((x) => x.date.slice(5))),
        yAxis: axis.y((v: number) => `${v}`),
        tooltip: { trigger: 'axis', valueFormatter: (v: number) => `${v}bn` },
        series: [
          {
            type: 'bar',
            name: 'foreign net',
            data: d.days.map((x) => ({ value: x.f_net_bn, itemStyle: { color: (x.f_net_bn ?? 0) >= 0 ? C.up : C.down } })),
          },
        ],
      },
    [d]
  )
  if (!d || !option) return <Frame title='Foreign net flow' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Foreign net flow' size={size} src={src} meta={meta} asOf={d.as_of} head={<span className='whitespace-nowrap text-[11px] text-ink-3'>bn VND</span>}>
      <div className={cn('flex flex-col text-[11.5px]', size === 'L' ? 'h-full' : '')}>
        <div className='flex gap-4 px-3 pt-1.5'>
          <span>
            5d <b className={sc(d.f_net_5d_bn)}>{bn(d.f_net_5d_bn)}</b>
          </span>
          <span>
            20d <b className={sc(d.f_net_20d_bn)}>{bn(d.f_net_20d_bn)}</b>
          </span>
        </div>
        <div className={size === 'L' ? 'min-h-0 flex-1' : 'h-40'}>
          <EChart option={option} />
        </div>
        {size === 'L' && params?.tops !== 'no' && (
          <div className='grid grid-cols-2 gap-3 border-t border-desk-rule px-3 py-1.5'>
            <TopList title={`foreign buy ${d.as_of}`} rows={d.top_foreign_buy} />
            <TopList title={`foreign sell ${d.as_of}`} rows={d.top_foreign_sell} />
          </div>
        )}
      </div>
    </Frame>
  )
}

function TopList({ title, rows, plain }: { title: string; rows?: { symbol: string; bn: number }[]; plain?: boolean }) {
  return (
    <div>
      <div className='mb-0.5 text-ink-3'>{title}</div>
      {(rows ?? []).map((r) => (
        <div key={r.symbol} className='flex justify-between py-[1px]'>
          <Sym s={r.symbol} />
          <span className={plain ? '' : sc(r.bn)}>{plain ? `${r.bn.toLocaleString('en-US', { maximumFractionDigits: 1 })}bn` : bn(r.bn)}</span>
        </div>
      ))}
      {!rows?.length && <div className='text-ink-3'>none</div>}
    </div>
  )
}

// ---------- mkt.putthrough: negotiated (put-through) value
export function MktPutThrough({ size }: P) {
  const { d, gate, src, meta } = useOr<Flows>('mkt.flows', 'invest data flows --days 20', { days: '20' })
  const option = useMemo(
    () =>
      d && {
        grid: { left: 48, right: 8, top: 8, bottom: 20 },
        xAxis: axis.x(d.days.map((x) => x.date.slice(5))),
        yAxis: axis.y(),
        tooltip: { trigger: 'axis', valueFormatter: (v: number) => `${v}bn` },
        series: [
          { type: 'bar', name: 'put-through value', data: d.days.map((x) => x.deal_value_bn), itemStyle: { color: C.fn } },
          { type: 'line', name: 'foreign net in put-through', data: d.days.map((x) => x.f_net_deal_bn), itemStyle: { color: C.sym }, symbol: 'none' },
        ],
      },
    [d]
  )
  if (!d || !option) return <Frame title='Put-through' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Put-through' size={size} src={src} meta={meta} asOf={d.as_of} head={<span className='text-[11px] text-ink-3'>bn VND</span>}>
      <div className={cn('grid text-[11.5px]', size === 'L' ? 'h-full grid-cols-[1fr_130px]' : '')}>
        <div className={size === 'L' ? 'min-h-0' : 'h-40'}>
          <EChart option={option} />
        </div>
        {size === 'L' && (
          <div className='overflow-auto border-l border-desk-rule px-2 py-1.5'>
            <TopList title={`largest ${d.as_of}`} rows={d.top_put_through} plain />
          </div>
        )}
      </div>
    </Frame>
  )
}

// ---------- board join: the price-cache board (1d/1w/1m changes) for the screen universe, on the index's last date
type Span = '1d' | '1w' | '1m' | '3m'
const SPANS: Span[] = ['1d', '1w', '1m', '3m']
function useUniverseBoard() {
  const u = useSource<ScreenOut>('mkt.universe')
  const b = useMarketBoard()
  const out = useMemo(() => {
    const rows = screenRows(u.data)
    if (!b.data) return { rows, asOf: undefined as string | undefined, board: new Map<string, BoardRow>() }
    const asOf = b.data.find((r) => r.symbol === 'VNINDEX')?.date
    // only names whose last bar is the index's last session (a stale bar has no "today")
    const board = new Map(b.data.filter((r) => !asOf || r.date === asOf).map((r) => [r.symbol, r]))
    return { rows, asOf, board }
  }, [u.data, b.data])
  const loading = u.isLoading || b.isLoading
  const error = u.error ?? b.error
  return { ...out, loading, error, meta: b.meta, uMeta: u.meta }
}
const chgOf = (span: Span, r: ScreenRow, br?: BoardRow) =>
  span === '3m' ? r.ret_3m : span === '1d' ? (br?.chg_1d ?? null) : span === '1w' ? (br?.chg_1w ?? null) : (br?.chg_1m ?? null)
// full colour at: 1d ±5%, 1w ±10%, 1m ±20%, 3m ±30%
const FULL: Record<Span, number> = { '1d': 0.05, '1w': 0.1, '1m': 0.2, '3m': 0.3 }

function SpanToggle({ span, set, spans = SPANS }: { span: Span; set: (s: Span) => void; spans?: Span[] }) {
  return (
    <span className='flex gap-0.5'>
      {spans.map((s) => (
        <button
          key={s}
          onClick={() => set(s)}
          className={cn('rounded px-1.5 text-[11px]', s === span ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink-2')}
          title={s === '3m' ? '3-month return from invest screen' : `${s} change from the price-cache board`}
        >
          {s}
        </button>
      ))}
    </span>
  )
}

// ---------- mkt.heatmap: sector → stock, size = 20-day traded value, colour = change over the chosen span
type HMode = 'today' | 'history'
function ModeToggle({ mode, set }: { mode: HMode; set: (m: HMode) => void }) {
  return (
    <span className='flex gap-0.5 rounded border border-desk-rule p-px'>
      {(['today', 'history'] as HMode[]).map((m) => (
        <button key={m} onClick={() => set(m)} title={m === 'history' ? t('breadth by sector since 2013, and the heatmap on any past week next to today') : undefined}
          className={cn('rounded px-1.5 text-[11px]', m === mode ? 'bg-[#e8a33d]/20 text-[#e8a33d]' : 'text-ink-3 hover:text-ink-2')}>{t(m === 'today' ? 'Today' : 'History')}</button>
      ))}
    </span>
  )
}

export function MktHeatmap({ size, params }: P) {
  const [mode, setMode] = useState<HMode>(params?.mode === 'history' ? 'history' : 'today')
  if (mode === 'history') return <BreadthHistory size={size} modeToggle={<ModeToggle mode={mode} set={setMode} />} />
  return <HeatmapToday size={size} params={params} modeToggle={<ModeToggle mode={mode} set={setMode} />} />
}

function HeatmapToday({ size, params, modeToggle }: P & { modeToggle: ReactNode }) {
  const [span, setSpan] = useState<Span>((params?.span as Span) ?? '1d')
  const { rows, board, asOf, loading, error, meta, uMeta } = useUniverseBoard()
  const nav = useNavigate()
  const option = useMemo(() => {
    if (!rows.length) return null
    const by = new Map<string, { name: string; value: number; sym: string; ret: number | null; itemStyle: { color: string } }[]>()
    for (const r of rows) {
      if (!r.adv20_value || r.adv20_value <= 0) continue
      const ret = chgOf(span, r, board.get(r.sym))
      const k = r.sector ?? '?'
      if (!by.has(k)) by.set(k, [])
      by.get(k)!.push({ name: r.sym, sym: r.sym, value: r.adv20_value, ret, itemStyle: { color: heat(ret, FULL[span]) } })
    }
    const data = [...by.entries()].map(([name, children]) => ({ name, children }))
    return {
      tooltip: {
        formatter: (p: { name: string; data: { sym?: string; ret?: number | null; value: number } }) =>
          p.data.sym ? `${p.name}: ${span} ${fp(p.data.ret)} · ${bnVnd(p.data.value)}/day (20-day avg)` : `${p.name} · ${bnVnd(p.data.value)}/day`,
      },
      series: [
        {
          type: 'treemap',
          data,
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          label: {
            show: true,
            fontSize: 10.5,
            color: C.ink,
            formatter: (p: { name: string; data: { ret?: number | null } }) => `${p.name}\n${fp(p.data.ret, span === '1d' ? 1 : 0)}`,
          },
          upperLabel: { show: true, height: 15, color: C.ink2, fontSize: 10 },
          levels: [
            { itemStyle: { borderColor: C.bg, borderWidth: 0, gapWidth: 2 } },
            { itemStyle: { borderColor: C.bg, borderWidth: 2, gapWidth: 1 } },
          ],
        },
      ],
    }
  }, [rows, board, span])
  const src = span === '3m' ? 'invest screen --top 400' : 'invest screen --top 400 + market board'
  const head = (
    <>
      {modeToggle}
      <SpanToggle span={span} set={setSpan} />
      <span className='whitespace-nowrap text-[11px] text-ink-3'>size: value/day</span>
    </>
  )
  if (!rows.length && (loading || error))
    return <Frame title='Heatmap' size={size} src={src}>{loading ? <Loading what='heatmap' /> : <Failed what='heatmap' error={error} />}</Frame>
  return (
    <Frame title='Heatmap' size={size} src={src} meta={span === '3m' ? uMeta : meta} asOf={span === '3m' ? undefined : asOf} head={head}>
      {option ? (
        <div className={size === 'L' ? 'h-full' : 'h-72'}>
          <EChart
            option={option}
            onClick={(p) => {
              const s = (p as { data?: { sym?: string } }).data?.sym
              if (s) nav({ to: '/EQ/$fn/$sym', params: { fn: 'DES', sym: s } })
            }}
          />
        </div>
      ) : (
        <NotAvail why='the screen returned no names' />
      )}
    </Frame>
  )
}

// ---------- mkt.updown: up / down today or this week (price-cache board, screen universe)
export function MktUpDown({ size, params }: P) {
  const span = (params?.span === '1w' ? '1w' : '1d') as Span
  const n = Number(params?.n ?? (size === 'L' ? 12 : 5))
  const { rows, board, asOf, loading, error, meta } = useUniverseBoard()
  const title = span === '1d' ? 'Up / down today' : 'Up / down this week'
  const src = 'market board · invest screen universe'
  if (!rows.length || !board.size)
    return <Frame title={title} size={size} src={src}>{loading ? <Loading what='market board' /> : error ? <Failed what='market board' error={error} /> : <NotAvail why='no board rows' />}</Frame>
  const j = rows
    .map((r) => ({ r, b: board.get(r.sym) }))
    .filter((x) => x.b && chgOf(span, x.r, x.b) != null)
    .map((x) => ({ sym: x.r.sym, sector: x.r.sector, close: x.b!.close, chg: chgOf(span, x.r, x.b) as number, value: x.b!.value_1d }))
  const up = [...j].sort((a, b) => b.chg - a.chg).slice(0, n)
  const dn = [...j].sort((a, b) => a.chg - b.chg).slice(0, n)
  const col = (lab: string, rs: typeof j) => (
    <table className='w-full text-[11.5px]'>
      <thead>
        <tr className='border-b border-desk-rule'>
          <th className={th}>{t(lab)}</th>
          <th className={th}>{t('close')}</th>
          <th className={th}>{span}</th>
        </tr>
      </thead>
      <tbody>
        {rs.map((r) => (
          <tr key={r.sym} className='border-b border-desk-rule/50' title={`${r.sector ?? ''} · traded ${bnVnd(r.value)} on the day`}>
            <td className={td}>
              <Sym s={r.sym} />
            </td>
            <td className={td}>{px(r.close)}</td>
            <td className={cn(td, sc(r.chg))}>{fp(r.chg)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
  return (
    <Frame title={title} size={size} src={src} meta={meta} asOf={asOf} head={<span className='text-[11px] text-ink-3'>{j.length} names</span>}>
      <div className='grid grid-cols-2 gap-2'>
        {col('up', up)}
        {col('down', dn)}
      </div>
    </Frame>
  )
}

// ---------- mkt.movers: up / down over 3 months
export function MktMovers({ size, params }: P) {
  const n = Number(params?.n ?? (size === 'L' ? 12 : 5))
  const { d, gate, src, meta } = useOr<ScreenOut>('mkt.universe', 'invest screen --top 400')
  if (!d) return <Frame title='Movers, 3 months' size={size} src={src}>{gate}</Frame>
  const rows = screenRows(d).filter((r) => r.ret_3m != null)
  const up = [...rows].sort((a, b) => (b.ret_3m ?? 0) - (a.ret_3m ?? 0)).slice(0, n)
  const dn = [...rows].sort((a, b) => (a.ret_3m ?? 0) - (b.ret_3m ?? 0)).slice(0, n)
  const col = (title: string, rs: typeof rows) => (
    <table className='w-full text-[11.5px]'>
      <thead>
        <tr className='border-b border-desk-rule'>
          <th className={th}>{t(title)}</th>
          <th className={th}>{t('close')}</th>
          <th className={th}>{t('3m')}</th>
        </tr>
      </thead>
      <tbody>
        {rs.map((r) => (
          <tr key={r.sym} className='border-b border-desk-rule/50'>
            <td className={td} title={r.sector ?? ''}>
              <Sym s={r.sym} />
            </td>
            <td className={td}>{px(r.close)}</td>
            <td className={cn(td, sc(r.ret_3m))}>{fp(r.ret_3m)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
  return (
    <Frame title='Movers, 3 months' size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{rows.length} names</span>}>
      <div className='grid grid-cols-2 gap-2'>
        {col('up', up)}
        {col('down', dn)}
      </div>
    </Frame>
  )
}

// ---------- mkt.active: most traded (20-day average value)
export function MktActive({ size, params }: P) {
  const n = Number(params?.n ?? (size === 'L' ? 20 : 8))
  const { d, gate, src, meta } = useOr<ScreenOut>('mkt.universe', 'invest screen --top 400')
  if (!d) return <Frame title='Most traded' size={size} src={src}>{gate}</Frame>
  const rows = screenRows(d)
    .filter((r) => r.adv20_value != null)
    .sort((a, b) => (b.adv20_value ?? 0) - (a.adv20_value ?? 0))
    .slice(0, n)
  return (
    <Frame title='Most traded, 20-day average' size={size} src={src} meta={meta}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr className='border-b border-desk-rule'>
            <th className={th}>{t('sym')}</th>
            <th className={cn(th, 'text-left')}>{t('sector')}</th>
            <th className={th}>{t('close')}</th>
            <th className={th}>{t('value/day')}</th>
            <th className={th}>{t('3m')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.sym} className='border-b border-desk-rule/50'>
              <td className={td}>
                <Sym s={r.sym} />
              </td>
              <td className={cn(td, 'max-w-[140px] truncate text-left text-ink-2')}>{r.sector}</td>
              <td className={td}>{px(r.close)}</td>
              <td className={td}>{bnVnd(r.adv20_value)}</td>
              <td className={cn(td, sc(r.ret_3m))}>{fp(r.ret_3m)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- panes with no read-only source yet
const NA: Record<string, { title: string; why: string }> = {
  bysector: { title: 'Breadth by sector', why: 'no read-only invest command gives breadth per sector, and the web does not compute it.' },
  secperf: {
    title: 'Sector performance',
    why: 'no read-only command returns sector returns for every sector; `invest sector show` has basket returns per group but can fetch macro series when a cache is missing.',
  },
  f1m: { title: 'VN30F1M daily', why: 'the futures bars are not in the daily price cache (/api/bars/VN30F1M is 404), and futures.daily() fetches DNSE live.' },
  basis: { title: 'Basis', why: 'needs VN30F1M daily closes, which have no read-only source (see VN30F1M daily).' },
}
export function MktNA({ size, params }: P) {
  const k = params?.pane ?? 'secperf'
  const n = NA[k] ?? { title: k, why: 'no source' }
  return (
    <Frame title={n.title} size={size} src='—'>
      <NotAvail why={n.why} />
    </Frame>
  )
}

// ---------- mkt.watchlist
export function MktWatchlist({ size }: P) {
  const { d, gate, src, meta } = useOr<ScreenOut>('mkt.watchlist', 'invest screen --watchlist --top 60')
  if (!d) return <Frame title='Watchlist' size={size} src={src}>{gate}</Frame>
  const rows = screenRows(d)
  return (
    <Frame title='Watchlist' size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{rows.length} names, score order</span>}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr className='border-b border-desk-rule'>
            <th className={th}>{t('sym')}</th>
            <th className={th}>{t('close')}</th>
            <th className={th}>{t('3m')}</th>
            <th className={th}>PE</th>
            <th className={th}>{t('score')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, size === 'L' ? 60 : 10).map((r) => (
            <tr key={r.sym} className='border-b border-desk-rule/50'>
              <td className={td} title={r.sector ?? ''}>
                <Sym s={r.sym} />
              </td>
              <td className={td}>{px(r.close)}</td>
              <td className={cn(td, sc(r.ret_3m))}>{fp(r.ret_3m)}</td>
              <td className={td}>{num(r.pe)}</td>
              <td className={cn(td, sc(r.score))}>{num(r.score, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- mkt.tilts: the desk's sector view from the monthly plan
const tone = (s: string) => (s === 'overweight' ? 'text-up' : s === 'underweight' ? 'text-down' : 'text-ink-2')
export function MktTilts({ size }: P) {
  const { d, gate, src, meta } = useOr<Monthly>('mkt.monthly', 'invest monthly show')
  if (!d) return <Frame title='Desk sector view' size={size} src={src}>{gate}</Frame>
  const house = Object.entries(d.house?.sectors ?? {})
  const tilts = Object.entries(d.tilts ?? {})
  return (
    <Frame title='Desk sector view' size={size} src={src} meta={meta} asOf={d.as_of} head={<span className='text-[11px] text-ink-3'>plan {d.for_month}</span>}>
      <div className={cn('text-[11.5px]', size === 'L' && 'px-3 py-2')}>
        <div className='mb-1 text-ink-2'>
          posture <b className='text-ink'>{fp(d.posture.stocks, 0).replace('+', '')} stocks</b> · hedge {d.posture.hedge} · bias{' '}
          {Object.entries(d.house?.bias ?? {}).map(([k, v]) => (
            <span key={k} className='mr-1.5'>
              {k} <b className={v === 'positive' ? 'text-up' : v === 'negative' ? 'text-down' : 'text-ink-2'}>{v}</b>
            </span>
          ))}
        </div>
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <div className='mb-0.5 text-ink-3'>house-view groups</div>
            {house.map(([g, s]) => (
              <Kv key={g} k={g} v={s} className={tone(s)} />
            ))}
            {!house.length && <div className='text-ink-3'>none in this plan</div>}
          </div>
          <div>
            <div className='mb-0.5 text-ink-3'>ICB tilts (6-month momentum)</div>
            {tilts.map(([g, s]) => (
              <Kv key={g} k={g} v={s} className={tone(s)} />
            ))}
            {!tilts.length && <div className='text-ink-3'>none in this plan</div>}
          </div>
        </div>
      </div>
    </Frame>
  )
}

// ---------- mkt.secboard: sector dossiers (stance, basis, last review)
export function MktSecBoard({ size }: P) {
  const { d, gate, src, meta } = useOr<SectorRow[]>('mkt.sectors', 'invest sector board')
  if (!d) return <Frame title='Sector dossiers' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Sector dossiers' size={size} src={src} meta={meta}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr className='border-b border-desk-rule'>
            <th className={th}>{t('group')}</th>
            <th className={cn(th, 'text-left')}>{t('stance')}</th>
            <th className={th}>{t('basis')}</th>
            <th className={th}>{t('last review')}</th>
            {size === 'L' && <th className={cn(th, 'text-left')}>{t('members')}</th>}
          </tr>
        </thead>
        <tbody>
          {d.map((r) => (
            <tr key={r.group} className='border-b border-desk-rule/50' title={r.missing.length ? `missing: ${r.missing.join(', ')}` : ''}>
              <td className={td}>{r.group}</td>
              <td className={cn(td, 'text-left', tone(r.stance))}>{r.stance}</td>
              <td className={cn(td, r.basis < 0.7 && 'text-sym')}>{fp(r.basis, 0).replace('+', '')}</td>
              <td className={cn(td, !r.fresh && 'text-ink-3')}>{r.last_review ?? '—'}</td>
              {size === 'L' && (
                <td className={cn(td, 'text-left')}>
                  {r.members.slice(0, 8).map((s) => (
                    <span key={s} className='mr-1'>
                      <Sym s={s} />
                    </span>
                  ))}
                  {r.members.length > 8 && <span className='text-ink-3'>+{r.members.length - 8}</span>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- mkt.tails: risk mode and what followed (VNINDEX by mode since 2007)
export function MktTails({ size }: P) {
  const { d, gate, src, meta } = useOr<GaugeFull>('gauge', 'invest risk gauge')
  if (!d) return <Frame title='What followed each mode' size={size} src={src}>{gate}</Frame>
  const modes = ['normal', 'edge', 'emergency']
  return (
    <Frame title='What followed each mode' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={cn('text-[11.5px]', size === 'L' && 'py-1')}>
        <table className='w-full'>
          <thead>
            <tr className='border-b border-desk-rule'>
              <th className={th}>{t('mode · horizon')}</th>
              <th className={th}>{t('p10')}</th>
              <th className={th}>{t('median')}</th>
              <th className={th}>{t('p90')}</th>
              <th className={th}>{t('worst')}</th>
              <th className={th}>{t('share')}</th>
            </tr>
          </thead>
          <tbody>
            {modes.flatMap((m) =>
              ['20', '60'].map((h) => {
                const t = d.tails[m]?.[h]
                return (
                  <tr key={m + h} className={cn('border-b border-desk-rule/50', m === d.mode && 'bg-desk-chip')}>
                    <td className={td}>
                      {m} · {h}s
                    </td>
                    <td className={cn(td, sc(t?.p10))}>{fp(t?.p10)}</td>
                    <td className={cn(td, sc(t?.median))}>{fp(t?.median)}</td>
                    <td className={cn(td, sc(t?.p90))}>{fp(t?.p90)}</td>
                    <td className={cn(td, 'text-down')}>{fp(t?.worst)}</td>
                    <td className={cn(td, 'text-ink-2')}>{h === '20' ? fp(d.history_share[m], 0).replace('+', '') : ''}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
        <div className='px-3 pt-1.5 text-ink-3'>
          today: <b className='text-ink'>{d.mode}</b> (price-only mode {d.price_mode}); VNINDEX returns over the next 20 / 60 sessions in each mode since 2007.
        </div>
      </div>
    </Frame>
  )
}

// ---------- mkt.dist: 3-month returns across the universe, one bar per stock (sorted, not binned)
export function MktDist({ size }: P) {
  const { d, gate, src, meta } = useOr<ScreenOut>('mkt.universe', 'invest screen --top 400')
  const option = useMemo(() => {
    const rows = screenRows(d)
      .filter((r) => r.ret_3m != null)
      .sort((a, b) => (b.ret_3m ?? 0) - (a.ret_3m ?? 0))
    if (!rows.length) return null
    return {
      grid: { left: 44, right: 8, top: 8, bottom: 8 },
      xAxis: { ...axis.x(rows.map((r) => r.sym)), axisLabel: { show: false }, axisTick: { show: false } },
      yAxis: axis.y((v: number) => `${Math.round(v * 100)}%`),
      tooltip: { trigger: 'axis', valueFormatter: (v: number) => fp(v) },
      series: [{ type: 'bar', barCategoryGap: 0, data: rows.map((r) => ({ value: r.ret_3m, itemStyle: { color: (r.ret_3m ?? 0) >= 0 ? C.up : C.down } })) }],
    }
  }, [d])
  if (!d) return <Frame title='3-month returns across the universe' size={size} src={src}>{gate}</Frame>
  return (
    <Frame
      title='3-month returns across the universe'
      size={size}
      src={src}
      meta={meta}
      head={<span className='text-[11px] text-ink-3'>one bar per stock, best to worst</span>}
    >
      {option ? <div className={size === 'L' ? 'h-full' : 'h-48'}><EChart option={option} /></div> : <NotAvail why='the screen returned no names' />}
    </Frame>
  )
}

// ---------- mkt.futrules: what the futures rules are (text; the live plan is not available read-only)
export function MktFutRules({ size }: P) {
  const { d, gate, src, meta } = useOr<Record<string, Playbook>>('mkt.playbooks', 'invest playbook list')
  if (!d) return <Frame title='What the rules want' size={size} src={src}>{gate}</Frame>
  const rows = Object.values(d).filter((p) => p.family === 'futures' || p.id.startsWith('PB-fut-'))
  return (
    <Frame title='What the rules want' size={size} src={src} meta={meta}>
      <div className='border-b border-desk-rule px-3 py-1.5 text-[11.5px] text-ink-3'>
        not available yet: today's wants and holdings come from <span className='font-mono'>invest fut plan</span>, which marks the book with a live DNSE fetch.
        Below: each rule as written (read-only text, no order control).
      </div>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr className='border-b border-desk-rule'>
            <th className={th}>{t('book')}</th>
            <th className={cn(th, 'text-left')}>{t('status')}</th>
            <th className={cn(th, 'text-left')}>{t('trigger')}</th>
            <th className={cn(th, 'text-left')}>{t('entry → exit')}</th>
            {size === 'L' && <th className={cn(th, 'text-left')}>{t('kill')}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className='border-b border-desk-rule/50 align-top'>
              <td className={td} title={p.edge ?? ''}>
                <div className='font-semibold'>{p.rule ?? p.id}</div>
                <div className='text-[10.5px] text-ink-3'>{p.id}</div>
              </td>
              <td className={cn(td, 'text-left', p.status === 'shadow' || p.status === 'retired' ? 'text-ink-3' : 'text-ink')}>{p.status}</td>
              <td className={cn(td, 'max-w-[320px] text-left text-ink-2')}>{p.trigger ?? p.name}</td>
              <td className={cn(td, 'max-w-[320px] text-left text-ink-2')}>
                {p.entry ?? '—'} → {p.exit ?? '—'}
              </td>
              {size === 'L' && <td className={cn(td, 'max-w-[220px] text-left text-ink-3')}>{p.kill ?? '—'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- mkt.screen: criteria and results (invest screen)
const sel = 'rounded border border-desk-rule bg-desk-chip px-1.5 py-1 text-[11.5px] text-ink outline-none'
export function MktScreen({ size, params }: P) {
  const [sector, setSector] = useState(params?.sector ?? '')
  const [subsector, setSubsector] = useState(params?.subsector ?? '')
  const [minAdv, setMinAdv] = useState(params?.min_adv ?? '')
  const [top, setTop] = useState(params?.top ?? '50')
  const p = { top, sector: sector || undefined, subsector: subsector || undefined, min_adv: minAdv || undefined }
  const cmd = `invest screen --top ${top}${sector ? ` --sector "${sector}"` : ''}${subsector ? ` --subsector "${subsector}"` : ''}${minAdv ? ` --min-adv ${minAdv}` : ''}`
  const { d, gate, src, meta } = useOr<ScreenOut>('mkt.screen', cmd, p)
  const rows = screenRows(d)
  const criteria = (
    <div className='flex flex-wrap items-center gap-2 border-b border-desk-rule px-3 py-1.5 text-[11.5px] text-ink-2'>
      <label>
        sector{' '}
        <select className={sel} value={sector} onChange={(e) => setSector(e.target.value)}>
          <option value=''>all</option>
          {SECTORS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label>
        subsector{' '}
        <select className={sel} value={subsector} onChange={(e) => setSubsector(e.target.value)}>
          <option value=''>all</option>
          {SUBSECTORS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label>
        liquidity{' '}
        <select className={sel} value={minAdv} onChange={(e) => setMinAdv(e.target.value)}>
          {MIN_ADV.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label>
        top{' '}
        <select className={sel} value={top} onChange={(e) => setTop(e.target.value)}>
          {TOPS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <span className='ml-auto text-ink-3'>broad universe, ranked by the factor score (value, quality, growth, momentum)</span>
    </div>
  )
  return (
    <Frame title='Screener' size={size} src={src} meta={meta} head={d && <span className='text-[11px] text-ink-3'>{rows.length} names</span>}>
      {criteria}
      {!d ? (
        gate
      ) : !rows.length ? (
        <div className='p-3 text-ink-3'>{'note' in d ? (d as { note: string }).note : 'no names match'}</div>
      ) : (
        <table className='w-full text-[11.5px]'>
          <thead className='sticky top-0 bg-desk-panel'>
            <tr className='border-b border-desk-rule'>
              <th className={th}>{t('sym')}</th>
              <th className={cn(th, 'text-left')}>{t('subsector')}</th>
              <th className={th}>{t('exch')}</th>
              <th className={th}>{t('close')}</th>
              <th className={th}>PE</th>
              <th className={th} title='PE percentile vs its own 5 years'>{t('PE 5y pct')}</th>
              <th className={th}>ROE</th>
              <th className={th} title='net profit growth, trailing 12 months'>{t('NP g')}</th>
              <th className={th}>{t('3m')}</th>
              <th className={th}>{t('value/day')}</th>
              {size === 'L' && (
                <>
                  <th className={th}>{t('z val')}</th>
                  <th className={th}>{t('z qual')}</th>
                  <th className={th}>{t('z grow')}</th>
                  <th className={th}>{t('z mom')}</th>
                </>
              )}
              <th className={th}>{t('score')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.sym} className='border-b border-desk-rule/50'>
                <td className={td} title={r.sector ?? ''}>
                  <Sym s={r.sym} />
                </td>
                <td className={cn(td, 'max-w-[180px] truncate text-left text-ink-2')}>{r.subsector}</td>
                <td className={cn(td, 'text-ink-3')}>{r.exchange}</td>
                <td className={td}>{px(r.close)}</td>
                <td className={td}>{num(r.pe)}</td>
                <td className={td}>{r.pe_pctile_5y == null ? '—' : fp(r.pe_pctile_5y, 0).replace('+', '')}</td>
                <td className={td}>{fp(r.roe, 0).replace('+', '')}</td>
                <td className={cn(td, sc(r.np_growth_ttm))}>{fp(r.np_growth_ttm, 0)}</td>
                <td className={cn(td, sc(r.ret_3m))}>{fp(r.ret_3m)}</td>
                <td className={cn(td, 'text-ink-2')}>{bnVnd(r.adv20_value)}</td>
                {size === 'L' && (
                  <>
                    <td className={cn(td, sc(r.z_value))}>{num(r.z_value, 2)}</td>
                    <td className={cn(td, sc(r.z_quality))}>{num(r.z_quality, 2)}</td>
                    <td className={cn(td, sc(r.z_growth))}>{num(r.z_growth, 2)}</td>
                    <td className={cn(td, sc(r.z_momentum))}>{num(r.z_momentum, 2)}</td>
                  </>
                )}
                <td className={cn(td, 'font-semibold', sc(r.score))}>{num(r.score, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Frame>
  )
}
