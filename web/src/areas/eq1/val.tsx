// EQ VAL: P/E and P/B, 5 years · What the price assumes · Scenarios · Peers (DesPeers is shared with DES).
import { useMemo } from 'react'
import { useVault } from '@/data/api'
import { axis, C, EChart } from '@/widgets/charts'
import { Frame, Kv, Loading, td, th } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { cellNum, Md, mdTable, NotAvailable, num, pc, sc, section, symOf, useOr, useThesis, vnd, type P } from './lib'
import { t as tr } from '@/lib/i18n'

export function ValMultiples({ size, params }: P) {
  const sym = symOf(params)
  const fin = useVault(`companies/${sym}/${sym} Financials.md`)
  const val = useVault(`companies/${sym}/${sym} Valuation.md`)
  const tb = mdTable(section(fin.data, 'Ratio history'))
  const range = section(val.data, 'Multiples vs own 5-year history')
  const option = useMemo(() => {
    if (!tb) return undefined
    const row = (name: string) => tb.rows.find((r) => r[0] === name)
    const pe = row('PE')
    const pb = row('PB')
    if (!pe && !pb) return undefined
    return {
      legend: { top: 0, right: 8, textStyle: { color: C.ink2, fontSize: 10 } },
      grid: { left: 36, right: 36, top: 24, bottom: 24 },
      tooltip: { trigger: 'axis' },
      xAxis: axis.x(tb.head.slice(1)),
      yAxis: [axis.y(), { ...axis.y(), splitLine: { show: false } }],
      series: [
        pe && { name: 'PE', type: 'line', data: pe.slice(1).map(cellNum), itemStyle: { color: C.fn } },
        pb && { name: 'PB', type: 'line', yAxisIndex: 1, data: pb.slice(1).map(cellNum), itemStyle: { color: C.sym } },
      ].filter(Boolean),
    }
  }, [tb])
  const src = `knowledge/companies/${sym}/${sym} Financials.md (ratio history), Valuation.md (5-year range)`
  return (
    <Frame title='P/E and P/B' size={size} src={src} head={<span className='text-[11px] text-ink-3'>8 quarters TTM · 5-year range below</span>}>
      {fin.isLoading || val.isLoading ? (
        <Loading what='vault notes' />
      ) : (
        <div className='flex h-full flex-col'>
          {option ? (
            <div className='min-h-[130px] flex-1'>
              <EChart option={option} />
            </div>
          ) : (
            <NotAvailable why={`no ratio history in the ${sym} Financials note; a 5-year daily PE series has no read-only command`} />
          )}
          {range && <Md text={range} className='md px-3 pb-1' />}
        </div>
      )}
    </Frame>
  )
}

type Implied = {
  symbol: string
  price: number
  eps_ttm: number | null
  pe_now: number | null
  pe_median_5y: number | null
  required_return: number
  years: number
  implied_eps_cagr_by_exit_pe: Record<string, number | null>
  trailing_np_growth: number | null
  read: string
}

