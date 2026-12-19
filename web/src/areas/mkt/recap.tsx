// MKT RCP: the market recap (vn30f-desk docs/RECAP.md). Every number is `invest recap`'s; the web only lays it out.
// PAPER ONLY: no order control. Sources: mkt.recap.day | week | month | signals (server/sources/mkt.yml).
import { Link } from '@tanstack/react-router'
import { useSource } from '@/data/api'
import { pct, signClass } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Failed, Frame, Kv, Loading, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'

type Top = { score: number; kind: string; text: string; dig: string; date?: string }
type Group = { group: string; kind: string; ret_1d?: number | null; rs_20d?: number | null; share_5d?: number | null; share_60d?: number | null; share_z?: number | null; tilt?: string; ret?: number; xs?: number | null; share?: number | null; share_pre60?: number | null }
type Name = { sym: string; role: string; sector: string; ret: number; z: number | null; vol_x: number | null; value_bn: number; tags: string[] }
type Flag = { flag: string; scope: string; key: string; side: number; value: number | null; date?: string }
export type RecapDay = {
  date: string
  universe_traded: number
  tape: Record<string, { close?: number; ret_1d?: number | null; z_1d?: number | null; off_high_250?: number | null; missing?: string; today_bn?: number; vs_20?: number | null; z?: number | null }>
  breadth: { adv: number; dec: number; n: number; above_ma50: number | null; above_ma200: number | null; new_highs: number; new_lows: number; ceiling: number; floor: number; adv_value_share: number | null }
  groups: Group[]
  names: Name[]
  money: { as_of?: string; net_bn?: number; net_5d_bn?: number; z?: number | null; missing?: string }
  signals: Flag[]
  top: Top[]
}
type Day = { date: string; vnindex: number | null; value_bn: number | null; adv: number | null; dec: number | null; ceiling: number | null; floor: number | null; top: string }
export type RecapWindow = {
  zoom: string
  label: string
  from: string
  to: string
  sessions: number
  complete?: boolean
  missing?: string
  index: Record<string, { start: number; end: number; ret: number; z: number | null; max_dd: number }>
  days: Day[]
  groups: Group[]
  top_days: Top[]
  signals: Flag[]
  plan?: { stocks: number | null; call: string; p_up: number; p_flat: number; p_down: number; vnindex_ret: number | null; actual: string | null } | null
}
type Cell = { n: number; mean?: number; hit?: number; t?: number | null; h1?: number | null; h2?: number | null }
type SbRow = { flag: string; scope: string; n_fired: number } & Record<string, Cell | string | number>
export type Signals = { frozen: boolean; forward: { rows: number; scoreboard: SbRow[] }; replay: { from: string; to: string; events: number; label: string } | null; replay_scoreboard: SbRow[] }

const fp = (x: number | null | undefined, d = 1) => (x == null || Number.isNaN(x) ? '—' : pct(x, d))
const sg = (x: number | null | undefined) => (x == null ? '—' : `${x > 0 ? '+' : ''}${x.toFixed(1)}σ`)
const sc = (x: number | null | undefined) => (x == null ? 'text-ink-3' : signClass(x))
const Sym = ({ s }: { s: string }) => (
  <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: s }} className='font-semibold text-sym'>
    {s}
  </Link>
)

function useR<T>(name: string, cmd: string, params?: Record<string, string | undefined>) {
  const q = useSource<T>(name, params)
  const gate = q.isLoading ? <Loading what={cmd} /> : q.error ? <Failed what={cmd} error={q.error} /> : null
  return { d: q.data, gate, src: cmd, meta: q.meta }
}

function TopList({ rows }: { rows: Top[] }) {
  return (
    <ol className='px-3 py-1 text-[11.5px] leading-relaxed'>
      {rows.map((x, i) => (
        <li key={i} className='border-b border-desk-rule/40 py-1'>
          <span className='mr-1 font-mono text-ink-3'>{i + 1}.</span>
          {x.date && <span className='mr-1 font-mono text-ink-3'>{x.date.slice(5)}</span>}
          <span className='mr-1 rounded bg-desk-rule/60 px-1 text-[10px] text-ink-2'>{x.kind}</span>
          {x.text}
          <span className='ml-1 font-mono text-[10px] text-ink-3'>{x.dig}</span>
        </li>
      ))}
    </ol>
  )
}

