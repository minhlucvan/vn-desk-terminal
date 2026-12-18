// COM area: the commodity landscape (energy, metals incl. gold, agriculture, freight, the broad basket) and one
// commodity at a time. Numbers: `invest commodity board` (com.board: last, 1/3/6m, the 6m percentile, shock state, the
// links that held) and the study the desk froze in research/equity/commodity (GET /api/commodity-study: each link's
// rank correlation, t and halves, the VN baskets and margins). Gold's VN side: `invest channels board` (liq.channels).
// Prices: the desk's macro cache (yahoo_*.parquet). Nothing is computed here beyond picking rows.
import { useMemo, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useSeries, useSource, type Envelope } from '@/data/api'
import { Frame, Kv, td, th } from '@/widgets/frame'
import { axis, C, EChart } from '@/widgets/charts'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { pct, signClass } from '@/lib/format'
import { gate, NA } from '../eq2/common'
import { t } from '@/lib/i18n'
import { COMMODITIES } from '@/nav/catalog'

// ---------- the selected commodity: localStorage, shared by every COM DES widget; ?c= in the URL sets it.
const KEY = 'com.key'
const subs = new Set<() => void>()
function readKey() {
  const q = new URLSearchParams(window.location.search).get('c')
  if (q && COMMODITIES.includes(q)) {
    localStorage.setItem(KEY, q)
    return q
  }
  const s = localStorage.getItem(KEY)
  return s && COMMODITIES.includes(s) ? s : 'oil'
}
export function setCommodity(k: string) {
  localStorage.setItem(KEY, k)
  const u = new URL(window.location.href)
  u.searchParams.delete('c')
  window.history.replaceState(window.history.state, '', u)
  subs.forEach((f) => f())
}
export function useCommodity() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    readKey
  )
}

// ---------- data
type Row = {
  key: string; name: string; ticker?: string; last?: number; as_of?: string
  '1m'?: number | null; '3m'?: number | null; '6m'?: number | null
  pct?: number | null; state?: string; holds?: string[]; watch?: boolean; error?: string
}
type Board = { as_of: string; rows: Row[]; studied: string | null }
type Test = { n?: number; rho?: number; t?: number; n_on?: number; on?: number; off?: number; diff?: number }
type Link_ = { sign: number; all: Test; h1?: Test; h2?: Test; holds: boolean; find: boolean }
type Basket = { symbols: string[]; lead_1m: Link_; after_shock_3m: Link_ }
type Study = {
  key: string; name: string; ticker: string; group: string; predicted: Record<string, number>
  producers: string[]; users: string[]; sectors: Record<string, number>
  from: string | null; thr: number | null; macro: Record<string, Link_>
  stocks: { producers?: Basket; users?: Basket }; sector_tests: Record<string, Link_>
  margins: Record<string, { same_q?: Link_; next_q?: Link_; quarters?: number }>
}
type StudyAll = { as_of: string; bar_t: number; summary: { tests: number; predicted: number; held: string[]; failed_predictions: number; unpredicted: number; finds: string[]; chance_finds: number }; actions: string[]; commodities: Record<string, Study> }

