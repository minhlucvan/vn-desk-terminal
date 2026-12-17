// EQ CHN: where the company sits in its supply chain. Text panes from the dossier (`SYM Supply chain`, else
// `SYM Business`); the scored tree and signals from `invest chain watch --no-news` (no --record); drivers from the
// thesis (`invest thesis show`) and their last readings from the deal card (`invest deals card`).
import { useSource } from '@/data/api'
import { Frame, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { gate, Md, NA, num, pick, sections, symOf, useNote, useThesisId } from './common'
import type { Thesis } from './deal'
import { isPlaceholder } from './chn2'
import { t as tr } from '@/lib/i18n'

type Leaf = { score: number | null; state: string; why?: string; signal?: string; node: string; label: string }
type Tree = { leaves: Leaf[]; blind: string[]; sides: Record<string, number | null>; score: number | null; alert: boolean; scored_leaves: number }
type Fired = { signal: string; sign: string; status: string; value: number; z: number; rule: string; as_of: string }
type Card = {
  symbol: string
  chain: string
  held: boolean
  channel: string
  lag_quarters: string | number
  next_report: string
  fired: Fired[]
  trial_trigger: { ok: boolean; why: string[] }
}
type Signal = { signal: string; kind: string; status: string; threshold: string; fired: boolean; sign: string | null; value?: number; z?: number; as_of?: string; note?: string }
type Watch = { as_of: string; signals: Record<string, Signal>; cards: Card[]; trees: Record<string, Tree> }

const WATCH = 'invest chain watch --no-news'

function useChainText(sym: string) {
  const sc = useNote(sym, 'Supply chain')
  const bz = useNote(sym, 'Business')
  const s = sc.data ? sections(sc.data) : undefined
  const b = bz.data ? sections(bz.data) : undefined
  return { sc, bz, s, b, loading: sc.isLoading || bz.isLoading }
}

/** A text pane: the named section of `SYM Supply chain`, else of `SYM Business`. */
function TextPane({ title, size, sym, chain, business }: { title: string; size: WidgetProps['size']; sym: string; chain: string[]; business: string[] }) {
  const t = useChainText(sym)
  const fc = t.s && pick(t.s, ...chain)
  const fromChain = fc && !isPlaceholder(fc.body) ? fc : undefined
  const fb = !fromChain && t.b && business.length ? pick(t.b, ...business) : undefined
  const fromBiz = fb && !isPlaceholder(fb.body) ? fb : undefined
  const sec = fromChain ?? fromBiz
  const src = fromChain ? `vault: ${sym} Supply chain` : `vault: ${sym} Business`
  return (
    <Frame title={title} size={size} src={src}>
      {t.loading ? (
        gate({ isLoading: true, error: null }, `${sym} dossier`)
      ) : sec && sec.body ? (
        <>
          <div className='px-3 pt-2 text-[10.5px] text-ink-3'>
            {fromChain ? 'Supply chain' : 'Business'} · {sec.heading}
          </div>
          <Md text={sec.body} fn='CHN' />
        </>
      ) : (
        <NA why={`no ${sym} Supply chain page with this section${business.length ? ' and no matching Business section' : ''} (chain cards cover ${t.s ? 'this name' : 'other names'})`} />
      )}
    </Frame>
  )
}

export const ChnInputs = ({ size, params }: WidgetProps) => (
  <TextPane title='Inputs' size={size} sym={symOf(params)} chain={['Costs and inputs', 'Inputs']} business={[]} />
)
export const ChnSells = ({ size, params }: WidgetProps) => (
  <TextPane title='What it sells' size={size} sym={symOf(params)} chain={['Position in the chain']} business={['Business model']} />
)
export const ChnCustomers = ({ size, params }: WidgetProps) => (
  <TextPane title='Where the customers are' size={size} sym={symOf(params)} chain={['Demand side']} business={['Peers and competition']} />
)

export function ChnDemand({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useSource<Watch>('eq.chn.watch')
  const t = useChainText(sym)
  const tree = q.data?.trees[sym]
  const imb = t.s && pick(t.s, 'Imbalances')
  const g = gate(q, WATCH)
  return (
    <Frame title='What moves demand' size={size} src={`${WATCH}, vault: ${sym} Supply chain`} meta={q.meta} asOf={q.data?.as_of}>
      {g ??
        (tree ? (
          <>
            <div className='px-3 pt-2 text-[11.5px] text-ink-2'>
              tree score <b className='text-ink'>{num(tree.score)}</b> ·{' '}
              {Object.entries(tree.sides)
                .map(([k, v]) => `${k} ${num(v)}`)
                .join(' · ')}{' '}
              · {tree.scored_leaves} scored, {tree.blind.length} blind{tree.alert ? ' · ALERT' : ''}
            </div>
            <table className='w-full text-[11.5px]'>
              <thead>
                <tr className='border-b border-desk-rule'>
                  <th className={th}>{tr('side')}</th>
                  <th className={th}>{tr('node')}</th>
                  <th className={th}>{tr('state')}</th>
                  <th className={th}>{tr('score')}</th>
                </tr>
              </thead>
              <tbody>
                {tree.leaves.map((l) => (
                  <tr key={l.node} className='border-b border-desk-rule/50' title={l.why}>
                    <td className={cn(td, 'text-ink-2')}>{l.node.split('/')[0]}</td>
                    <td className={td}>{l.label}</td>
                    <td className={cn(td, l.state === 'scored' ? 'text-ink' : 'text-ink-3')}>{l.state}</td>
                    <td className={cn(td, 'font-mono')}>{num(l.score, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {imb?.body && <Md text={'**Imbalances → earnings**\n\n' + imb.body} fn='CHN' />}
          </>
        ) : (
          <NA why={`${sym} has no supply-chain map (research/equity/supply_chain/maps.yml covers ${Object.keys(q.data?.trees ?? {}).length} names)`} />
        ))}
    </Frame>
  )
}

export function ChnDrivers({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { id, q: dq } = useThesisId(sym)
  const th_ = useSource<Thesis>('eq.deal2.thesis', { id }, { enabled: !!id })
  const card = useSource<{ card: string }>('eq.deal2.card', { id }, { enabled: !!id })
  const g = gate(dq, 'invest deals watch') ?? (id ? gate(th_, `invest thesis show ${id}`) : null)
  const drivers = th_.data?.drivers ?? []
  const readings = card.data?.card ? sections(card.data.card)['Drivers'] : undefined
  return (
    <Frame title='Drivers' size={size} src={id ? `invest thesis show ${id}, invest deals card ${id}` : 'invest deals watch'} meta={th_.meta} asOf={th_.data?.context?.stamped}>
      {g ??
        (!id ? (
          <NA why={`no active thesis on ${sym}, so no thesis drivers`} />
        ) : drivers.length ? (
          <>
            <table className='w-full text-[11.5px]'>
              <thead>
                <tr className='border-b border-desk-rule'>
                  <th className={th}>{tr('driver')}</th>
                  <th className={th}>{tr('range')}</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.name} className='border-b border-desk-rule/50' title={[d.unit, d.source].filter(Boolean).join(' · ')}>
                    <td className={td}>{d.name}</td>
                    <td className={cn(td, 'font-mono')}>
                      {d.low}–{d.high}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {readings && <Md text={'**Last readings (deal card)**\n' + readings} />}
          </>
        ) : (
          <NA why={`thesis ${id} names no drivers`} />
        ))}
    </Frame>
  )
}

export function ChnSignals({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useSource<Watch>('eq.chn.watch')
  const g = gate(q, WATCH)
  const card = q.data?.cards.find((c) => c.symbol === sym)
  const tree = q.data?.trees[sym]
  const ids = Array.from(new Set([...((tree?.leaves ?? []).map((l) => l.signal).filter(Boolean) as string[]), ...(card?.fired.map((f) => f.signal) ?? [])]))
  const sigs = ids.map((i) => q.data!.signals[i]).filter(Boolean)
  return (
    <Frame title='Signals' size={size} src={WATCH} meta={q.meta} asOf={q.data?.as_of}>
      {g ??
        (card ? (
          <div className='text-[11.5px]'>
            <div className='px-3 py-1.5 text-ink-2'>
              chain <b className='text-ink'>{card.chain}</b> · channel {card.channel} · lag {card.lag_quarters}q · next report {card.next_report}
              {card.held ? ' · held' : ''}
            </div>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-desk-rule'>
                  <th className={th}>{tr('signal')}</th>
                  <th className={th}>{tr('status')}</th>
                  <th className={th}>{tr('rule')}</th>
                  <th className={th}>{tr('value')}</th>
                  <th className={th}>{tr('z')}</th>
                  <th className={th}>{tr('as of')}</th>
                  <th className={th}>{tr('fired')}</th>
                </tr>
              </thead>
              <tbody>
                {sigs.map((s) => (
                  <tr key={s.signal} className='border-b border-desk-rule/50' title={s.note}>
                    <td className={td}>{s.signal}</td>
                    <td className={cn(td, 'text-ink-2')}>{s.status}</td>
                    <td className={cn(td, 'max-w-[160px] truncate text-ink-2')}>{s.threshold}</td>
                    <td className={cn(td, 'font-mono')}>{num(s.value)}</td>
                    <td className={cn(td, 'font-mono')}>{num(s.z, 2)}</td>
                    <td className={cn(td, 'text-ink-3')}>{s.as_of ?? '–'}</td>
                    <td className={cn(td, s.fired ? 'text-sym' : 'text-ink-3')}>{s.fired ? `yes ${s.sign ?? ''}` : 'no'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className='px-3 py-1.5 text-ink-2'>
              Trial trigger: {card.trial_trigger.ok ? <b className='text-sym'>met</b> : 'not met'}
              {card.trial_trigger.why.length > 0 && <span className='text-ink-3'> · {card.trial_trigger.why.join('; ')}</span>}
            </div>
            <div className='px-3 pb-1.5 text-[10.5px] text-ink-3'>Headline (event) signals need the news feed and are not read here. No signal is tested: never a buy signal.</div>
          </div>
        ) : (
          <NA why={`${sym} has no supply-chain signal card (research/equity/supply_chain/signals.yml)`} />
        ))}
    </Frame>
  )
}
