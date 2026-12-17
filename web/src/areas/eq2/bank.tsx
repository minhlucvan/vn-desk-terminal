// EQ CHN for a bank: the bank's supply chain is money. Upstream the SBV, policy and system liquidity set the price and
// quantity of funding; the bank turns deposits, interbank money and capital into loans and securities; the spread
// (NIM) pays for costs and credit losses; capital and valuation sit at the end. History is the vendor's quarterly
// figures from the desk's fundamentals cache (/api/bankbook); upstream from `invest policy board` and
// `invest company`. Shown as given: nothing is computed here.
import { useBankBook, useSource, type BankBook } from '@/data/api'
import { Frame, Kv, td, th } from '@/widgets/frame'
import { C, EChart } from '@/widgets/charts'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { pct } from '@/lib/format'
import { gate, NA, num, symOf } from './common'
import { t } from '@/lib/i18n'

/** Listed VN banks (HOSE, HNX, UPCoM): EQ CHN shows the bank chain for these. */
export const BANKS = new Set([
  'VCB', 'BID', 'CTG', 'TCB', 'MBB', 'ACB', 'VPB', 'STB', 'HDB', 'VIB', 'TPB', 'SHB', 'LPB', 'MSB', 'OCB', 'EIB', 'SSB', 'NAB',
  'BAB', 'ABB', 'BVB', 'KLB', 'NVB', 'SGB', 'PGB', 'VAB', 'VBB',
])

const SRC = (s: string) => `fundamentals cache ${s}.json (Vietcap IQ)`

type Line = { key: string; name: string; color: string; axis?: 0 | 1; type?: 'line' | 'bar' }

/** One chart over the vendor's quarterly ratios. Percent axes unless `plain`. */
function RatioChart({ b, lines, plain, right }: { b: BankBook; lines: Line[]; plain?: boolean; right?: string }) {
  const qs = b.ratios.map((r) => r.q)
  const fmt = (v: number) => (plain ? v.toFixed(1) : `${(v * 100).toFixed(1)}%`)
  const y = (i: number) => ({
    type: 'value',
    scale: true,
    position: i ? 'right' : 'left',
    splitLine: { show: !i, lineStyle: { color: C.rule } },
    axisLabel: { color: C.ink3, fontSize: 10, formatter: i && right === 'x' ? (v: number) => `${v.toFixed(1)}x` : fmt },
  })
  return (
    <EChart
      option={{
        grid: { left: 44, right: lines.some((l) => l.axis) ? 44 : 10, top: 24, bottom: 22 },
        legend: { top: 0, right: 4, textStyle: { color: C.ink2, fontSize: 10 }, itemHeight: 6, itemWidth: 12 },
        tooltip: {
          trigger: 'axis',
          valueFormatter: (v: number) => (v == null ? '–' : plain ? v.toFixed(2) : `${(v * 100).toFixed(2)}%`),
        },
        xAxis: { type: 'category', data: qs, axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } } },
        yAxis: lines.some((l) => l.axis) ? [y(0), y(1)] : [y(0)],
        series: lines.map((l) => ({
          name: l.name,
          type: l.type ?? 'line',
          yAxisIndex: l.axis ?? 0,
          showSymbol: false,
          connectNulls: true,
          barMaxWidth: 8,
          lineStyle: { width: 1.6 },
          color: l.color,
          data: b.ratios.map((r) => r[l.key]),
        })),
      }}
    />
  )
}

/** A frame around one bank-book view; handles loading and a non-bank symbol. */
function BankFrame({ title, size, sym, children, head }: { title: string; size: WidgetProps['size']; sym: string; children: (b: BankBook) => React.ReactNode; head?: React.ReactNode }) {
  const q = useBankBook(sym)
  const last = q.data?.ratios[q.data.ratios.length - 1]
  return (
    <Frame title={title} size={size} src={SRC(sym)} meta={q.meta} asOf={last?.q} head={head}>
      {gate(q, SRC(sym)) ?? (!q.data!.is_bank ? <NA why={`${sym} has no bank ratios in the cache`} /> : <div className='flex h-full min-h-[180px] flex-col'>{children(q.data!)}</div>)}
    </Frame>
  )
}

