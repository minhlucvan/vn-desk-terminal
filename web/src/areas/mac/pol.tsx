// MAC POL: policy from the world to VN to the sectors. Left: what the world's policy makers do (Fed and China base
// rates from `invest policy board`, the trade quadrant from `invest world board`, non-VN policies in the register).
// Middle: VN (the SBV's binding regime, its next-move base rates, recent actions, the growth-push chain, VN policies).
// Right (on the screen): where it lands: the register's sectors helped and hurt, the direction shift, dated milestones.
// Every number is as the desk's libraries give it.
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useSource } from '@/data/api'
import { Frame, Kv, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { pct } from '@/lib/format'
import { gate, NA } from '../eq2/common'
import { GROUPS, setGroup } from '../sec/widgets'
import { t } from '@/lib/i18n'

type Odds = { ease: number; hold: number; tighten: number; months: number; episodes: number }
type Board = {
  as_of: string
  regime: string
  months_in_regime: number
  playbook: string
  state: Record<string, number | string>
  targets: { this_year: Record<string, unknown>; next_year: Record<string, unknown> }
  recent_actions: { date: string; tool: string; dir: number; name: string; trigger?: string }[]
  chain: { link: string; indicator: string; now: string; status: string; forces?: string }[]
  sbv_next: { regime: string; basis: string } & Record<'3m' | '6m' | '12m', { regime: Odds; all: Odds }>
  fed_next: { regime: string; irx: number; as_of: string; basis: string } & Record<'3m' | '6m' | '12m', { regime: Odds; all: Odds; vni: number; vni_up: number; vni_all: number }>
  china: { cny_3m: number; beta_3m_since_2020: number; pboc_ease_past_3m: boolean; last_pboc_ease: string; sbv_ease_6m_after_pboc_ease: Odds; sbv_ease_6m_otherwise: Odds; fx_3m_now: number; yuan_3m_to_fx_defence: number; basis: string }
}
type World = { quadrant: string; months_in_quadrant: number; china_score: number; us_score: number; baskets_led: [string, number][]; baskets_lagged: [string, number][] }
type Policy = {
  id: string
  title: string
  domain: string
  origin: string
  instrument: string
  importance: number
  direction: string
  stage: string
  date: string
  sectors_up?: string[]
  sectors_down?: string[]
  symbols_up?: string[]
  symbols_down?: string[]
  channel?: string
  next?: { date: string; event: string }
  verdicts?: { claim?: string; p?: number; impact_on?: string; horizon?: string }[]
}

const H = ['3m', '6m', '12m'] as const
const DIR: Record<string, string> = { support: 'text-up', restrict: 'text-down', mixed: 'text-sym' }

function OddsTable({ rows }: { rows: { h: string; o: Odds; base?: Odds; extra?: string }[] }) {
  return (
    <table className='w-full text-[11.5px]'>
      <thead>
        <tr>
          <th className={th}>{t('next')}</th>
          <th className={th}>{t('ease')}</th>
          <th className={th}>{t('hold')}</th>
          <th className={th}>{t('tighten')}</th>
          <th className={th}>{t('episodes')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ h, o, base, extra }) => (
          <tr key={h} className='border-t border-desk-rule/50'>
            <td className={td}>{h}</td>
            <td className={cn(td, 'text-up')} title={base ? `all months ${pct(base.ease, 0, false)}` : ''}>{pct(o.ease, 0, false)}</td>
            <td className={td} title={base ? `all months ${pct(base.hold, 0, false)}` : ''}>{pct(o.hold, 0, false)}</td>
            <td className={cn(td, 'text-down')} title={base ? `all months ${pct(base.tighten, 0, false)}` : ''}>{pct(o.tighten, 0, false)}</td>
            <td className={cn(td, 'text-ink-3')}>
              {o.episodes}
              {extra ? ` · ${extra}` : ''}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const Head = ({ children }: { children: React.ReactNode }) => <div className='px-3 pt-2 text-[10.5px] font-semibold tracking-wide text-ink-2 uppercase'>{children}</div>

// ---------- World
export function PolWorld({ size }: WidgetProps) {
  const b = useSource<Board>('mac.policy')
  const w = useSource<World>('mac.world')
  const g = gate(b, 'invest policy board') ?? gate(w, 'invest world board')
  const B = b.data
  return (
    <Frame title='World: the big policy makers' size={size} src='invest policy board · invest world board' meta={b.meta} asOf={B?.fed_next.as_of}>
      {g ?? (
        <div className='text-[12px]'>
          <Head>Fed (US rate regime from the 13-week T-bill)</Head>
          <div className='px-3 text-ink-2'>
            regime <b className='text-ink'>{B!.fed_next.regime}</b> · T-bill {B!.fed_next.irx}% · base rates of the next Fed move in this regime, and VNINDEX after
          </div>
          <OddsTable rows={H.map((h) => ({ h, o: B!.fed_next[h].regime, base: B!.fed_next[h].all, extra: `VNI ${pct(B!.fed_next[h].vni, 1)}, up ${pct(B!.fed_next[h].vni_up, 0, false)}` }))} />
          <Head>China (PBOC and the yuan)</Head>
          <div className='px-3'>
            <Kv k='PBOC eased in the past 3 months' v={B!.china.pboc_ease_past_3m ? `yes (last ${B!.china.last_pboc_ease})` : 'no'} className={B!.china.pboc_ease_past_3m ? 'text-up' : ''} />
            <Kv k='SBV eases within 6m after a PBOC ease' v={`${pct(B!.china.sbv_ease_6m_after_pboc_ease.ease, 0, false)} (otherwise ${pct(B!.china.sbv_ease_6m_otherwise.ease, 0, false)})`} />
            <Kv k='yuan 3m · dong beta on the yuan' v={`${pct(B!.china.cny_3m, 1)} · ${B!.china.beta_3m_since_2020}`} />
            <Kv k='yuan 3m move that would trip VN FX defence' v={pct(B!.china.yuan_3m_to_fx_defence, 1)} className='text-sym' />
          </div>
          <Head>Trade clock (China × US)</Head>
          <div className='px-3'>
            <Kv k='quadrant' v={`${w.data!.quadrant} · ${w.data!.months_in_quadrant} months`} className='text-sym' />
            <Kv k='China score · US score' v={`${w.data!.china_score} · ${w.data!.us_score}`} />
            <Kv k='baskets that led / lagged here' v={`${w.data!.baskets_led.map((x) => x[0]).join(', ')} / ${w.data!.baskets_lagged.map((x) => x[0]).join(', ')}`} />
          </div>
          <div className='px-3 py-1.5 text-[10.5px] text-ink-3'>{B!.fed_next.basis}. {B!.china.basis}.</div>
        </div>
      )}
    </Frame>
  )
}

// ---------- VN: the SBV and the state's objective
export function PolVn({ size }: WidgetProps) {
  const b = useSource<Board>('mac.policy')
  const B = b.data
  const [h, setH] = useState<(typeof H)[number]>('6m')
  const ty = (B?.targets.this_year ?? {}) as Record<string, number | null>
  return (
    <Frame title='VN: the SBV and the targets' size={size} src='invest policy board' meta={b.meta} asOf={B?.as_of}>
      {gate(b, 'invest policy board') ?? (
        <div className='text-[12px]'>
          <div className='px-3 pt-2'>
            <Kv k='binding regime' v={`${B!.regime} · ${B!.months_in_regime} month${B!.months_in_regime === 1 ? '' : 's'}`} className='text-sym' />
            <div className='text-[11.5px] text-ink-2'>{B!.playbook}</div>
            <Kv k='CPI y/y vs cap' v={`${B!.state.cpi_yoy}% vs ${B!.state.cpi_cap}%`} />
            <Kv k='GDP y/y vs target' v={`${B!.state.gdp_yoy}% vs ${B!.state.gdp_target}%`} />
            <Kv k='credit target (this year)' v={ty.credit_target != null ? `${ty.credit_target}%` : '–'} />
            <Kv k='refi rate · real rate' v={`${B!.state.refi}% · ${B!.state.real_rate}% (last change ${B!.state.refi_last_change})`} />
          </div>
          <Head>
            SBV next move, base rates in this regime ·{' '}
            {H.map((x) => (
              <button key={x} onClick={() => setH(x)} className={cn('mx-0.5 normal-case', x === h ? 'text-ink' : 'text-ink-3')}>
                {x}
              </button>
            ))}
          </Head>
          <OddsTable rows={[{ h, o: B!.sbv_next[h].regime, base: B!.sbv_next[h].all }]} />
          <Head>Growth-push chain</Head>
          <table className='w-full text-[11.5px]'>
            <tbody>
              {B!.chain.map((c) => (
                <tr key={c.link} className='border-t border-desk-rule/50 align-top' title={c.forces ?? ''}>
                  <td className={cn(td, '!text-left')}>{c.link}</td>
                  <td className={cn(td, '!text-left text-ink-2')}>{c.now}</td>
                  <td className={cn(td, c.status === 'active' ? 'text-up' : c.status === 'stuck' ? 'text-down' : 'text-ink-3')}>{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Head>Recent actions</Head>
          {B!.recent_actions.map((a) => (
            <div key={a.date + a.name} className='px-3 py-0.5 text-[11.5px]'>
              <span className='text-ink-2'>{a.date}</span> <span className={a.dir > 0 ? 'text-up' : 'text-down'}>{a.tool}</span> {a.name}
            </div>
          ))}
        </div>
      )}
    </Frame>
  )
}

// ---------- the register, split by origin
export function PolList({ size, params }: WidgetProps) {
  const vn = params?.origin === 'VN'
  const q = useSource<{ policies: Policy[] }>('cal.policies')
  const rows = (q.data?.policies ?? []).filter((p) => (p.origin === 'VN') === vn).sort((a, b) => b.importance - a.importance || b.date.localeCompare(a.date))
  return (
    <Frame title={vn ? 'VN policies' : 'World policies that reach VN'} size={size} src='invest policy register' meta={q.meta}>
      {gate(q, 'invest policy register') ??
        (rows.length === 0 ? (
          <NA why={`no ${vn ? 'VN' : 'non-VN'} policy in the register`} />
        ) : (
          rows.map((p) => {
            const v = p.verdicts?.[p.verdicts.length - 1]
            return (
              <div key={p.id} className='border-b border-desk-rule/50 px-3 py-1.5 text-[11.5px]'>
                <div className='flex items-baseline gap-2'>
                  <span className={cn('text-[10.5px] font-semibold', DIR[p.direction])}>{p.direction}</span>
                  <b>{p.title}</b>
                </div>
                <div className='text-ink-2'>
                  {p.origin} · {p.domain.replace('_', ' ')} · {p.instrument} · <b className='text-ink'>{p.stage}</b> · importance {p.importance}
                </div>
                {p.next && (
                  <div className='text-ink-2'>
                    next <span className='text-sym'>{p.next.date}</span>: {p.next.event}
                  </div>
                )}
                <div className='flex flex-wrap gap-x-2'>
                  {[...(p.sectors_up ?? []).map((s) => [s, 'up'] as const), ...(p.sectors_down ?? []).map((s) => [s, 'down'] as const)].map(([s, d]) => (
                    <span key={s + d} className={d === 'up' ? 'text-up' : 'text-down'}>
                      {d === 'up' ? '▲' : '▼'} {s}
                    </span>
                  ))}
                </div>
                {v?.claim && <div className='text-ink-3'>desk: {v.claim}{v.p != null ? ` (p ${v.p})` : ''}</div>}
                <Link to='/$area/$fn' params={{ area: 'CAL', fn: 'POL' }} className='text-[10.5px] text-fn'>
                  {p.id}
                </Link>
              </div>
            )
          })
        ))}
    </Frame>
  )
}

// ---------- where it lands: each sector named by the register, with the policies for and against it
export function PolLanding({ size }: WidgetProps) {
  const q = useSource<{ policies: Policy[] }>('cal.policies')
  const by = new Map<string, { up: Policy[]; down: Policy[] }>()
  for (const p of q.data?.policies ?? []) {
    for (const s of p.sectors_up ?? []) (by.get(s) ?? by.set(s, { up: [], down: [] }).get(s)!).up.push(p)
    for (const s of p.sectors_down ?? []) (by.get(s) ?? by.set(s, { up: [], down: [] }).get(s)!).down.push(p)
  }
  const rows = [...by.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  const sec = (s: string) => GROUPS.find((g) => g.toLowerCase() === s.toLowerCase())
  return (
    <Frame title='Where it lands: sectors' size={size} src='invest policy register'>
      {gate(q, 'invest policy register') ??
        (rows.length === 0 ? (
          <NA why='no policy in the register names a sector' />
        ) : (
          <table className='w-full text-[11.5px]'>
            <thead>
              <tr>
                <th className={th}>{t('Sector')}</th>
                <th className={cn(th, '!text-left')}>{t('For')}</th>
                <th className={cn(th, '!text-left')}>{t('Against')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([s, r]) => {
                const g = sec(s)
                return (
                  <tr key={s} className='border-t border-desk-rule/50 align-top'>
                    <td className={td}>
                      {g ? (
                        <Link to='/$area/$fn' params={{ area: 'SEC', fn: 'DES' }} onClick={() => setGroup(g)} className='text-fn'>
                          {s}
                        </Link>
                      ) : (
                        s
                      )}
                    </td>
                    <td className={cn(td, '!text-left text-up')} title={r.up.map((p) => p.title).join('\n')}>{r.up.length ? r.up.map((p) => <div key={p.id} className='whitespace-nowrap'>{p.id}</div>) : '–'}</td>
                    <td className={cn(td, '!text-left text-down')} title={r.down.map((p) => p.title).join('\n')}>{r.down.length ? r.down.map((p) => <div key={p.id} className='whitespace-nowrap'>{p.id}</div>) : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ))}
    </Frame>
  )
}
