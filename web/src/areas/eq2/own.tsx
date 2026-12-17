// EQ OWN: who holds the stock. The holders library's read paths (`invest holders who|stress`) fetch the VN30
// basket from the web, so this screen reads the vault page `SYM Holders` that the research loop writes from
// `invest holders who SYM`, plus the holder and foreign measures of `invest risk stocks --sym`.
import { useState } from 'react'
import { useSource } from '@/data/api'
import { Frame, Kv, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { gate, Md, NA, num, pct0, sections, symOf, useNote } from './common'
import type { RiskCard } from './risk'
import { t } from '@/lib/i18n'

const HOLDERS_SRC = 'vault: SYM Holders (from invest holders who)'

function useHolders(sym: string) {
  const q = useNote(sym, 'Holders')
  const md = q.data ?? ''
  const lines = md.split('\n')
  const updated = lines.find((l) => l.startsWith('Updated '))
  const asOf = updated?.match(/Updated (\d{4}-\d{2}-\d{2})/)?.[1]
  const foreign = lines.find((l) => l.startsWith('Foreign own'))
  const byKind = lines.find((l) => l.startsWith('By kind'))
  const table = lines.filter((l) => l.startsWith('|'))
  const etf = lines.find((l) => l.startsWith('ETFs (estimated)'))
  const hand = sections(md)['Notes (hand)']?.trim()
  return { q, asOf, foreign, byKind, table, etf, hand }
}

export function OwnHolders({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const h = useHolders(sym)
  const [stale, setStale] = useState(false)
  const g = gate(h.q, `${sym} Holders`)
  const src = HOLDERS_SRC.replace('SYM', sym)
  if (h.q.error) return <Frame title='Largest holders' size={size} src={src}><NA why={`no holders page for ${sym} in the vault (the research loop writes it with invest holders vault)`} /></Frame>
  if (g) return <Frame title='Largest holders' size={size} src={src}>{g}</Frame>
  const rows = h.table.slice(2).filter((l) => stale || !l.includes('(stale)'))
  const hidden = h.table.length - 2 - rows.length
  return (
    <Frame
      title='Largest holders'
      size={size}
      src={src}
      asOf={h.asOf}
      head={
        <label className='flex items-center gap-1 text-[11px] text-ink-2'>
          <input type='checkbox' checked={stale} onChange={(e) => setStale(e.target.checked)} /> stale rows
        </label>
      }
    >
      {h.byKind && <div className='px-3 pt-2 text-[11.5px] text-ink-2'>{h.byKind} (disclosed, not stale)</div>}
      {h.table.length > 2 ? (
        <Md text={[h.table[0], h.table[1], ...rows].join('\n')} />
      ) : (
        <NA why='no disclosed holders on the page' />
      )}
      {!stale && hidden > 0 && <div className='px-3 pb-2 text-[11px] text-ink-3'>{hidden} stale rows hidden (disclosures older than the registry's cut-off).</div>}
      {h.hand && <Md text={'**Notes (hand)**\n\n' + h.hand} />}
    </Frame>
  )
}

export function OwnRoom({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const h = useHolders(sym)
  const r = useSource<RiskCard | null>('eq.risk.card', { symbol: sym })
  const ms = (r.data?.metrics ?? []).filter((m) => m.dim === 'foreign' || m.dim === 'holders' || m.dim === 'state')
  return (
    <Frame title='Foreign room' size={size} src={`invest risk stocks --sym ${sym}, ${HOLDERS_SRC.replace('SYM', sym)}`} meta={r.meta} asOf={h.asOf}>
      <div className='px-3 py-2'>
        {h.foreign ? <div className='pb-2 text-[12px]'>{h.foreign}</div> : !h.q.isLoading && <div className='pb-2 text-ink-3'>no holders page for {sym}</div>}
        {gate(r, `invest risk stocks --sym ${sym}`)}
        {ms.length > 0 && (
          <table className='w-full text-[11.5px]'>
            <thead>
              <tr className='border-b border-desk-rule'>
                <th className={th}>{t('measure')}</th>
                <th className={th}>{t('value')}</th>
                <th className={th}>{t('vs peers')}</th>
                <th className={th}>{t('vs own history')}</th>
                <th className={th}>{t('flag')}</th>
              </tr>
            </thead>
            <tbody>
              {ms.map((m) => (
                <tr key={m.metric} className='border-b border-desk-rule/50'>
                  <td className={td}>{m.label}</td>
                  <td className={td}>{num(m.value)}</td>
                  <td className={td}>{pct0(m.xs_pct)}</td>
                  <td className={td}>{pct0(m.own_pct)}</td>
                  <td className={td + (m.flag === 'RED' ? ' text-down' : m.flag === 'AMBER' ? ' text-sym' : '')}>{m.flag || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {r.data === null && <div className='text-ink-3'>no risk card for {sym}</div>}
        <div className='pt-1 text-[10.5px] text-ink-3'>percentiles: 100% = the riskiest side (stock risk cards).</div>
      </div>
    </Frame>
  )
}

export function OwnEtf({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const h = useHolders(sym)
  const src = HOLDERS_SRC.replace('SYM', sym)
  const items = (h.etf ?? '')
    .replace(/^ETFs \(estimated\):\s*/, '')
    .split(', ')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const i = x.lastIndexOf(' ')
      return [x.slice(0, i), x.slice(i + 1)]
    })
  const etfLine = h.foreign?.match(/ETF holdings \(est\)[^;]*/)?.[0]
  return (
    <Frame title='ETFs holding it' size={size} src={src} asOf={h.asOf} head={<span className='rounded bg-desk-chip px-1.5 text-[11px] text-sym'>estimates</span>}>
      {gate(h.q, `${sym} Holders`) ??
        (items.length ? (
          <div className='px-3 py-2'>
            {etfLine && <div className='pb-1 text-[11.5px] text-ink-2'>{etfLine}</div>}
            {items.map(([k, v]) => (
              <Kv key={k} k={k} v={v} />
            ))}
            <div className='pt-1 text-[10.5px] text-ink-3'>AUM × estimated index weight (published top-10 where the fund gives one); lore until verified.</div>
          </div>
        ) : (
          <NA why={`no ETF line on the ${sym} Holders page`} />
        ))}
    </Frame>
  )
}

export function OwnStress({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <Frame title='If holders sell' size={size} src={`invest holders stress ${sym}`}>
      <NA why='invest holders stress builds the ETF baskets from the DNSE VN30 group list, a web fetch (holders.index_weights → data.fetch_group), so the terminal cannot run it read-only. Needs a cache-only path in the desk.' />
    </Frame>
  )
}