// ---------- mkt.recap.top: the day's ranked list with the tape
export function RecapTop({ size, params }: WidgetProps) {
  const { d, gate, src, meta } = useR<RecapDay>('mkt.recap.day', 'invest recap day', { date: params?.date })
  if (!d) return <Frame title='What mattered' size={size} src={src}>{gate}</Frame>
  const v = d.tape.VNINDEX ?? {}
  const val = d.tape.value ?? {}
  const b = d.breadth
  return (
    <Frame title={`What mattered, ${d.date}`} size={size} src={src} meta={meta} asOf={d.date}>
      <div className='grid grid-cols-3 gap-x-4 border-b border-desk-rule px-3 py-1 text-[11.5px]'>
        <Kv k='VNINDEX' v={<span className={sc(v.ret_1d)}>{fp(v.ret_1d, 2)} ({sg(v.z_1d)})</span>} />
        <Kv k='traded value' v={`${(val.today_bn ?? 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}bn (${sg(val.z)})`} />
        <Kv k='up / down' v={b ? `${b.adv} / ${b.dec}` : '—'} />
        <Kv k='above MA50' v={fp(b?.above_ma50, 0)} />
        <Kv k='ceiling / floor' v={b ? `${b.ceiling} / ${b.floor}` : '—'} />
        <Kv k='foreign net' v={d.money?.net_bn != null ? `${d.money.net_bn.toFixed(0)}bn (${d.money.as_of})` : '—'} />
      </div>
      <TopList rows={d.top} />
    </Frame>
  )
}

