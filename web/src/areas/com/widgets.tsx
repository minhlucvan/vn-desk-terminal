// COM area: the commodity landscape (energy, metals incl. gold, agriculture, freight, the broad basket) and one
// commodity at a time. Numbers: `invest commodity board` (com.board: last, 1/3/6m, the 6m percentile, shock state, the
// links that held) and the study the desk froze in research/equity/commodity (GET /api/commodity-study: each link's
// rank correlation, t and halves, the VN baskets and margins). Gold's VN side: `invest channels board` (liq.channels).
// Prices: the desk's macro cache (yahoo_*.parquet). Nothing is computed here beyond picking rows.
import { useMemo, useState } from 'react'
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
import { comTab } from '@/nav/catalog'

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
  return (k: string) => nav({ to: '/$area/$fn', params: { area: 'COM', fn: comTab(k) } })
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

// ---------- one commodity (params.c = the registry key)
const keyOf = (p?: Record<string, string>) => p?.c ?? 'oil'

const RANGES = { '1Y': 370, '3Y': 1100, '10Y': 3700 } as const
export function ComChart({ size, params }: WidgetProps) {
  const k = keyOf(params)
  const b = useBoard()
  const s = useStudy()
  const row = b.data?.rows.find((r) => r.key === k)
  const st = s.data?.commodities[k]
  const [rng, setRng] = useState<keyof typeof RANGES>('3Y')
  const id = seriesId(row?.ticker ?? st?.ticker)
  const q = useSeries(id, RANGES[rng])
  const head = (
    <span className='flex items-center gap-2'>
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

export function ComLinks({ size, params }: WidgetProps) {
  const k = keyOf(params)
  const s = useStudy()
  const st = s.data?.commodities[k]
  return (
    <Frame title='From this price to Vietnam' size={size} src={STUDY} meta={s.meta} asOf={s.data?.as_of}>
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

export function ComVn({ size, params }: WidgetProps) {
  const k = keyOf(params)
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

// ---------- prices side by side, rebased to 100 at the start of the range (params: ids, labels, title, note)
const CRANGES = { '1Y': 370, '3Y': 1100, '10Y': 3700 } as const
export function ComCompare({ size, params }: WidgetProps) {
  const ids = (params?.ids ?? '').split(',').filter(Boolean).slice(0, 5)
  const labels = (params?.labels ?? '').split(',')
  const [rng, setRng] = useState<keyof typeof CRANGES>('3Y')
  const d = CRANGES[rng]
  const q = [useSeries(ids[0], d), useSeries(ids[1], d), useSeries(ids[2], d), useSeries(ids[3], d), useSeries(ids[4], d)]
  const loaded = q.slice(0, ids.length)
  const start = loaded.reduce((m, s) => (s.data?.length && s.data[0].time > m ? s.data[0].time : m), '')
  const series = loaded.flatMap((s, i) => {
    const pts = (s.data ?? []).filter((p) => p.time >= start)
    if (!pts.length) return []
    const base = pts[0].value
    return [{ name: t(labels[i] ?? ids[i]), type: 'line', showSymbol: false, lineStyle: { width: i === 0 ? 2 : 1.3 }, color: C.series[i], data: pts.map((p) => [p.time, +((p.value / base) * 100).toFixed(1)]) }]
  })
  const last = (i: number) => series[i]?.data.at(-1)?.[1] as number | undefined
  const head = (
    <span className='flex gap-1'>
      {(Object.keys(CRANGES) as (keyof typeof CRANGES)[]).map((x) => (
        <button key={x} onClick={() => setRng(x)} className={cn('rounded px-1.5 text-[10.5px]', x === rng ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')}>
          {x}
        </button>
      ))}
    </span>
  )
  const src = `macro cache ${ids.join(', ')}`
  return (
    <Frame title={params?.title ?? 'Side by side'} size={size} src={src} head={head} meta={loaded[0]?.meta}>
      {gate({ isLoading: loaded.some((s) => s.isLoading), error: loaded[0]?.error ?? null }, src) ?? (
        <div className='flex h-full min-h-[200px] flex-col'>
          <div className='flex flex-wrap gap-x-3 px-3 pt-1.5 text-[11px] text-ink-2'>
            {series.map((s, i) => (
              <span key={s.name}>
                <span style={{ color: C.series[i] }}>■</span> {s.name}{' '}
                <b className={last(i) != null ? signClass(last(i)! - 100) : ''}>{last(i) != null ? pct(last(i)! / 100 - 1, 0) : '–'}</b>
              </span>
            ))}
          </div>
          {params?.note && <p className='px-3 pt-0.5 text-[10.5px] text-ink-3'>{t(params.note)}</p>}
          <div className='min-h-0 flex-1'>
            <EChart option={{ grid: { left: 40, right: 12, top: 12, bottom: 24 }, tooltip: { trigger: 'axis' }, xAxis: axis.x(), yAxis: axis.y(), series }} />
          </div>
        </div>
      )}
    </Frame>
  )
}

// ---------- spread cards: margin = output − inputs, with the quarter's nowcast (params: syms)
type SpreadRow = { sym: string; last_reported?: string; last_gm?: number | null; quarter?: string; nowcast?: number | null; change?: number | null; partial?: boolean; spread_now?: number | null; spread_pct?: number | null; spread_yoy?: number | null; verdict?: string }
export function ComSpread({ size, params }: WidgetProps) {
  const q = useSource<{ as_of: string; rows: SpreadRow[] }>('com.spread')
  const syms = (params?.syms ?? '').split(',').filter(Boolean)
  const rows = (q.data?.rows ?? []).filter((r) => syms.includes(r.sym))
  const SRC = 'invest spread board'
  return (
    <Frame title='Margins of the companies on this price' size={size} src={SRC} meta={q.meta} asOf={q.data?.as_of}>
      {gate(q, SRC) ??
        (!rows.length ? (
          <NA why={t('no spread card for these companies')} />
        ) : (
          <div className='text-[11.5px]'>
            <p className='px-3 pb-1 pt-2 text-ink-2'>
              {t("Gross margin ≈ output price − input prices, from public series. The nowcast is the quarter's margin before the report; a card is only a cost map unless it beat \"same as last quarter\".")}
            </p>
            <table className='w-full'>
              <thead>
                <tr>
                  <th className={th}>{t('Company')}</th>
                  <th className={th}>{t('Last margin')}</th>
                  <th className={th}>{t('Nowcast')}</th>
                  <th className={th}>{t('Change')}</th>
                  <th className={th} title={t('where the spread sits in its own history')}>{t('Spread pct')}</th>
                  <th className={cn(th, '!text-left')}>{t('Card')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.sym} className='border-t border-desk-rule/50'>
                    <td className={td}><Sym s={r.sym} /></td>
                    <td className={td}>{r.last_gm != null ? pct(r.last_gm, 1, false) : '–'} <span className='text-ink-3'>{r.last_reported}</span></td>
                    <td className={td}>{r.nowcast != null ? pct(r.nowcast, 1, false) : '–'} <span className='text-ink-3'>{r.quarter}{r.partial ? '*' : ''}</span></td>
                    <td className={cn(td, r.change != null && signClass(r.change))}>{r.change != null ? `${r.change > 0 ? '+' : ''}${(r.change * 100).toFixed(1)}pt` : '–'}</td>
                    <td className={td}><PctBar v={r.spread_pct} /></td>
                    <td className={cn(td, '!text-left', r.verdict?.startsWith('useful') ? 'text-up' : 'text-ink-3')}>{t(r.verdict ?? '–')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className='px-3 py-1 text-[10.5px] text-ink-3'>* {t('quarter not over yet')}</p>
          </div>
        ))}
    </Frame>
  )
}

// ---------- oil: the chain oil → CPI → SBV → stocks, as measured
type Oil = { as_of: string; wti: number; brent: number; wti_1m: number; wti_3m: number; wti_6m: number; brent_6m: number; pct: number; state: string; cpi_yoy: number; cpi_as_of: string; refi: number; lit: string[]; study: { L1: boolean; L2: boolean; L3: boolean; L4: boolean; L5: string[]; action: string }; watch: boolean }
export function ComOil({ size }: WidgetProps) {
  const q = useSource<Oil>('com.oil')
  const SRC = 'invest oil board'
  const o = q.data
  const step = (ok: boolean, label: string, note: string) => (
    <li className='flex gap-2'>
      <span className={ok ? 'text-up' : 'text-ink-3'}>{ok ? '✓' : '✗'}</span>
      <span><b className={ok ? 'text-ink' : 'text-ink-2'}>{t(label)}</b> <span className='text-ink-3'>{t(note)}</span></span>
    </li>
  )
  return (
    <Frame title='The oil chain' size={size} src={SRC} meta={q.meta} asOf={o?.as_of}>
      {gate(q, SRC) ?? (
        <div className='space-y-2 px-3 py-2 text-[11.5px] leading-relaxed'>
          <div className='grid grid-cols-2 gap-x-4'>
            <Kv k='WTI' v={`${num(o!.wti)} · 6m ${p1(o!.wti_6m)}`} />
            <Kv k='Brent' v={`${num(o!.brent)} · 6m ${p1(o!.brent_6m)}`} />
            <Kv k={t('VN CPI y/y')} v={`${pct(o!.cpi_yoy, 1, false)} (${o!.cpi_as_of.slice(0, 7)})`} />
            <Kv k={t('SBV refi rate')} v={`${o!.refi}%`} />
          </div>
          <ul className='space-y-1'>
            {step(o!.study.L1, 'Oil → VN CPI', 'measured: a 6-month oil move leads VN inflation')}
            {step(o!.study.L2, 'CPI → SBV rate', 'measured: the SBV leans tighter after (2026 was the exception)')}
            {step(o!.study.L3, 'Oil → VNINDEX', 'a slow, broad drag; much weaker since 2017')}
            {step(o!.study.L4, 'Oil → listed margins', 'not shown: users lose what producers gain')}
            {step(o!.study.L5.length > 0, 'Sector bets after a shock', 'none: by the time a shock shows, it is priced')}
          </ul>
          {o!.lit.length > 0 && o!.lit.map((l) => <p key={l} className='text-sym'>⚑ {l}</p>)}
          <p className='border-t border-desk-rule pt-2 text-ink-2'>{t('What to watch is whether VN CPI breaks the 4.5% cap, more than the oil price itself.')}</p>
        </div>
      )}
    </Frame>
  )
}

// ---------- gold
type GoldDriver = { driver: string; value: number | null; unit: string; as_of: string; chg: number | null; chg_span: string; measured: string; source: string; note: string }
type GoldSignal = { code: string; name: string; on: boolean; side: string; text: string }
type Gold = {
  as_of: string; gold: number; chg: Record<string, number | null>; stretch_200d: number; off_high: number; gold_spx_corr60: number
  vn: { sjc_sell: number; sjc_as_of: string; usdvnd: number; world_vnd: number; premium: number; prem_pct: number; buy_sell_spread: number }
  drivers: GoldDriver[]; signals: GoldSignal[]; flows: { flow: string; value: number; level: number; as_of: string }[]
  catalysts: { date: string; event: string; why: string }[]; lines: { prem_p90: number; prem_p10: number }
}
const GSRC = 'invest gold board'
const useGold = () => useSource<Gold>('com.gold')
const mVnd = (x: number) => `${(x / 1e6).toFixed(1)}M ₫`

export function GoldVn({ size }: WidgetProps) {
  const q = useGold()
  const g = q.data
  return (
    <Frame title='Gold in Vietnam' size={size} src={GSRC} meta={q.meta} asOf={g?.vn.sjc_as_of}>
      {gate(q, GSRC) ?? (
        <div className='space-y-2 px-3 py-2 text-[11.5px] leading-relaxed'>
          <Kv k={t('SJC gold (sell), per tael')} v={mVnd(g!.vn.sjc_sell)} />
          <Kv k={t('World gold in VND, per tael')} v={mVnd(g!.vn.world_vnd)} />
          <div>
            <div className='flex items-baseline justify-between'>
              <span className='text-ink-2'>{t('SJC premium')}</span>
              <b className='text-[15px] text-sym'>{pct(g!.vn.premium, 1)}</b>
            </div>
            <div className='mt-1'><PctBar v={g!.vn.prem_pct} /></div>
            <p className='text-[10.5px] text-ink-3'>
              {t('usual range')} {pct(g!.lines.prem_p10, 0)} … {pct(g!.lines.prem_p90, 0)} · {t('buy/sell spread')} {pct(g!.vn.buy_sell_spread, 1, false)}
            </p>
          </div>
          <p className='border-t border-desk-rule pt-2 text-ink-2'>
            {t('A high premium means Vietnamese savers are hoarding gold: money that is not in deposits or stocks. Measured: the premium falls back toward normal over time, and it moves on its own, not with world gold.')}
          </p>
        </div>
      )}
    </Frame>
  )
}

export function GoldSignals({ size }: WidgetProps) {
  const q = useGold()
  const g = q.data
  return (
    <Frame title='Gold signals' size={size} src={GSRC} meta={q.meta} asOf={g?.as_of}>
      {gate(q, GSRC) ?? (
        <div className='text-[11.5px]'>
          <div className='grid grid-cols-2 gap-x-4 px-3 pt-2'>
            <Kv k={t('From the high')} v={pct(g!.off_high, 1)} className={signClass(g!.off_high)} />
            <Kv k={t('vs 200-day average')} v={pct(g!.stretch_200d, 1)} className={signClass(g!.stretch_200d)} />
            <Kv k={t('12 months')} v={p1(g!.chg['12m'])} className={g!.chg['12m'] != null ? signClass(g!.chg['12m']!) : ''} />
            <Kv k={t('Corr. with S&P (60d)')} v={g!.gold_spx_corr60.toFixed(2)} />
          </div>
          <ul className='space-y-1 px-3 py-2'>
            {g!.signals.map((s, i) => (
              <li key={i} className={cn('flex gap-2', !s.on && 'opacity-50')}>
                <span className={cn('w-7 flex-none font-mono text-[10.5px]', s.on ? 'text-sym' : 'text-ink-3')}>{s.code}</span>
                <span>
                  <b className={s.on ? 'text-ink' : 'text-ink-2'}>{t(s.name)}</b> {s.on && <span className='text-sym'>· {t(s.side)}</span>}
                  <div className='text-[10.5px] text-ink-3'>{s.text}</div>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Frame>
  )
}

export function GoldDrivers({ size }: WidgetProps) {
  const q = useGold()
  const g = q.data
  return (
    <Frame title='What moves gold' size={size} src={GSRC} meta={q.meta} asOf={g?.as_of}>
      {gate(q, GSRC) ?? (
        <div className='text-[11.5px]'>
          <table className='w-full'>
            <thead>
              <tr>
                <th className={th}>{t('Driver')}</th>
                <th className={th}>{t('Now')}</th>
                <th className={th}>{t('Change')}</th>
                <th className={cn(th, '!text-left')}>{t('Measured?')}</th>
              </tr>
            </thead>
            <tbody>
              {g!.drivers.map((d) => (
                <tr key={d.driver} className='border-t border-desk-rule/50' title={`${d.source}${d.note ? ' · ' + d.note : ''} · ${d.as_of}`}>
                  <td className={td}>{t(d.driver)}</td>
                  <td className={td}>{d.value == null ? '–' : `${num(d.value, 2)}${d.unit === '%' ? '%' : d.unit && d.unit !== 'index' ? ' ' + d.unit : ''}`}</td>
                  <td className={td}>{d.chg == null ? '–' : d.chg_span.includes('pt') ? `${d.chg > 0 ? '+' : ''}${d.chg.toFixed(2)}pt` : p1(d.chg)} <span className='text-ink-3'>{d.chg_span.replace(' pt', '')}</span></td>
                  <td className={cn(td, '!text-left', d.measured === 'measured' ? 'text-up' : 'text-ink-3')}>{t(d.measured)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className='border-t border-desk-rule px-3 py-2'>
            <div className='mb-1 font-semibold text-ink'>{t('Central banks, last 12 months (tonnes)')}</div>
            <div className='flex flex-wrap gap-x-3 text-ink-2'>
              {g!.flows.filter((f) => /Central bank/.test(f.flow)).map((f) => (
                <span key={f.flow}>{f.flow.replace('Central bank: ', '').replace(' (12m, t)', '')} <b className={signClass(f.value)}>{f.value > 0 ? '+' : ''}{f.value}</b></span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Frame>
  )
}

export function GoldDates({ size }: WidgetProps) {
  const q = useGold()
  return (
    <Frame title='Gold dates ahead' size={size} src={GSRC} meta={q.meta}>
      {gate(q, GSRC) ?? (
        <ul className='space-y-1.5 px-3 py-2 text-[11.5px]'>
          {q.data!.catalysts.slice(0, 8).map((c) => (
            <li key={c.date + c.event}>
              <span className='mr-2 font-mono text-[10.5px] text-sym'>{c.date}</span>
              <span className='text-ink'>{c.event}</span>
              <div className='text-[10.5px] text-ink-3'>{c.why}</div>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  )
}