export function ValImplied({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Implied>('eq.val.implied', 'invest implied', { symbol: sym })
  const val = useVault(`companies/${sym}/${sym} Valuation.md`)
  const lenses = section(val.data, 'EV from every viewpoint')
  if (!d) return <Frame title='What the price assumes' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='What the price assumes' size={size} src={`${src}; Valuation.md lenses`} meta={meta}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        <div className='text-ink-2'>{d.read} ({pc(d.required_return, 0, false)} a year, {d.years} years).</div>
        <div className='my-1 flex gap-4'>
          <Kv k='Price' v={vnd(d.price)} />
          <Kv k='EPS TTM' v={vnd(d.eps_ttm)} />
          <Kv k='PE now / 5y median' v={`${num(d.pe_now, 1)} / ${num(d.pe_median_5y, 1)}`} />
        </div>
        <table className='text-[11.5px]'>
          <thead>
            <tr>
              <th className={th}>{tr('Exit PE')}</th>
              {Object.keys(d.implied_eps_cagr_by_exit_pe).map((k) => (
                <th key={k} className={th}>{tr(k)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className='border-t border-desk-rule/60'>
              <td className={td}>EPS growth / yr</td>
              {Object.entries(d.implied_eps_cagr_by_exit_pe).map(([k, v]) => (
                <td key={k} className={cn(td, sc(v))}>{pc(v)}</td>
              ))}
            </tr>
          </tbody>
        </table>
        <Kv k='Trailing profit growth' v={pc(d.trailing_np_growth)} className={sc(d.trailing_np_growth)} />
      </div>
      {lenses && (
        <div className='border-t border-desk-rule'>
          <Md text={lenses} />
        </div>
      )}
    </Frame>
  )
}

export function ValScenarios({ size, params }: P) {
  const sym = symOf(params)
  const t = useThesis(sym)
  const src = t.id ? `invest thesis eval ${t.id}` : 'invest thesis list'
  if (t.listLoading || t.isLoading) return <Frame title='Scenarios' size={size} src={src}><Loading what={src} /></Frame>
  if (!t.id) return <Frame title='Scenarios' size={size} src={src}><NotAvailable why={`no active thesis on ${sym}, so no priced scenarios (/stock-research ${sym})`} /></Frame>
  if (!t.d) return <Frame title='Scenarios' size={size} src={src}><div className='p-3 text-down'>{String(t.error ?? 'no data')}</div></Frame>
  const e = t.d.now.ev
  const sc0 = Object.fromEntries(t.d.thesis.scenarios.map((s) => [s.name, s]))
  const oa = t.d.now.odds_anchor
  return (
    <Frame title={`Scenarios · ${t.id}`} size={size} src={src} meta={t.meta} asOf={`at ${vnd(t.d.now.price)}`}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr>
            <th className={th}>{tr('Scenario')}</th>
            <th className={th}>{tr('p')}</th>
            <th className={th}>EPS</th>
            <th className={th}>PE</th>
            <th className={th}>DPS</th>
            <th className={th}>{tr('Target')}</th>
            <th className={th}>{tr('Return')}</th>
          </tr>
        </thead>
        <tbody>
          {e.rows.map((r) => (
            <tr key={r.name} className='border-t border-desk-rule/60' title={r.note}>
              <td className={td}>{r.name}</td>
              <td className={td}>{pc(r.p, 0, false)}</td>
              <td className={td}>{vnd(sc0[r.name]?.eps)}</td>
              <td className={td}>{num(sc0[r.name]?.pe, 1)}</td>
              <td className={td}>{vnd(sc0[r.name]?.dps)}</td>
              <td className={td}>{vnd(r.target)}</td>
              <td className={cn(td, sc(r.return))}>{pc(r.return)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='grid grid-cols-2 gap-x-4 px-3 py-1'>
        <Kv k='EV (annual)' v={`${pc(e.ev_return)} (${pc(e.ev_annual)})`} className={sc(e.ev_return)} />
        <Kv k='Over cash' v={pc(e.excess_vs_cash)} className={sc(e.excess_vs_cash)} />
        <Kv k='P(loss)' v={pc(e.p_loss, 0, false)} />
        <Kv k='Worst / best' v={`${pc(e.downside)} / ${pc(e.upside)}`} />
        <Kv k='Reward / risk' v={num(e.reward_risk, 2)} />
        <Kv k='Kelly' v={num(e.kelly, 2)} />
        {oa && <Kv k='P(up) thesis vs base' v={`${pc(oa.p_up_thesis, 0, false)} vs ${pc(oa.base_hit, 0, false)} (n_eff ${oa.base_n_eff})`} />}
      </div>
      <div className='px-3 pb-2 text-[11.5px] text-sym'>{e.verdict}</div>
    </Frame>
  )
}