// ---------- mkt.recap.groups: groups by the day's move and money share
export function RecapGroups({ size, params }: WidgetProps) {
  const { d, gate, src, meta } = useR<RecapDay>('mkt.recap.day', 'invest recap day', { date: params?.date })
  if (!d) return <Frame title='Groups' size={size} src={src}>{gate}</Frame>
  const rows = [...d.groups].sort((a, b) => Math.abs(b.share_z ?? 0) - Math.abs(a.share_z ?? 0)).slice(0, 16)
  return (
    <Frame title='Groups: move and share of traded value' size={size} src={src} meta={meta} asOf={d.date}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr className='border-b border-desk-rule'>
            {['group', '1d', '20d vs VNI', 'share 5d', 'vs 60d', 'z'].map((h) => <th key={h} className={th}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((g) => (
            <tr key={g.kind + g.group} className='border-b border-desk-rule/50'>
              <td className={cn(td, 'max-w-[180px] truncate')}>{g.group} <span className='text-[10px] text-ink-3'>{g.kind}{g.tilt ? ` · ${g.tilt}` : ''}</span></td>
              <td className={cn(td, sc(g.ret_1d))}>{fp(g.ret_1d)}</td>
              <td className={cn(td, sc(g.rs_20d))}>{fp(g.rs_20d)}</td>
              <td className={td}>{fp(g.share_5d)}</td>
              <td className={td}>{fp(g.share_60d)}</td>
              <td className={cn(td, sc(g.share_z))}>{sg(g.share_z)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- mkt.recap.names: unusual names and the flags fired
export function RecapNames({ size, params }: WidgetProps) {
  const { d, gate, src, meta } = useR<RecapDay>('mkt.recap.day', 'invest recap day', { date: params?.date })
  if (!d) return <Frame title='Unusual names' size={size} src={src}>{gate}</Frame>
  const rows = [...d.names].sort((a, b) => Math.abs(b.z ?? 0) - Math.abs(a.z ?? 0)).slice(0, 18)
  return (
    <Frame title='Unusual names (own sigmas, volume)' size={size} src={src} meta={meta} asOf={d.date}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr className='border-b border-desk-rule'>
            {['sym', 'role', '1d', 'σ', 'value x', 'tags'].map((h) => <th key={h} className={th}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((x) => (
            <tr key={x.sym} className='border-b border-desk-rule/50'>
              <td className={td}><Sym s={x.sym} /></td>
              <td className={cn(td, 'text-ink-2')}>{x.role}</td>
              <td className={cn(td, sc(x.ret))}>{fp(x.ret)}</td>
              <td className={td}>{sg(x.z)}</td>
              <td className={td}>{x.vol_x == null ? '—' : `${x.vol_x.toFixed(1)}x`}</td>
              <td className={cn(td, 'max-w-[160px] truncate text-left text-ink-2')}>{x.tags.join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {d.signals.length > 0 && (
        <div className='border-t border-desk-rule px-3 py-1.5 text-[11px] text-ink-2'>
          flags (context, graded forward): {d.signals.map((f) => `${f.flag}${f.side > 0 ? '+' : f.side < 0 ? '−' : ''} ${f.key}`).join(' · ')}
        </div>
      )}
    </Frame>
  )
}

// ---------- mkt.recap.window: a week or a month
export function RecapWindowView({ size, params }: WidgetProps) {
  const zoom = params?.zoom === 'month' ? 'month' : 'week'
  const name = zoom === 'month' ? 'mkt.recap.month' : 'mkt.recap.week'
  const { d, gate, src, meta } = useR<RecapWindow>(name, `invest recap ${zoom}`, zoom === 'month' ? { month: params?.month } : { week: params?.week })
  if (!d) return <Frame title={`The ${zoom}`} size={size} src={src}>{gate}</Frame>
  if (d.missing) return <Frame title={`The ${zoom}`} size={size} src={src} meta={meta}><div className='p-3 text-ink-3'>{d.missing}</div></Frame>
  const v = d.index.VNINDEX
  return (
    <Frame title={`${zoom === 'week' ? 'Week' : 'Month'} ${d.label}${d.complete === false ? ' (so far)' : ''}`} size={size} src={src} meta={meta} asOf={d.to}>
      <div className='border-b border-desk-rule px-3 py-1 text-[11.5px]'>
        <Kv k={`VNINDEX ${d.sessions} sessions`} v={v ? <span className={sc(v.ret)}>{fp(v.ret, 2)} ({sg(v.z)}), worst inside {fp(v.max_dd)}</span> : '—'} />
        {d.plan && (
          <Kv k='the month’s plan' v={`stocks ${fp(d.plan.stocks, 0)}, call ${d.plan.call} → ${d.plan.actual ?? 'pending'}`} />
        )}
      </div>
      <table className='w-full text-[11px]'>
        <tbody>
          {d.days.map((x) => (
            <tr key={x.date} className='border-b border-desk-rule/40'>
              <td className={cn(td, 'font-mono')}>{x.date.slice(5)}</td>
              <td className={cn(td, sc(x.vnindex))}>{fp(x.vnindex, 2)}</td>
              <td className={td}>{(x.value_bn ?? 0).toFixed(0)}bn</td>
              <td className={td}>{x.adv}/{x.dec}</td>
              <td className={cn(td, 'max-w-[260px] truncate text-left text-ink-2')}>{x.top}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <TopList rows={d.top_days.slice(0, 8)} />
    </Frame>
  )
}

// ---------- mkt.recap.signals: the flag scoreboard
export function RecapSignals({ size }: WidgetProps) {
  const { d, gate, src, meta } = useR<Signals>('mkt.recap.signals', 'invest recap signals')
  if (!d) return <Frame title='Signals' size={size} src={src}>{gate}</Frame>
  const cell = (r: SbRow, h: string) => {
    const c = r[h] as Cell | undefined
    if (!c || !c.n) return '—'
    return `${fp(c.mean)} t ${c.t == null ? '—' : c.t.toFixed(1)}`
  }
  const Table = ({ rows }: { rows: SbRow[] }) => (
    <table className='w-full text-[11px]'>
      <thead>
        <tr className='border-b border-desk-rule'>
          {['flag', 'n', '5d', '20d', '60d'].map((h) => <th key={h} className={th}>{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.flag} className='border-b border-desk-rule/40'>
            <td className={td}>{r.flag} <span className='text-[10px] text-ink-3'>{r.scope}</span></td>
            <td className={td}>{r.n_fired}</td>
            <td className={td}>{cell(r, '5')}</td>
            <td className={td}>{cell(r, '20')}</td>
            <td className={td}>{cell(r, '60')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
  return (
    <Frame title={`Signals: excess return after each flag${d.frozen ? '' : ' (NOT FROZEN)'}`} size={size} src={src} meta={meta}>
      <div className='px-3 py-1 text-[11px] text-ink-2'>Forward ledger: {d.forward.rows} rows (the only record that counts)</div>
      {d.forward.scoreboard.length > 0 && <Table rows={d.forward.scoreboard} />}
      {d.replay && (
        <>
          <div className='px-3 py-1 text-[11px] text-ink-3'>Replay {d.replay.from} → {d.replay.to}, {d.replay.events} events: {d.replay.label}</div>
          <Table rows={d.replay_scoreboard} />
        </>
      )}
    </Frame>
  )
}