const lastOf = (b: BankBook, k: string) => {
  for (let i = b.ratios.length - 1; i >= 0; i--) if (b.ratios[i][k] != null) return { v: b.ratios[i][k] as number, q: b.ratios[i].q }
  return undefined
}
const P = (x: number | null | undefined, d = 2) => (x == null ? '–' : pct(x, d, false))
function Now({ b, items }: { b: BankBook; items: [string, string, ((v: number) => string)?][] }) {
  return (
    <div className='flex flex-wrap gap-x-3 px-3 pt-1.5 text-[11px] text-ink-2'>
      {items.map(([k, label, f]) => {
        const l = lastOf(b, k)
        return (
          <span key={k}>
            {label} <b className='text-ink'>{l ? (f ? f(l.v) : P(l.v)) : '–'}</b>
          </span>
        )
      })}
    </div>
  )
}

// ---------- 1. the money chain: where the money comes from and where it goes (latest quarter vs a year before)
export function BankChain({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <BankFrame title='The money chain' size={size} sym={sym}>
      {(b) => {
        const qs = b.balance.quarters
        const n = qs.length - 1
        const ago = n - 4
        const row = (c: string) => b.balance.rows.find((r) => r.code === c)
        const src: [string, string][] = [['bsb113', 'Customer deposits'], ['bsb112', 'Interbank borrowing'], ['bsb111', 'Government and SBV'], ['bsb116', 'Bonds and CDs issued'], ['bsa78', 'Equity']]
        const use: [string, string][] = [['bsb104', 'Customer loans (gross)'], ['bsb98', 'Interbank placements'], ['bsb106', 'Investment securities'], ['bsb99', 'Trading securities'], ['bsb97', 'At the SBV'], ['bsa2', 'Cash and gold'], ['bsb105', 'Loan-loss provisions']]
        const Tbl = ({ title, rows }: { title: string; rows: [string, string][] }) => (
          <>
            <tr>
              <td colSpan={3} className='px-3 pt-2 text-[10.5px] font-semibold tracking-wide text-ink-2 uppercase'>{title}</td>
            </tr>
            {rows.map(([c, l]) => {
              const r = row(c)
              return (
                <tr key={c} className='border-t border-desk-rule/50' title={r?.label}>
                  <td className={td}>{l}</td>
                  <td className={td}>{num(r?.values[n] ?? null)}</td>
                  <td className={cn(td, 'text-ink-3')}>{ago >= 0 ? num(r?.values[ago] ?? null) : '–'}</td>
                </tr>
              )
            })}
          </>
        )
        return (
          <div className='min-h-0 flex-1 overflow-auto'>
            <table className='w-full text-[11.5px]'>
              <thead>
                <tr>
                  <th className={th}>{t('VND bn')}</th>
                  <th className={th}>{qs[n]}</th>
                  <th className={th}>{ago >= 0 ? qs[ago] : ''}</th>
                </tr>
              </thead>
              <tbody>
                <Tbl title='Money in (funding)' rows={src} />
                <Tbl title='Money out (uses)' rows={use} />
                <Tbl title='Total' rows={[['bsa53', 'Total assets']]} />
              </tbody>
            </table>
          </div>
        )
      }}
    </BankFrame>
  )
}

// ---------- 2. the spread engine: what the bank earns on assets vs pays for money
export function BankSpread({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <BankFrame title='The spread (NIM)' size={size} sym={sym}>
      {(b) => (
        <>
          <Now b={b} items={[['netInterestMargin', 'NIM'], ['averageYieldOnEarningAssets', 'asset yield'], ['averageCostOfFinancing', 'cost of funds']]} />
          <div className='min-h-0 flex-1'>
            <RatioChart
              b={b}
              lines={[
                { key: 'averageYieldOnEarningAssets', name: 'yield on earning assets', color: C.up },
                { key: 'averageCostOfFinancing', name: 'cost of funds', color: C.down },
                { key: 'netInterestMargin', name: 'NIM', color: C.fn },
              ]}
            />
          </div>
        </>
      )}
    </BankFrame>
  )
}

