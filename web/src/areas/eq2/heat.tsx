// EQ HEAT: one stock's heat (the heat × shock idea, inbox Q-20261220-07, exploratory). History: its heat vs the
// market and vs itself by month, price with the market's outside shocks, its record around each shock (MAP HEAT's
// stock panel). Today: its parts against the liquid universe, its rank in its sector, the market's heat. GET
// /api/heat and /api/heat/stock/SYM (server/scripts/heat_calc.py). Context only, not a signal.
import { Link } from '@tanstack/react-router'
import { Frame } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { t } from '@/lib/i18n'
import { HOT, StockPanel, heatColor, pp, useHeat, word } from '@/areas/map/heat'
import { pc } from '@/areas/map/kit'
import { gate, NA, symOf } from './common'

const SRC = 'scripts/heat_calc.py (exploratory)'

export function HeatHistory({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const h = useHeat()
  const g = gate(h, SRC)
  return (
    <Frame title='Heat history and shocks' size={size} src={`${SRC} · /api/heat/stock/${sym}`}
      head={<span className='text-[10.5px] text-[#e8a33d]'>{t('exploratory, context only')}</span>}>
      {g ?? (h.data ? <div className='h-full overflow-auto'><StockPanel sym={sym} shocks={h.data.shocks} now={h.data.stocks.rows.find((r) => r.sym === sym)} tall /></div> : null)}
    </Frame>
  )
}

export function HeatToday({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const h = useHeat()
  const g = gate(h, SRC)
  const d = h.data
  const row = d?.stocks.rows.find((r) => r.sym === sym)
  if (g || !d || !row) {
    return <Frame title='Heat today' size={size} src={SRC}>{g ?? <NA why={`${sym} is not in today's liquid universe (>= 1bn VND/day)`} />}</Frame>
  }
  const peers = d.stocks.rows.filter((r) => r.sector === row.sector).sort((a, b) => b.heat - a.heat)
  const rank = peers.findIndex((r) => r.sym === sym) + 1
  const mkt = d.months.at(-1)!
  const parts: [string, string, number | undefined, string][] = [
    ['Price momentum', '12-month return', row.p.mom, pc(row.mom)],
    ['Stretch', 'vs its 200-day average', row.p.stretch, pc(row.stretch)],
    ['Crowd', '20 / 250-session traded value', row.p.crowd, row.crowd?.toFixed(2)],
  ]
  return (
    <Frame title='Heat today' size={size} src={SRC} asOf={d.stocks.as_of}>
      <div className='flex h-full flex-col gap-2 overflow-auto p-2 text-[11.5px]'>
        <div className='flex items-end gap-3'>
          <div>
            <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t('vs all liquid stocks')}</div>
            <div className='text-[26px] font-semibold leading-none' style={{ color: heatColor(row.heat) }}>{pp(row.heat)}</div>
            <div className='text-ink-2'>{t(word(row.heat))}</div>
          </div>
          <div className='ml-auto text-right'>
            <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t('in its sector')}</div>
            <div className='text-[17px] font-semibold'>{rank} / {peers.length}</div>
            <div className='text-ink-3'>{t(row.sector)}</div>
          </div>
        </div>
        {parts.map(([name, what, p, raw]) => (
          <div key={name} title={t(what)}>
            <div className='flex items-baseline gap-1'><span className='text-ink'>{t(name)}</span><span className='text-[10px] text-ink-3'>{t(what)}</span>
              <span className='ml-auto font-mono text-ink-2'>{raw}</span><span className='w-9 text-right font-mono' style={{ color: heatColor(p) }}>{pp(p)}</span></div>
            <div className='relative h-1.5 rounded-full bg-[#1a1e26]'>{p != null && <div className='absolute inset-y-0 left-0 rounded-full' style={{ width: `${p * 100}%`, background: heatColor(p) }} />}</div>
          </div>
        ))}
        <div className='grid grid-cols-3 gap-1 border-y border-desk-rule py-1 text-center'>
          <div><div className='font-mono'>{pc(row.dd)}</div><div className='text-[9.5px] text-ink-3'>{t('from 52-week high')}</div></div>
          <div><div className='font-mono'>{pc(row.d20)}</div><div className='text-[9.5px] text-ink-3'>{t('20 sessions')}</div></div>
          <div><div className='font-mono'>{row.adv_bn}</div><div className='text-[9.5px] text-ink-3'>{t('bn VND/day')}</div></div>
        </div>
        <div>
          <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t('sector peers by heat')}</div>
          <div className='mt-1 flex flex-wrap gap-[3px]'>
            {peers.map((r) => (
              <Link key={r.sym} to='/EQ/$fn/$sym' params={{ fn: 'HEAT', sym: r.sym }} title={`${r.sym} ${pp(r.heat)}`}
                className='grid h-5 w-[42px] place-items-center rounded-sm font-mono text-[9.5px] font-semibold text-white/90 hover:scale-110'
                style={{ background: heatColor(r.heat), outline: r.sym === sym ? '2px solid #e8a33d' : undefined }}>{r.sym}</Link>
            ))}
          </div>
        </div>
        <div className='rounded border border-desk-rule px-2 py-1'>
          <div className='flex items-baseline gap-2'><span className='text-ink-3'>{t('Market heat')}</span>
            <span className='font-semibold' style={{ color: heatColor(mkt.heat3) }}>{t(word(mkt.heat3))} {pp(mkt.heat3)}</span>
            {mkt.shocks.length > 0 && <span className='ml-auto text-[#e8a33d]'>{mkt.shocks.length}/4 {t('shock lines crossed')}</span>}</div>
          <div className='text-[10.5px] text-ink-2'>{t('Across liquid stocks, the hottest third normally beat the coldest by')} <span style={{ color: HOT }}>{pc(d.stock_split.baseline_spread)}</span> {t('over 6 months; around shocks the gap was mixed.')}</div>
          <Link to='/$area/$fn' params={{ area: 'MAP', fn: 'HEAT' }} className='text-[10.5px] text-[#4c8dff] hover:underline'>{t('MAP HEAT: the market thermometer and shocks')} →</Link>
        </div>
      </div>
    </Frame>
  )
}
