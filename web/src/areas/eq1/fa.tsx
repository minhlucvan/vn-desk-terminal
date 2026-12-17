// EQ FA: Financial summary · Revenue by quarter · Reading note · Cash flow, 12 months · Balance sheet · Priced in.
import { useMemo } from 'react'
import { useVault } from '@/data/api'
import { axis, C, EChart } from '@/widgets/charts'
import { Frame, Kv, Loading, td, th } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { bn, cellNum, mdTable, NotAvailable, num, pc, sc, section, symOf, useOr, useThesis, VaultSection, vnd, type Company, type P } from './lib'
import { t as tr } from '@/lib/i18n'

export function FaSummary({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  if (!d) return <Frame title='Financial summary' size={size} src={src}>{gate}</Frame>
  const f = d.fundamentals as Record<string, number>
  const b = d.balance as Record<string, number>
  const bank = Boolean(d.fundamentals.bank)
  const rows: [string, string, string?][] = [
    ['Profit TTM', bn(f.np_ttm)],
    ['Profit growth TTM / last Q', `${pc(f.np_growth_ttm)} / ${pc(f.np_growth_q)}`, sc(f.np_growth_ttm)],
    ['Revenue growth TTM', pc(f.rev_growth_ttm), sc(f.rev_growth_ttm)],
    ['EPS TTM', vnd(d.market_implied.eps_ttm)],
    ['Gross / net margin', `${pc(f.grossMargin, 1, false)} / ${pc(f.afterTaxProfitMargin, 1, false)}`],
    ['ROE / ROA / ROIC', `${pc(f.roe, 1, false)} / ${pc(f.roa, 1, false)} / ${pc(f.roic, 1, false)}`],
    ['CFO / profit (TTM)', num(b.cfo_to_np, 2)],
    ['Interest cover', num(b.interest_cover, 1)],
  ]
  if (bank) rows.push(['NPL / NIM / CASA', `${pc(f.npl, 2, false)} / ${pc(f.netInterestMargin, 2, false)} / ${pc(f.casaRatio, 1, false)}`])
  return (
    <Frame title='Financial summary' size={size} src={src} meta={meta} asOf={String(d.fundamentals.ratio_period ?? '')}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        {rows.map(([k, v, c]) => (
          <Kv key={k} k={k} v={v} className={c} />
        ))}
      </div>
    </Frame>
  )
}

/** Quarterly lines from the dossier's auto table (written by `invest vault build` from the fundamentals cache). */
export function FaQuarters({ size, params }: P) {
  const sym = symOf(params)
  const path = `companies/${sym}/${sym} Financials.md`
  const q = useVault(path)
  const src = `knowledge/${path} · Income statement, last 8 quarters`
  const tb = mdTable(section(q.data, 'Income statement — last 8 quarters'))
  const option = useMemo(() => {
    if (!tb) return undefined
    const qs = tb.head.slice(1)
    const pick = (code: string) => tb.rows.find((r) => r[0].includes(`\`${code}\``))
    const sales = pick('isa3')
    const parent = pick('isa22')
    const series = [
      sales && { name: 'Net sales', type: 'bar', data: sales.slice(1).map(cellNum), itemStyle: { color: C.fn } },
      parent && { name: 'Profit to parent', type: 'bar', data: parent.slice(1).map(cellNum), itemStyle: { color: C.up } },
    ].filter(Boolean)
    return {
      legend: { top: 0, right: 8, textStyle: { color: C.ink2, fontSize: 10 } },
      grid: { left: 52, right: 12, top: 24, bottom: 24 },
      tooltip: { trigger: 'axis' },
      xAxis: axis.x(qs),
      yAxis: { ...axis.y((v: number) => v.toLocaleString('en-US')), scale: false, name: 'VND bn', nameTextStyle: { color: C.ink3, fontSize: 10 } },
      series,
    }
  }, [tb])
  return (
    <Frame title='Revenue by quarter' size={size} src={src}>
      {q.isLoading ? (
        <Loading what={path} />
      ) : !option ? (
        <NotAvailable why={`no quarterly income table in the ${sym} Financials note (invest vault build ${sym})`} />
      ) : (
        <div className={size === 'L' ? 'h-full min-h-[160px]' : 'h-[180px]'}>
          <EChart option={option} />
        </div>
      )}
    </Frame>
  )
}

export function FaNote({ size, params }: P) {
  const sym = symOf(params)
  return <VaultSection title='Reading note' size={size} sym={sym} page='Financials' heading={['Reading the accounts', 'Balance-sheet health']} />
}

type Cash = {
  structure: { unit: string; quarters: Record<string, Record<string, number>>; ttm: Record<string, number> }
  projection: {
    months: number
    unit: string
    assumptions: { growth: number; growth_source: string; capex_scale: number; payout: number }
    now: Record<string, number>
    next: Record<string, number>
  }
}

export function FaCash({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Cash>('eq.fa.cashflow', 'invest cashflow', { symbol: sym })
  if (!d) return <Frame title='Cash flow, 12 months' size={size} src={src}>{gate}</Frame>
  const p = d.projection
  const t = d.structure.ttm
  // Banks get no cash-flow projection from the desk, only a note (project NII and provisions instead).
  if (!p?.next) return <Frame title='Cash flow, 12 months' size={size} src={src} meta={meta}><div className='p-3 text-[12px] text-ink-3'>{(p as { note?: string } | undefined)?.note ?? 'No projection for this company.'}</div></Frame>
  const keys = Object.keys(p.next)
  return (
    <Frame title='Cash flow, 12 months' size={size} src={src} meta={meta}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr>
            <th className={th}>{tr('VND bn')}</th>
            <th className={th}>{tr('Last 12m')}</th>
            <th className={th}>{tr('Next 12m (proj.)')}</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => {
            const last = k === 'np' ? p.now.np_ttm : k === 'cfo' ? t.CFO : k === 'capex' ? t.capex : k === 'dividends' ? t['dividends paid'] : k === 'cash_end' ? p.now.cash : undefined
            const pctRow = k.includes('yield')
            return (
              <tr key={k} className='border-t border-desk-rule/60'>
                <td className={td}>{k.replace(/_/g, ' ')}</td>
                <td className={td}>{last == null ? '' : num(last, 0)}</td>
                <td className={cn(td, sc(p.next[k]))}>{pctRow ? pc(p.next[k]) : num(p.next[k], 0)}</td>
              </tr>
            )
          })}
          <tr className='border-t border-desk-rule/60'>
            <td className={td}>net change in cash</td>
            <td className={cn(td, sc(t['net change in cash']))}>{num(t['net change in cash'], 0)}</td>
            <td className={td} />
          </tr>
        </tbody>
      </table>
      <div className='px-3 py-1 text-[11px] text-ink-3'>
        Assumes profit growth {pc(p.assumptions.growth)} ({p.assumptions.growth_source}), capex ×{p.assumptions.capex_scale}, payout {pc(p.assumptions.payout, 0, false)}. Debt now{' '}
        {num(p.now.debt, 0)} bn.
      </div>
    </Frame>
  )
}