// ---------- 3. upstream: SBV, policy and system liquidity; the bank's own room
type Board = {
  regime: string
  playbook: string
  state: Record<string, number | string>
  targets: { this_year: Record<string, number | null | Record<string, number>> }
  bank_proxies: { quarter: string; banks: number; loans_yoy: number; deposits_yoy: number; funding_cost: number; funding_cost_1y_ago: number; asset_yield: number; history: Record<string, { loans_yoy: number; deposits_yoy: number; funding_cost: number; asset_yield: number }> }
  sbv_next: Record<'6m', { regime: { ease: number; hold: number; tighten: number } }>
}
type Company = { fundamentals: { foreign_pct?: number; foreign_room?: number; shares?: number } }
export function BankUpstream({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const pb = useSource<Board>('mac.policy')
  const co = useSource<Company>('eq.des.company', { symbol: sym })
  const bb = useBankBook(sym)
  const B = pb.data
  const ytd = (B?.targets.this_year.ytd ?? {}) as Record<string, number>
  const hist = B ? Object.entries(B.bank_proxies.history) : []
  const own = new Map((bb.data?.ratios ?? []).map((r) => [r.q, r.averageCostOfFinancing]))
  const f = co.data?.fundamentals
  return (
    <Frame title='Upstream: SBV, policy, liquidity' size={size} src='invest policy board · invest company' meta={pb.meta}>
      {gate(pb, 'invest policy board') ?? (
        <div className='flex h-full min-h-[200px] flex-col text-[11.5px]'>
          <div className='grid grid-cols-2 gap-x-4 px-3 pt-1 text-[11px] leading-tight'>
            <Kv k='SBV' v={B!.regime} className='text-sym' />
            <Kv k='refi rate' v={`${B!.state.refi}%`} />
            <Kv k='credit target' v={B!.targets.this_year.credit_target != null ? `${B!.targets.this_year.credit_target}%` : '–'} />
            <Kv k='credit so far' v={ytd.credit_end_nov != null ? `${ytd.credit_end_nov}% (Nov)` : '–'} />
            <Kv k='SBV 6m ease/tighten' v={`${pct(B!.sbv_next['6m'].regime.ease, 0, false)} / ${pct(B!.sbv_next['6m'].regime.tighten, 0, false)}`} />
            <Kv k='system cost of funds' v={`${B!.bank_proxies.funding_cost}% (1y ${B!.bank_proxies.funding_cost_1y_ago}%)`} className='text-down' />
            <Kv k='foreign owned' v={f?.foreign_pct != null ? pct(f.foreign_pct, 1, false) : '–'} />
            <Kv k='foreign room' v={f?.foreign_room != null ? (f.foreign_room > 1 ? num(f.foreign_room) + ' sh' : pct(f.foreign_room, 1, false)) : '–'} className={(f?.foreign_room ?? 1) < 0.005 ? 'text-down' : ''} />
          </div>
          <div className='min-h-0 flex-1'>
            <EChart
              option={{
                grid: { left: 40, right: 36, top: 24, bottom: 22 },
                legend: { top: 0, right: 4, textStyle: { color: C.ink2, fontSize: 10 }, itemHeight: 6, itemWidth: 12 },
                tooltip: { trigger: 'axis', valueFormatter: (v: number) => (v == null ? '–' : `${v.toFixed(2)}%`) },
                xAxis: { type: 'category', data: hist.map(([q]) => q), axisLabel: { color: C.ink3, fontSize: 10 } },
                yAxis: [
                  { type: 'value', scale: true, splitLine: { lineStyle: { color: C.rule } }, axisLabel: { color: C.ink3, fontSize: 10, formatter: (v: number) => `${v}%` } },
                  { type: 'value', position: 'right', splitLine: { show: false }, axisLabel: { color: C.ink3, fontSize: 10, formatter: (v: number) => `${v}%` } },
                ],
                series: [
                  { name: `${B!.bank_proxies.banks} listed banks: funding cost`, type: 'line', showSymbol: false, color: C.ink2, data: hist.map(([, h]) => h.funding_cost) },
                  { name: `${sym} cost of funds`, type: 'line', showSymbol: false, color: C.down, data: hist.map(([q]) => (own.get(q) == null ? null : +((own.get(q) as number) * 100).toFixed(2))) },
                  { name: 'system loans y/y (right)', type: 'bar', yAxisIndex: 1, opacity: 0.5, barMaxWidth: 6, color: C.fn, data: hist.map(([, h]) => h.loans_yoy) },
                  { name: 'deposits y/y (right)', type: 'bar', yAxisIndex: 1, barMaxWidth: 6, color: C.up, data: hist.map(([, h]) => h.deposits_yoy) },
                ],
              }}
            />
          </div>
        </div>
      )}
    </Frame>
  )
}

// ---------- 4. funding and capacity: CASA, LDR, growth so far this year
export function BankFunding({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <BankFrame title='Funding and capacity' size={size} sym={sym}>
      {(b) => (
        <>
          <Now b={b} items={[['casaRatio', 'CASA'], ['ldrLoanDepositRatio', 'loans / deposits'], ['loansGrowth', 'loans YTD'], ['depositGrowth', 'deposits YTD']]} />
          <div className='min-h-0 flex-1'>
            <RatioChart
              b={b}
              lines={[
                { key: 'casaRatio', name: 'CASA', color: C.up },
                { key: 'ldrLoanDepositRatio', name: 'loans / deposits', color: C.sym, axis: 1 },
                { key: 'loansGrowth', name: 'loans YTD', color: C.fn, type: 'bar' },
                { key: 'depositGrowth', name: 'deposits YTD', color: C.series[4], type: 'bar' },
              ]}
            />
          </div>
        </>
      )}
    </BankFrame>
  )
}

// ---------- 5. asset quality: bad debt and the cushion
export function BankQuality({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <BankFrame title='Asset quality' size={size} sym={sym}>
      {(b) => (
        <>
          <Now b={b} items={[['npl', 'NPL'], ['provisionToOutstandingLoans', 'reserves / loans'], ['loansLossReservesToNPLs', 'cover', (v) => pct(v, 0, false)]]} />
          <div className='min-h-0 flex-1'>
            <RatioChart
              b={b}
              lines={[
                { key: 'npl', name: 'NPL', color: C.down },
                { key: 'provisionToOutstandingLoans', name: 'reserves / loans', color: C.sym },
                { key: 'loansLossReservesToNPLs', name: 'loan-loss cover (right)', color: C.up, axis: 1 },
              ]}
            />
          </div>
        </>
      )}
    </BankFrame>
  )
}

// ---------- 6. capital and returns
export function BankCapital({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <BankFrame title='Capital and returns' size={size} sym={sym}>
      {(b) => (
        <>
          <Now b={b} items={[['roe', 'ROE'], ['roa', 'ROA'], ['cir', 'cost / income'], ['totalEquityTotalAsset', 'equity / assets'], ['car', 'CAR']]} />
          <div className='min-h-0 flex-1'>
            <RatioChart
              b={b}
              lines={[
                { key: 'roe', name: 'ROE', color: C.up },
                { key: 'cir', name: 'cost / income', color: C.down },
                { key: 'totalEquityTotalAsset', name: 'equity / assets', color: C.fn },
                { key: 'car', name: 'CAR', color: C.sym },
              ]}
            />
          </div>
        </>
      )}
    </BankFrame>
  )
}

// ---------- 7. valuation history
export function BankValuation({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <BankFrame title='Valuation history' size={size} sym={sym}>
      {(b) => (
        <>
          <Now b={b} items={[['pb', 'PB', (v) => v.toFixed(2)], ['pe', 'PE', (v) => v.toFixed(1)]]} />
          <div className='min-h-0 flex-1'>
            <RatioChart
              b={b}
              plain
              right='x'
              lines={[
                { key: 'pb', name: 'PB (left)', color: C.fn },
                { key: 'pe', name: 'PE (right)', color: C.sym, axis: 1 },
              ]}
            />
          </div>
        </>
      )}
    </BankFrame>
  )
}

// ---------- 8. from interest to profit: the income lines by quarter
const IS_ROWS: [string, string][] = [
  ['isb27', 'Net interest income'],
  ['isb30', 'Net fees'],
  ['isb31', 'FX and gold'],
  ['isb36', 'Other income, net'],
  ['isb38', 'Operating income'],
  ['isb39', 'Operating costs'],
  ['isb40', 'Profit before provisions'],
  ['isb41', 'Credit-loss provisions'],
  ['isa16', 'Profit before tax'],
]
export function BankIncome({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <BankFrame title='From interest to profit' size={size} sym={sym}>
      {(b) => {
        const qs = b.income.quarters
        const idx = qs.map((_, i) => i).slice(-6)
        return (
          <div className='min-h-0 flex-1 overflow-auto'>
            <table className='w-full text-[11px]'>
              <thead>
                <tr>
                  <th className={th}>{t('VND bn')}</th>
                  {idx.map((i) => (
                    <th key={i} className={th}>{qs[i]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {IS_ROWS.map(([c, l]) => {
                  const r = b.income.rows.find((x) => x.code === c)
                  const strong = ['isb38', 'isb40', 'isa16'].includes(c)
                  return (
                    <tr key={c} className={cn('border-t border-desk-rule/50', strong && 'font-semibold')} title={r?.label}>
                      <td className={td}>{l}</td>
                      {idx.map((i) => {
                        const v = r?.values[i] ?? null
                        return (
                          <td key={i} className={cn(td, v != null && v < 0 && 'text-down')}>{num(v)}</td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      }}
    </BankFrame>
  )
}