const BOARD = 'invest commodity board'
const STUDY = 'research/equity/commodity (invest commodity study)'
const useBoard = () => useSource<Board>('com.board')
function useStudy() {
  const q = useQuery({
    queryKey: ['commodity-study'],
    queryFn: async () => {
      const r = await fetch('/api/commodity-study')
      if (!r.ok) throw new Error('the desk has no commodity study')
      return (await r.json()) as Envelope<StudyAll>
    },
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data, meta: q.data?.meta }
}

export const GROUP_ORDER = ['energy', 'metals', 'agri', 'freight', 'broad'] as const
const GROUP_NAME: Record<string, string> = { energy: 'Energy', metals: 'Metals', agri: 'Agriculture', freight: 'Freight', broad: 'Broad basket' }
const TARGET: Record<string, string> = { cpi: 'VN CPI y/y', sbv: 'SBV refi rate', us3m: 'US 3m bill', vni: 'VNINDEX', fx: 'USD/VND', vn10y: 'VN 10y yield' }
const seriesId = (ticker?: string) => (ticker ? `yahoo_${ticker.replace(/[=^]/g, '_')}` : undefined)
const p1 = (x: number | null | undefined, d = 1) => (x == null ? '–' : pct(x, d))
const num = (x: number | undefined | null, d = 2) => (x == null ? '–' : x.toLocaleString('en-US', { maximumFractionDigits: d }))

function StateChip({ s }: { s?: string }) {
  if (!s) return null
  const c = s === 'UP-SHOCK' ? 'bg-down/20 text-down' : s === 'DOWN-SHOCK' ? 'bg-fn/20 text-fn' : 'text-ink-3'
  return <span className={cn('rounded px-1.5 py-px text-[10.5px] font-semibold', c)}>{t(s === 'normal' ? 'normal' : s)}</span>
}

/** A 0–1 percentile as a small bar: where today's 6-month move sits in the commodity's own history. */
function PctBar({ v }: { v?: number | null }) {
  if (v == null) return <span className='text-ink-3'>–</span>
  return (
    <span className='inline-flex items-center gap-1.5' title={t("today's 6-month move vs its own history")}>
      <span className='relative inline-block h-1.5 w-14 rounded bg-desk-chip'>
        <span className='absolute top-[-2px] h-2.5 w-[3px] rounded' style={{ left: `calc(${v * 100}% - 1px)`, background: v >= 0.8 ? C.down : v <= 0.2 ? C.fn : C.ink2 }} />
      </span>
      <span className='w-7 text-right'>{Math.round(v * 100)}</span>
    </span>
  )
}

function useOpen() {
  const nav = useNavigate()
  return (k: string) => {
    setCommodity(k)
    nav({ to: '/$area/$fn', params: { area: 'COM', fn: 'DES' } })
  }
}

// ---------- COM BRD: the landscape
export function ComBoard({ size }: WidgetProps) {
  const q = useBoard()
  const s = useStudy()
  const open = useOpen()
  const groupOf = (k: string) => s.data?.commodities[k]?.group ?? 'broad'
  return (
    <Frame title='Commodity landscape' size={size} src={BOARD} meta={q.meta} asOf={q.data?.rows.find((r) => r.as_of)?.as_of}>
      {gate(q, BOARD) ?? (
        <table className='w-full text-[11.5px]'>
          <thead>
            <tr>
              <th className={th}>{t('Commodity')}</th>
              <th className={th}>{t('Last')}</th>
              <th className={th}>1m</th>
              <th className={th}>3m</th>
              <th className={th}>6m</th>
              <th className={th} title={t("today's 6-month move vs its own history")}>{t('6m percentile')}</th>
              <th className={th}>{t('State')}</th>
              <th className={cn(th, '!text-left')}>{t('Measured links to VN')}</th>
            </tr>
          </thead>
          {GROUP_ORDER.map((g) => {
            const rows = q.data!.rows.filter((r) => groupOf(r.key) === g)
            if (!rows.length) return null
            return (
              <tbody key={g}>
                <tr>
                  <td colSpan={8} className='px-3 pb-1 pt-2.5 text-[10.5px] font-semibold uppercase tracking-wide text-ink-3'>
                    {t(GROUP_NAME[g])}
                  </td>
                </tr>
                {rows.map((r) => (
                  <tr key={r.key} className='cursor-pointer border-t border-desk-rule/50 hover:bg-desk-chip/50' onClick={() => open(r.key)}>
                    <td className={cn(td, 'font-semibold text-fn')}>
                      {t(r.name)} {r.watch && <span className='ml-1 text-[10px] text-down'>WATCH</span>}
                    </td>
                    {r.error ? (
                      <td colSpan={7} className={cn(td, '!text-left text-ink-3')}>{r.error}</td>
                    ) : (
                      <>
                        <td className={td}>{num(r.last)}</td>
                        {(['1m', '3m', '6m'] as const).map((k) => (
                          <td key={k} className={cn(td, r[k] != null && signClass(r[k]!))}>{p1(r[k])}</td>
                        ))}
                        <td className={td}><PctBar v={r.pct} /></td>
                        <td className={td}><StateChip s={r.state} /></td>
                        <td className={cn(td, '!text-left text-ink-2')}>{r.holds?.length ? r.holds.join(', ') : <span className='text-ink-3'>{t('none measured')}</span>}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            )
          })}
        </table>
      )}
    </Frame>
  )
}

// ---------- COM BRD: who is moving (3-month change, sorted)
export function ComMovers({ size }: WidgetProps) {
  const q = useBoard()
  const open = useOpen()
  const [h, setH] = useState<'1m' | '3m' | '6m'>('3m')
  const rows = useMemo(() => (q.data?.rows ?? []).filter((r) => r[h] != null).sort((a, b) => (a[h]! - b[h]!)), [q.data, h])
  const head = (
    <span className='flex gap-1'>
      {(['1m', '3m', '6m'] as const).map((k) => (
        <button key={k} onClick={() => setH(k)} className={cn('rounded px-1.5 text-[10.5px]', k === h ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')}>
          {k}
        </button>
      ))}
    </span>
  )
  return (
    <Frame title='Who is moving' size={size} src={BOARD} meta={q.meta} head={head}>
      {gate(q, BOARD) ?? (
        <div className='h-full min-h-[240px]'>
          <EChart
            onClick={(p) => {
              const i = (p as { dataIndex?: number }).dataIndex
              if (i != null && rows[i]) open(rows[i].key)
            }}
            option={{
              grid: { left: 110, right: 46, top: 8, bottom: 8 },
              tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v: number) => pct(v, 1) },
              xAxis: { ...axis.y((v) => `${Math.round(v * 100)}%`), type: 'value', scale: false },
              yAxis: { type: 'category', data: rows.map((r) => t(r.name)), axisLabel: { color: C.ink2, fontSize: 10.5 }, axisLine: { lineStyle: { color: C.rule } } },
              series: [
                {
                  type: 'bar',
                  barMaxWidth: 12,
                  data: rows.map((r) => ({ value: r[h], itemStyle: { color: r[h]! >= 0 ? C.up : C.down } })),
                  label: { show: true, position: 'right', color: C.ink2, fontSize: 10, formatter: (p: { value: number }) => pct(p.value, 1) },
                },
              ],
            }}
          />
        </div>
      )}
    </Frame>
  )
}

// ---------- COM BRD: what the desk measured across the chain
export function ComFindings({ size }: WidgetProps) {
  const s = useStudy()
  return (
    <Frame title='What the desk measured' size={size} src={STUDY} meta={s.meta} asOf={s.data?.as_of}>
      {gate(s, STUDY) ?? (
        <div className='space-y-2.5 px-3 py-2 text-[11.5px] leading-relaxed'>
          <p className='text-ink-2'>
            {t('Each commodity was tested against VN CPI, the SBV rate, the US 3m bill, VNINDEX, USD/VND and the VN 10y yield six months ahead, plus VN producer and user baskets, sectors and margins. A link holds at |t| ≥')} {s.data!.bar_t}{' '}
            {t('with both halves of the sample agreeing.')}
          </p>
          <div className='flex gap-4 text-ink-2'>
            <span>{t('Tests')} <b className='text-ink'>{s.data!.summary.tests}</b></span>
            <span>{t('Predicted')} <b className='text-ink'>{s.data!.summary.predicted}</b></span>
            <span>{t('Held')} <b className='text-up'>{s.data!.summary.held.length}</b></span>
          </div>
          <div>
            <div className='mb-1 font-semibold text-ink'>{t('Links that held')}</div>
            <ul className='space-y-0.5'>
              {s.data!.summary.held.map((h) => (
                <li key={h} className='text-up'>✓ {h}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className='mb-1 font-semibold text-ink'>{t('Found without a prediction (exploratory)')}</div>
            <p className='text-ink-2'>{s.data!.summary.finds.join(' · ')}</p>
          </div>
          <p className='border-t border-desk-rule pt-2 text-ink-2'>
            {t('Reading: one commodity cycle feeds VN inflation and rates. No producer, user, sector or margin link held, so the desk has no commodity playbook or tilt; an up-shock in a commodity with a measured CPI, SBV or bond link is a WATCH line and a research read.')}
          </p>
        </div>
      )}
    </Frame>
  )
}

// ---------- COM BRD: gold, a commodity that trades as money
type ChanRow = { channel: string; value: number | null; unit: string; as_of: string; chg_3m: number | null; chg_6m: number | null; pct: number | null; extra?: string }
type Channels = { rows: ChanRow[]; flags: { flag: string; what: string; side: string }[]; momentum_6m: [string, number][] }
export function ComGold({ size }: WidgetProps) {
  const b = useBoard()
  const ch = useSource<Channels>('liq.channels')
  const open = useOpen()
  const g = b.data?.rows.find((r) => r.key === 'gold')
  const vn = (ch.data?.rows ?? []).filter((r) => /gold/i.test(r.channel))
  const flags = (ch.data?.flags ?? []).filter((f) => /gold/i.test(f.what))
  return (
    <Frame title='Gold: a commodity that trades as money' size={size} src={`${BOARD} · invest channels board`} meta={b.meta}>
      {gate(b, BOARD) ?? (
        <div className='space-y-2 px-3 py-2 text-[11.5px] leading-relaxed'>
          <p className='text-ink-2'>
            {t('Gold is a commodity (a precious metal), but little of it is used up: most is held as a store of value. So it moves with real interest rates and the dollar more than with demand, and in Vietnam SJC gold is a savings channel beside deposits, the dollar and stocks.')}
          </p>
          {g && !g.error && (
            <div className='grid grid-cols-2 gap-x-4'>
              <Kv k={t('World gold (USD/oz)')} v={<button className='text-fn' onClick={() => open('gold')}>{num(g.last, 1)}</button>} />
              <Kv k={t('State')} v={<StateChip s={g.state} />} />
              <Kv k='3m' v={p1(g['3m'])} className={g['3m'] != null ? signClass(g['3m']) : ''} />
              <Kv k='6m' v={p1(g['6m'])} className={g['6m'] != null ? signClass(g['6m']) : ''} />
            </div>
          )}
          {vn.length > 0 && (
            <div>
              <div className='mb-1 font-semibold text-ink'>{t('In Vietnam')}</div>
              {vn.map((r) => (
                <Kv key={r.channel} k={t(r.channel.trim())} v={`${num(r.value, 1)}${r.unit === '%' ? '%' : ` ${r.unit}`}${r.chg_3m != null ? ` · 3m ${r.chg_3m > 0 ? '+' : ''}${num(r.chg_3m, 1)}` : ''}`} />
              ))}
            </div>
          )}
          {flags.map((f) => (
            <p key={f.flag} className='text-sym'>⚑ {f.what} ({t(f.side)})</p>
          ))}
          <p className='border-t border-desk-rule pt-2 text-ink-2'>
            {t('Measured: world gold led none of the VN links (CPI, SBV, VNINDEX, USD/VND, bonds); it moved against the US 3m bill (exploratory). The desk reads the SJC premium as a hoarding gauge, not a gold trade.')}
          </p>
        </div>
      )}
    </Frame>
  )
}

// ---------- COM DES: one commodity
function Picker() {
  const k = useCommodity()
  const s = useStudy()
  return (
    <select
      value={k}
      onChange={(e) => setCommodity(e.target.value)}
      className='max-w-[150px] rounded border border-desk-rule bg-desk-chip px-1 py-0.5 text-[11px] text-ink'
      title={t('commodity')}
    >
      {COMMODITIES.map((x) => (
        <option key={x} value={x}>{t(s.data?.commodities[x]?.name ?? x)}</option>
      ))}
    </select>
  )
}

const RANGES = { '1Y': 370, '3Y': 1100, '10Y': 3700 } as const
export function ComChart({ size }: WidgetProps) {
  const k = useCommodity()
  const b = useBoard()
  const s = useStudy()
  const row = b.data?.rows.find((r) => r.key === k)
  const st = s.data?.commodities[k]
  const [rng, setRng] = useState<keyof typeof RANGES>('3Y')
  const id = seriesId(row?.ticker ?? st?.ticker)
  const q = useSeries(id, RANGES[rng])
  const head = (
    <span className='flex items-center gap-2'>
      <Picker />
      {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((x) => (
        <button key={x} onClick={() => setRng(x)} className={cn('rounded px-1.5 text-[10.5px]', x === rng ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')}>
          {x}
        </button>
      ))}
    </span>
  )
  const src = `macro cache ${id ?? '?'} · ${BOARD}`
  return (
    <Frame title={t(row?.name ?? st?.name ?? k)} size={size} src={src} meta={q.meta} head={head} asOf={row?.as_of}>
      {gate(q, src) ?? (
        <div className='flex h-full min-h-[220px] flex-col'>
          {row && !row.error && (
            <div className='flex flex-wrap items-center gap-x-4 px-3 pt-1.5 text-[11.5px] text-ink-2'>
              <span>{row.ticker} <b className='text-[14px] text-ink'>{num(row.last)}</b></span>
              {(['1m', '3m', '6m'] as const).map((x) => (
                <span key={x}>{x} <b className={row[x] != null ? signClass(row[x]!) : ''}>{p1(row[x])}</b></span>
              ))}
              <span>{t('6m percentile')} <b className='text-ink'>{row.pct != null ? Math.round(row.pct * 100) : '–'}</b></span>
              <StateChip s={row.state} />
              {st?.thr != null && <span className='text-ink-3'>{t('up-shock line')}: 6m ≥ {pct(st.thr, 0)}</span>}
            </div>
          )}
          <div className='min-h-0 flex-1'>
            <EChart
              option={{
                grid: { left: 52, right: 16, top: 14, bottom: 24 },
                tooltip: { trigger: 'axis' },
                xAxis: axis.x(),
                yAxis: axis.y(),
                series: [{ type: 'line', showSymbol: false, lineStyle: { width: 1.5 }, color: C.fn, areaStyle: { opacity: 0.06 }, data: (q.data ?? []).map((p) => [p.time, p.value]) }],
              }}
            />
          </div>
        </div>
      )}
    </Frame>
  )
}

function Verdict({ l }: { l: Link_ }) {
  if (l.holds) return <span className='font-semibold text-up'>{t('holds')}</span>
  if (l.find) return <span className='text-sym'>{t('found (exploratory)')}</span>
  return <span className='text-ink-3'>{l.sign ? t('not shown') : t('no link')}</span>
}
const r2 = (x?: number) => (x == null ? '–' : x.toFixed(2))
const t1 = (x?: number) => (x == null ? '–' : x.toFixed(1))

export function ComLinks({ size }: WidgetProps) {
  const k = useCommodity()
  const s = useStudy()
  const st = s.data?.commodities[k]
  return (
    <Frame title='From this price to Vietnam' size={size} src={STUDY} meta={s.meta} asOf={s.data?.as_of} head={<Picker />}>
      {gate(s, STUDY) ??
        (!st || !Object.keys(st.macro).length ? (
          <NA why={`${k}: not in the study`} />
        ) : (
          <div className='text-[11.5px]'>
            <p className='px-3 pb-1 pt-2 text-ink-2'>
              {t('6-month change of the price vs the next 6 months of each target, monthly since')} {st.from?.slice(0, 7)}. {t('Rank correlation, t, and the two halves of the sample.')}
            </p>
            <table className='w-full'>
              <thead>
                <tr>
                  <th className={th}>{t('Target')}</th>
                  <th className={th} title={t('the sign written down before the test; 0 = no prediction')}>{t('Predicted')}</th>
                  <th className={th}>rho</th>
                  <th className={th}>t</th>
                  <th className={th}>{t('1st half')}</th>
                  <th className={th}>{t('2nd half')}</th>
                  <th className={th}>{t('Verdict')}</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(st.macro).map(([m, l]) => (
                  <tr key={m} className='border-t border-desk-rule/50'>
                    <td className={td}>{t(TARGET[m] ?? m)}</td>
                    <td className={td}>{l.sign > 0 ? '+' : l.sign < 0 ? '−' : '0'}</td>
                    <td className={cn(td, l.all.rho != null && signClass(l.all.rho))}>{r2(l.all.rho)}</td>
                    <td className={td}>{t1(l.all.t)}</td>
                    <td className={td}>{r2(l.h1?.rho)}</td>
                    <td className={td}>{r2(l.h2?.rho)}</td>
                    <td className={td}><Verdict l={l} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </Frame>
  )
}

const Sym = ({ s }: { s: string }) => (
  <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: s }} className='mr-1.5 text-sym'>
    {s}
  </Link>
)

export function ComVn({ size }: WidgetProps) {
  const k = useCommodity()
  const s = useStudy()
  const st = s.data?.commodities[k]
  const basket = (label: string, b?: Basket) =>
    b && b.symbols.length ? (
      <tr className='border-t border-desk-rule/50'>
        <td className={cn(td, '!text-left')}>
          <div className='text-ink'>{t(label)}</div>
          <div>{b.symbols.map((x) => <Sym key={x} s={x} />)}</div>
        </td>
        <td className={td}>{r2(b.lead_1m.all.rho)} <span className='text-ink-3'>(t {t1(b.lead_1m.all.t)})</span></td>
        <td className={cn(td, b.after_shock_3m.all.diff != null && signClass(b.after_shock_3m.all.diff))}>
          {p1(b.after_shock_3m.all.diff)} <span className='text-ink-3'>(t {t1(b.after_shock_3m.all.t)})</span>
        </td>
        <td className={td}><Verdict l={b.lead_1m.holds || b.after_shock_3m.holds ? { ...b.lead_1m, holds: true } : b.lead_1m.find || b.after_shock_3m.find ? { ...b.lead_1m, find: true } : b.lead_1m} /></td>
      </tr>
    ) : null
  return (
    <Frame title='Who in Vietnam is exposed' size={size} src={STUDY} meta={s.meta} asOf={s.data?.as_of}>
      {gate(s, STUDY) ??
        (!st ? (
          <NA why={`${k}: not in the registry`} />
        ) : (
          <div className='text-[11.5px]'>
            <p className='px-3 pb-1 pt-2 text-ink-2'>
              {t('Producers earn more when the price rises, users less. Tested: does the price lead the basket by a month, and how the basket did in the 3 months after an up-shock (vs other months).')}
            </p>
            {!st.producers.length && !st.users.length && !Object.keys(st.sectors).length ? (
              <NA why={t('no VN producer, user or sector named in the registry')} />
            ) : (
              <table className='w-full'>
                <thead>
                  <tr>
                    <th className={th}>{t('Basket')}</th>
                    <th className={th}>{t('Leads 1m (rho)')}</th>
                    <th className={th}>{t('After an up-shock, 3m')}</th>
                    <th className={th}>{t('Verdict')}</th>
                  </tr>
                </thead>
                <tbody>
                  {basket('Producers', st.stocks.producers)}
                  {basket('Users', st.stocks.users)}
                  {Object.entries(st.sector_tests).map(([sec, l]) => (
                    <tr key={sec} className='border-t border-desk-rule/50'>
                      <td className={cn(td, '!text-left text-ink')}>{t('Sector')}: {sec} ({l.sign > 0 ? '+' : '−'})</td>
                      <td className={td}>–</td>
                      <td className={cn(td, l.all.diff != null && signClass(l.all.diff))}>
                        {p1(l.all.diff)} <span className='text-ink-3'>(t {t1(l.all.t)})</span>
                      </td>
                      <td className={td}><Verdict l={l} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {Object.entries(st.margins).some(([, m]) => m.same_q) && (
              <div className='border-t border-desk-rule px-3 py-2 text-ink-2'>
                <span className='font-semibold text-ink'>{t('Gross margins')}</span>{' '}
                {Object.entries(st.margins).map(([side, m]) =>
                  m.same_q ? (
                    <span key={side} className='mr-3'>
                      {t(side === 'producers' ? 'Producers' : 'Users')}: {t('same quarter')} {r2(m.same_q.all.rho)} (t {t1(m.same_q.all.t)}), {t('next quarter')} {r2(m.next_q?.all.rho)} (t {t1(m.next_q?.all.t)}) · {m.quarters}q
                    </span>
                  ) : null
                )}
              </div>
            )}
          </div>
        ))}
    </Frame>
  )
}