export function FaBalance({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  if (!d) return <Frame title='Balance sheet' size={size} src={src}>{gate}</Frame>
  const b = d.balance as Record<string, number>
  const flags = (d.balance.flags as string[] | undefined) ?? []
  return (
    <Frame title='Balance sheet' size={size} src={src} meta={meta} asOf={String(d.balance.period ?? '')}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        <Kv k='Total assets' v={bn(b.total_assets)} />
        <Kv k='Equity' v={bn(b.equity)} />
        <Kv k='Cash + short-term investments' v={bn(b.cash_and_st_inv)} />
        <Kv k='Debt' v={bn(b.debt)} />
        <Kv k='Net cash' v={bn(b.net_cash)} className={sc(b.net_cash)} />
        <Kv k='Net debt / equity' v={num(b.net_debt_to_equity, 2)} />
        <Kv k='Current ratio' v={num(b.current_ratio, 2)} />
        <Kv k='Receivables growth − revenue' v={pc(b.receivables_growth_minus_rev)} className={sc(-b.receivables_growth_minus_rev)} />
        <Kv k='Inventory growth − revenue' v={pc(b.inventory_growth_minus_rev)} className={sc(-b.inventory_growth_minus_rev)} />
        <Kv k='Share count change, 1y' v={pc(b.share_count_change_1y)} />
        {flags.map((x) => (
          <div key={x} className='text-down'>▲ {x}</div>
        ))}
      </div>
    </Frame>
  )
}

export function FaPriced({ size, params }: P) {
  const sym = symOf(params)
  const co = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  const t = useThesis(sym)
  const m = co.d?.market_implied
  const rs = t.d?.now.return_split
  return (
    <Frame title='Priced in' size={size} src={`${co.src}${t.id ? `, invest thesis eval ${t.id}` : ''}`} meta={co.meta}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        {co.gate}
        {m && (
          <>
            <Kv k='EPS TTM' v={vnd(m.eps_ttm)} />
            <Kv k='Exit PE (own 5y median)' v={num(m.exit_pe_5y_median, 1)} />
            <Kv k='Price implies EPS growth, 3y' v={pc(m.implied_eps_cagr_3y)} className={sc(m.implied_eps_cagr_3y)} />
            <Kv k='Trailing profit growth' v={pc(Number(co.d?.fundamentals.np_growth_ttm))} />
          </>
        )}
        {rs ? (
          <div className='mt-1 border-t border-desk-rule pt-1'>
            <div className='text-[11px] text-ink-3'>Where the thesis return comes from ({t.id}), driver: {rs.driver}</div>
            <Kv k='Cash yield' v={pc(rs.yield)} />
            <Kv k='Growth' v={pc(rs.growth)} className={sc(rs.growth)} />
            <Kv k='Re-rating' v={pc(rs.rerating)} className={sc(rs.rerating)} />
            <Kv k='Total (before costs)' v={pc(rs.total)} className={sc(rs.total)} />
          </div>
        ) : (
          !t.listLoading && !t.id && <div className='mt-1 text-ink-3'>No active thesis: no return split.</div>
        )}
      </div>
    </Frame>
  )
}
