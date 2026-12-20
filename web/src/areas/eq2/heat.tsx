// EQ HEAT: one stock's heat (the heat × shock idea, inbox Q-20261220-07, exploratory). History: its heat vs the
// market and vs itself by month, price with the market's outside shocks, its record around each shock (MAP HEAT's
// stock panel). Today: its parts against the liquid universe, its rank in its sector, the market's heat. GET
// /api/heat and /api/heat/stock/SYM (server/scripts/heat_calc.py). Context only, not a signal.
import { Link } from '@tanstack/react-router'
import { Frame } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { t } from '@/lib/i18n'
import { HOT, NEEDLE, StockPanel, flowColor, heatColor, meetsBar, pp, useHeat, word } from '@/areas/map/heat'
import { pc } from '@/areas/map/kit'
import { gate, NA, symOf } from './common'

const SRC = 'scripts/heat_calc.py (exploratory)'

export function HeatHistory({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const h = useHeat()
  const g = gate(h, SRC)
  return (
    <Frame title='Heat history and shocks' size={size} src={`${SRC} · /api/heat/stock/${sym}`}
      head={<span className='text-[10.5px] text-[#e8a33d]'>{t('survivors only, exploratory: not a test')}</span>}>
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
  const fam = row.fam ?? {}
  const n = (v: number | null | undefined, d = 2) => (v == null ? '–' : v.toFixed(d))
  const ev = Object.fromEntries((d.stocks.families ?? []).map((f) => [f.key, f.evidence ?? '']))
  const families: { k: string; name: string; measures: [string, string][] }[] = [
    { k: 'price', name: 'A Price extension', measures: [['12-1 month return', pc(row.mom)], ['vs 200-day average', pc(row.stretch)], ['from 52-week high', pc(row.dd)]] },
    { k: 'crowd', name: 'B Money attention', measures: [['traded value 20 / 250', n(row.crowd)], ['5 / 20', n(row.accel)]] },
    { k: 'footprint', name: 'C Footprints', measures: [['footprint days, 60 sessions', String(row.fp60 ?? '–')], ['ceiling closes, 20 sessions', String(row.ceil20 ?? '–')]] },
  ]
  const V = row.V, Fr = row.F, cx = row.ctx
  const pct = (v: number | null | undefined) => (v == null ? '–' : `${Math.round(v * 100)}%`)
  const Bar = ({ p, color }: { p: number | null | undefined; color: string }) => (
    <div className='relative my-0.5 h-1.5 rounded-full bg-[#1a1e26]'>{p != null && <div className='absolute inset-y-0 left-0 rounded-full' style={{ width: `${p * 100}%`, background: color }} />}</div>
  )
  const Axis = ({ title, sub, p, color, children, dashed }: { title: string; sub: string; p?: number | null; color?: string; children: React.ReactNode; dashed?: boolean }) => (
    <div className={`rounded border px-1.5 py-1 ${dashed ? 'border-dashed border-desk-rule' : 'border-desk-rule/60'}`}>
      <div className='flex items-baseline gap-1'><span className='flex-none whitespace-nowrap font-semibold text-ink'>{t(title)}</span><span className='truncate text-[10px] text-ink-3'>{t(sub)}</span>
        {p !== undefined && <span className='ml-auto w-9 flex-none text-right font-mono' style={{ color }}>{pp(p)}</span>}</div>
      {p !== undefined && <Bar p={p} color={color ?? '#8b919c'} />}
      <div className='flex flex-wrap gap-x-3 text-[10.5px]'>{children}</div>
    </div>
  )
  const M = ({ k, v, c }: { k: string; v: string; c?: string }) => <span><span className='text-ink-3'>{t(k)}</span> <span className='font-mono text-ink-2' style={{ color: c }}>{v}</span></span>

  return (
    <Frame title='Heat today' size={size} src={SRC} asOf={d.stocks.as_of} head={<span className='text-[10.5px] text-ink-3'>{d.stocks.framework}</span>}>
      <div className='flex h-full flex-col gap-2 overflow-auto p-2 text-[11.5px]'>
        <div className='flex items-end gap-3'>
          <div>
            <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t('H heat vs all liquid stocks')}</div>
            <div className='text-[26px] font-semibold leading-none' style={{ color: heatColor(row.heat) }}>{pp(row.heat)}</div>
            <div className='text-ink-2'>{t(word(row.heat))}</div>
          </div>
          <div className='ml-auto text-right'>
            <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t('in its sector')}</div>
            <div className='text-[17px] font-semibold'>{rank} / {peers.length}</div>
            <div className='text-ink-3'>{t(row.sector)}</div>
          </div>
        </div>
        <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t('H: three families, each ranked against all liquid stocks, equal weights')}</div>
        {families.map((fm) => {
          const p = fam[fm.k]
          return (
            <div key={fm.k} title={ev[fm.k]} className='rounded border border-desk-rule/50 px-1.5 py-1'>
              <div className='flex items-baseline gap-1'><span className='flex-none whitespace-nowrap font-semibold text-ink'>{t(fm.name)}</span><span className='truncate text-[10px] text-ink-3'>{t(ev[fm.k] ?? '')}</span>
                <span className='ml-auto w-9 flex-none text-right font-mono' style={{ color: heatColor(p) }}>{pp(p)}</span></div>
              <Bar p={p} color={heatColor(p)} />
              <div className='flex flex-wrap gap-x-3 text-[10.5px]'>{fm.measures.map(([k, v]) => <M key={k} k={k} v={v} />)}</div>
            </div>
          )
        })}
        <Downside d={d} h={row.heat} />
        <div className='pt-1 text-[10px] uppercase tracking-wide text-ink-3'>{t('separate axes, never blended into H')}</div>
        <Axis title='V Price paid' sub={V?.bank ? 'vs its own 5 years; banks PB only' : 'vs its own 5 years (expensive = high)'} p={V?.v ?? null} color='#b48ead'>
          <M k='PB percentile' v={pp(V?.pb_own)} />{!V?.bank && <M k='PE percentile' v={pp(V?.pe_own)} />}<M k='implied growth' v={t('gap')} />
        </Axis>
        <Axis title='F Fragility' sub='who could be forced to sell; rank vs liquid stocks' p={Fr?.f ?? null} color='#e8a33d'>
          <M k='foreign incl. ETF share' v={pct(Fr?.foreign_share)} /><M k='room used' v={pct(Fr?.room_used)} /><M k='floor-lock days, 2 years' v={String(Fr?.locks2y ?? '–')} />
          <M k='margin list' v={t(Fr?.margin_list ?? 'unknown')} /><M k='fund clusters, days to clear' v={t('gap')} />
        </Axis>
        <Axis title='Context' sub='shown, not scored' dashed>
          <M k='news, 14 days' v={String(cx?.news14 ?? '–')} /><M k='filings' v={String(cx?.filings14 ?? '–')} />
          <M k='foreign net, 20 sessions' v={pc(cx?.f20)} c={flowColor(cx?.f20)} /><M k='60 sessions' v={pc(cx?.f60)} c={flowColor(cx?.f60)} />
          <span className='w-full text-[10px] text-ink-3'>{t('feed since')} {d.stocks.feed_from ?? '–'}; {t('foreign flow sign is ambiguous')}</span>
        </Axis>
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

/** The heat as a downside line (FRAMEWORK §0, §5 4a): if a needle comes, how hard names in this H tercile were hit. */
function Downside({ d, h }: { d: NonNullable<ReturnType<typeof useHeat>['data']>; h: number }) {
  const im = d.stock_impact
  if (!im) return null
  const tn = h >= 2 / 3 ? 'hot' : h <= 1 / 3 ? 'cold' : 'mid'
  const key = (m: string) => `${tn}_${m}` as 'hot_dd60'
  return (
    <div className='rounded border border-[#ef5350]/40 bg-[#ef5350]/5 px-1.5 py-1 text-[10.5px]'>
      <div className='flex items-baseline gap-1'><span className='flex-none whitespace-nowrap font-semibold text-ink'>{t('If a needle comes')}</span>
        <span className='truncate text-[10px] text-ink-3'>{t('names in this H tercile')} ({t(tn)}) {t('vs VNINDEX; survivors only, exploratory; not a buy or sell cue')}</span></div>
      <table className='mt-0.5 w-full'>
        <thead className='text-ink-3'><tr><th className='text-left font-normal'>{t('needle')}</th><th className='text-right font-normal'>n</th><th className='text-right font-normal'>{t('this tercile, max drop 60s')}</th><th className='text-right font-normal'>{t('hot / cold')}</th><th className='text-right font-normal'>IC (t)</th><th className='text-right font-normal'>{t('back by 120s')}</th></tr></thead>
        <tbody>
          {im.order.map((k) => {
            const x = im.types[k]
            if (!x || !x.n) return null
            const ok = meetsBar(x)
            return (
              <tr key={k} className={k === 'all' ? 'border-t border-desk-rule/60 text-ink-2' : ''}>
                <td className='text-ink-2'>{t(NEEDLE[k] ?? x.name)}{ok && <span className='ml-1 rounded bg-[#e8a33d]/20 px-1 text-[9px] text-[#e8a33d]' title={t('IC < 0, t <= -2, same sign in both halves, >= 8 events: meets the bar on survivors; still exploratory')}>{t('bar met')}</span>}</td>
                <td className='text-right font-mono text-ink-3'>{x.n}</td>
                <td className='text-right font-mono' style={{ color: (x[key('dd60')] ?? 0) <= -0.1 ? '#ef5350' : undefined }}>{pc(x[key('dd60')])}</td>
                <td className='text-right font-mono'><span style={{ color: HOT }}>{pc(x.hot_dd60, 0)}</span> / <span className='text-[#4c8dff]'>{pc(x.cold_dd60, 0)}</span></td>
                <td className='text-right font-mono' style={{ color: ok ? '#e8a33d' : undefined }}>{x.ic_dd60 == null ? '–' : `${x.ic_dd60.toFixed(2)} (${x.t_dd60 ?? '–'})`}</td>
                <td className='text-right font-mono'>{x[key('rec') as 'hot_rec'] == null ? '–' : `${Math.round((x[key('rec') as 'hot_rec'] ?? 0) * 100)}%`}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className='pt-0.5 text-[10px] text-ink-3'>{t('IC = rank correlation of H with the drop, per event, averaged; below 0 means hotter names fell deeper. Sector and company needles: not measured yet.')}</div>
    </div>
  )
}
