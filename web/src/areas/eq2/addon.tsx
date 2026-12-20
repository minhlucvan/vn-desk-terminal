// EQ CHN add-ons: special names get their own lens on top of the common company page (operator 2026-12-20: "đặc thù
// chỉ là addon trên nền framework có sẵn, không để chi tiết mất tổng quan"). Which add-ons apply comes from the desk:
// /api/addons/SYM runs desk/equity/addons.py for_symbol() over knowledge/frameworks/*.md frontmatter. An add-on with a
// panel here (Vingroup) gets its widgets beside the common CHN panes, with the common layout one click away; the
// others (Banks, Steel) get a strip that opens their note. Nothing is computed here: rows arrive as given from the
// server (note excerpts with their date, cache lines with their command).
import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import ReactMarkdown from 'react-markdown'
import { Link } from '@tanstack/react-router'
import { useSource, useVault, type Meta } from '@/data/api'
import { DEMO } from '@/demo/demo'
import { Frame, td, th } from '@/widgets/frame'
import { C, EChart } from '@/widgets/charts'
import { L, type Cell, type WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { useLang } from '@/lib/i18n'
import { gate, Md, symOf } from './common'
import { BANKS } from './bank'
// eq2's own widget list, read at render time (importing the global registry here would be an import cycle at load).
import * as eq2 from './index'

// ---- types (as the server sends them)
export type Addon = { id: string; name: string; version: string; updated: string; path: string; why: string; panel: boolean }
type Env<T> = { data: T; meta: Meta }
type Table = { header: string[]; rows: string[][] }
type Line = { label: string; values: (number | null)[]; kind?: string; note?: string; code?: string }
type Vingroup = {
  note: { path: string; version: string; updated: string }
  group_map: { heading: string; table: Table | null; date: string; from: string }
  bridge_years: { heading: string; table: Table | null; notes: string[]; date: string; from: string }
  bridge_quarters: { unit: string; quarters: string[]; rows: Line[]; cmd: string; computed_at: number }
  profit: { unit: string; columns: string[]; n_years: number; rows: Line[]; as_of: string; cmd: string; error?: string }
  sotp: { heading: string; date: string; table: Table | null; basis: string | null; implies: string | null; inputs_heading: string; inputs: string[]; inputs_text: string[]; from: string }
  kpis: { items: { text: string; status: 'lit' | 'clear' | 'note'; check: string | null }[]; date: string; from: string }
  playbook: { id: string; name: string; status: string; horizon: string; instrument: string; answer: string | null; date: string; hypothesis: { id: string; status: string; date: string; title: string; path: string } | null }
  weight: { text: string | null; chain_text: string | null; date: string; from: string }
}
type Chains = { as_of: string; chains: { id: string; name: string; stage_key: string; stage: string; lit: number; known: number; p_event: number; p_next: number; links: { id: string; name: string; level: number; value: unknown; as_of: string; evidence: string }[]; playbooks: string[]; head_action: string }[] }

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url)
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail ?? `${url}: HTTP ${r.status}`)
  return (await r.json()) as T
}

/** The add-ons that apply to a symbol (desk addons.for_symbol). Off in the public demo: the panel quotes vault notes,
 *  which the demo never serves (demo/policy.json deny_paths). */
export function useAddons(sym: string) {
  return useQuery({ queryKey: ['addons', sym], queryFn: () => getJson<Env<{ sector: string; addons: Addon[] }>>(`/api/addons/${sym}`), staleTime: 300_000, retry: 1, enabled: !DEMO })
}
function useVingroup() {
  return useQuery({ queryKey: ['addons-panel', 'vingroup'], queryFn: () => getJson<Env<Vingroup>>('/api/addons/panel/vingroup'), staleTime: 120_000, retry: 1 })
}

/** English / Vietnamese for the add-on's own words (the desk's notes stay in their language). */
function useT() {
  const lang = useLang()
  return (en: string, vi: string) => (lang === 'vi' ? vi : en)
}

const NOTE_CHIP = 'whitespace-nowrap rounded bg-desk-chip px-1.5 py-px font-mono text-[10px] text-ink-3'
const fmt = (v: number | null | undefined) => (v === null || v === undefined ? '–' : `${v > 0 ? '+' : ''}${v.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`)
const sgn = (v: number | null | undefined) => (v === null || v === undefined ? 'text-ink-3' : v > 0 ? 'text-up' : v < 0 ? 'text-down' : 'text-ink-2')
const strip = (s: string) => s.replace(/\*\*/g, '')

/** A note cell or paragraph: inline markdown (bold, code, wikilinks) rendered, no blocks. */
function Inline({ text }: { text: string }) {
  const plain = text.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1')
  return (
    <ReactMarkdown
      components={{
        p: ({ children }) => <>{children}</>,
        code: ({ children }) => <code className='rounded bg-desk-chip px-1 font-mono text-[10.5px] text-ink-2'>{children}</code>,
        strong: ({ children }) => <b className='font-semibold text-ink'>{children}</b>,
        a: ({ children }) => <span className='text-fn'>{children}</span>,
      }}
    >
      {plain}
    </ReactMarkdown>
  )
}

// ---- the common CHN layouts (moved here from index.tsx unchanged, so the add-on view can sit beside them)
const p = (sym: string) => ({ symbol: sym })
export function commonChn(s: string): Cell[] {
  return BANKS.has(s)
    ? [
        L('eq.chn.bank.chain', '1 / 4', '1 / 3', p(s)),
        L('eq.chn.bank.upstream', '4 / 9', '1 / 3', p(s)),
        L('eq.chn.bank.spread', '9 / 13', '1 / 3', p(s)),
        L('eq.chn.bank.funding', '1 / 5', '3 / 5', p(s)),
        L('eq.chn.bank.quality', '5 / 9', '3 / 5', p(s)),
        L('eq.chn.bank.capital', '9 / 13', '3 / 5', p(s)),
        L('eq.chn.bank.income', '1 / 5', '5 / 7', p(s)),
        L('eq.chn.bank.valuation', '5 / 9', '5 / 7', p(s)),
        L('eq.chn.drivers', '9 / 13', '5 / 7', p(s)),
      ]
    : [
        L('eq.chn.position', '1 / 5', '1 / 3', p(s)),
        L('eq.chn.prices', '5 / 13', '1 / 3', p(s)),
        L('eq.chn.demand', '1 / 5', '3 / 5', p(s)),
        L('eq.chn.margin', '5 / 9', '3 / 5', p(s)),
        L('eq.chn.signals', '9 / 13', '3 / 5', p(s)),
        L('eq.chn.peers', '1 / 4', '5 / 7', p(s)),
        L('eq.chn.drivers', '4 / 8', '5 / 7', p(s)),
        L('eq.chn.context', '8 / 13', '5 / 7', p(s)),
      ]
}

/** Add-on layouts: the common panes that carry this name stay on the left (position, margins, context); the add-on
 *  takes the rest. The common panes left out show "no chain card / no thesis" for a holding group; "Common view"
 *  brings the full common layout back. */
const ADDON_LAYOUT: Record<string, (s: string) => Cell[]> = {
  vingroup: (s) => [
    L('eq.chn.position', '1 / 5', '1 / 3', p(s)),
    L('eq.chn.margin', '1 / 5', '3 / 5', p(s)),
    L('eq.chn.context', '1 / 5', '5 / 7', p(s)),
    L('eq.addon.vin.map', '5 / 9', '1 / 3', p(s)),
    L('eq.addon.vin.sotp', '9 / 13', '1 / 3', p(s)),
    L('eq.addon.vin.bridge', '5 / 10', '3 / 5', p(s)),
    L('eq.addon.vin.profit', '10 / 13', '3 / 5', p(s)),
    L('eq.addon.vin.kpis', '5 / 10', '5 / 7', p(s)),
    L('eq.addon.vin.weight', '10 / 13', '5 / 7', p(s)),
  ],
}

/** EQ CHN for any symbol: the add-on strip (if any add-on applies) over the common layout or the add-on layout. */
export function ChnFrame({ params }: WidgetProps) {
  const sym = symOf(params)
  return <ChnFrameFor key={sym} sym={sym} />
}

function ChnFrameFor({ sym }: { sym: string }) {
  const q = useAddons(sym)
  const [view, setView] = useState<'addon' | 'common'>('addon')
  const addons = q.data?.data.addons ?? []
  const panel = addons.find((a) => a.panel && ADDON_LAYOUT[a.id])
  const cells = panel && view === 'addon' ? ADDON_LAYOUT[panel.id](sym) : commonChn(sym)
  return (
    <div className='flex min-h-0 flex-1 flex-col gap-1.5'>
      {(addons.length > 0 || q.error) && (
        <AddonStrip sym={sym} addons={addons} meta={q.data?.meta} error={q.error} view={panel ? view : undefined} setView={setView} />
      )}
      <div className='grid min-h-0 flex-1 grid-cols-12 grid-rows-6 gap-1.5'>
        {cells.map((c, i) => (
          <div key={`${c.widget}-${i}`} className='flex min-h-0 min-w-0 flex-col [&>section]:flex-1' style={{ gridColumn: c.col, gridRow: c.row }}>
            <Pane cell={c} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Pane({ cell }: { cell: Cell }) {
  const w = eq2.widgets.find((x) => x.id === cell.widget)
  if (!w) return <div className='rounded border border-down p-2 text-down'>Unknown widget {cell.widget}</div>
  return <w.C size={cell.size} params={cell.params} />
}

function AddonStrip(props: { sym: string; addons: Addon[]; meta?: Meta; error: unknown; view?: 'addon' | 'common'; setView: (v: 'addon' | 'common') => void }) {
  const T = useT()
  const [open, setOpen] = useState<Addon | null>(null)
  const { addons, view, setView } = props
  return (
    <div className='flex flex-none items-center gap-3 rounded-md border border-desk-rule bg-desk-panel px-3 py-1 text-[11.5px]'>
      <b className='text-[11px] tracking-wider text-ink-2 uppercase'>{T('Add-on', 'Add-on')}</b>
      {props.error ? <span className='text-down'>{T('add-ons did not load', 'không tải được add-on')}: {String((props.error as Error).message)}</span> : null}
      {addons.map((a) => (
        <span key={a.id} className='flex items-center gap-1.5'>
          <button className='font-semibold text-fn hover:underline' onClick={() => setOpen(a)} title={a.path}>
            {a.name} {a.version}
          </button>
          <span className='text-ink-3'>
            {a.why === 'symbol' ? T('by symbol', 'theo mã') : a.why.replace('sector', T('sector', 'ngành'))} · {a.updated}
            {!a.panel && ` · ${T('lens note only (no panel yet)', 'chỉ có ghi chú khung (chưa có panel)')}`}
          </span>
        </span>
      ))}
      <span className='text-ink-3'>{T('base first: the common company page stays the frame', 'nền trước: trang doanh nghiệp chung vẫn là khung')}</span>
      {view && (
        <span className='ml-auto flex overflow-hidden rounded border border-desk-rule'>
          {(['addon', 'common'] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className={cn('px-2 py-px text-[11px]', view === v ? 'bg-desk-chip text-ink' : 'text-ink-3')}>
              {v === 'addon' ? T('Add-on view', 'Xem add-on') : T('Common view', 'Xem chung')}
            </button>
          ))}
        </span>
      )}
      <span className={cn('truncate font-mono text-[10.5px] text-ink-3', !view && 'ml-auto')}>{props.meta?.cmd ?? 'addons.for_symbol'}</span>
      {open && <NoteModal addon={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

function NoteModal({ addon, onClose }: { addon: Addon; onClose: () => void }) {
  const T = useT()
  const q = useVault(addon.path.replace(/^knowledge\//, ''))
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6' onClick={onClose}>
      <div className='flex max-h-full w-[min(980px,100%)] flex-col rounded-md border border-desk-rule bg-desk-panel' onClick={(e) => e.stopPropagation()}>
        <header className='flex h-8 flex-none items-center gap-2 border-b border-desk-rule px-3'>
          <b className='text-[12.5px]'>{T('Add-on note', 'Ghi chú add-on')}: {addon.name} {addon.version}</b>
          <span className={NOTE_CHIP}>{T('hand-written note', 'ghi chú viết tay')} · {addon.updated}</span>
          <span className='ml-auto font-mono text-[10.5px] text-ink-3'>vault {addon.path}</span>
          <button className='ml-2 text-ink-2 hover:text-ink' onClick={onClose}>✕</button>
        </header>
        <div className='min-h-0 flex-1 overflow-auto'>{gate(q, 'note') ?? <Md text={q.data ?? ''} />}</div>
      </div>
    </div>
  )
}

// ---- the Vingroup panel
function useVin(what: string): { el: ReactNode | null; d?: Vingroup; meta?: Meta } {
  const q = useVingroup()
  return { el: gate(q, what), d: q.data?.data, meta: q.data?.meta }
}

function NoteTable({ t, wrapFirst }: { t: Table; wrapFirst?: boolean }) {
  return (
    <table className='w-full text-[11.5px]'>
      <thead>
        <tr>{t.header.map((h, i) => <th key={i} className={cn(th, 'whitespace-nowrap')}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {t.rows.map((r, i) => (
          <tr key={i} className={cn('border-t border-desk-rule/60 align-top', r[0].startsWith('**') && 'bg-desk-chip/40')}>
            {r.map((c, j) => (
              <td key={j} className={cn(td, 'py-1', j === 0 && !wrapFirst && 'whitespace-nowrap', j === 0 && 'text-ink')}>
                <Inline text={c} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const Excerpt = ({ date }: { date: string }) => {
  const T = useT()
  return <span className={NOTE_CHIP}>{T('note excerpt', 'trích ghi chú')} · {date}</span>
}

/** 1. Group map: who owns what, from the add-on note, beside the measured ownership links. */
export function VinMap({ size }: WidgetProps) {
  const T = useT()
  const v = useVin('group map')
  const rel = useSource<{ edges: { a: string; b: string; type: string; pct?: number; via?: string; as_of?: string; source?: string }[] }>('eq.rel.show', { symbol: 'VIC' })
  const own = (rel.data?.edges ?? []).filter((e) => e.type === 'owns' || e.type === 'group')
  return (
    <Frame title={T('Add-on Vingroup · group map', 'Add-on Vingroup · sơ đồ tập đoàn')} size={size} src='vault frameworks/Vingroup.md' asOf={v.d?.group_map.date} head={v.d && <Excerpt date={v.d.group_map.date} />}>
      {v.el ?? (
        <>
          {v.d?.group_map.table ? <NoteTable t={v.d.group_map.table} wrapFirst /> : <div className='p-3 text-ink-3'>{T('no group map table in the note', 'ghi chú chưa có bảng sơ đồ')}</div>}
          <div className='border-t border-desk-rule px-3 pt-2 pb-1 text-[10.5px] font-semibold tracking-wider text-ink-2 uppercase'>
            {T('Measured links', 'Liên kết đo được')} <span className='font-mono font-normal normal-case'>· {rel.meta?.cmd ?? 'invest links show VIC'}</span>
          </div>
          {gate(rel, 'links') ?? (
            <table className='w-full text-[11.5px]'>
              <tbody>
                {own.map((e, i) => (
                  <tr key={i} className='border-t border-desk-rule/60'>
                    <td className={td}>
                      <span className='text-ink-2'>{e.a.replace(/^G:/, '')}</span> → <Link to='/EQ/$fn/$sym' params={{ fn: 'CHN', sym: e.b }} className='text-sym'>{e.b}</Link>
                    </td>
                    <td className={td}>{e.pct !== undefined ? `${(e.pct * 100).toFixed(2)}%` : '–'}</td>
                    <td className={cn(td, 'text-ink-3')}>{e.type}</td>
                    <td className={cn(td, 'text-ink-3')}>{e.as_of || '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </Frame>
  )
}

/** 2. The intra-group cash bridge: quarterly from the cash-flow cache, yearly from the add-on note. */
export function VinBridge({ size }: WidgetProps) {
  const T = useT()
  const v = useVin('cash bridge')
  const [tab, setTab] = useState<'q' | 'y'>('q')
  const bq = v.d?.bridge_quarters
  const by = v.d?.bridge_years
  const pick = (k: string) => bq?.rows.find((r) => r.label.startsWith(k))
  const series = [pick('VHM CFO'), pick('VIC net new loans'), pick('VIC capex'), pick('VHM dividends')].filter(Boolean) as Line[]
  const head = (
    <span className='flex overflow-hidden rounded border border-desk-rule'>
      {(['q', 'y'] as const).map((k) => (
        <button key={k} onClick={() => setTab(k)} className={cn('px-2 py-px text-[11px]', tab === k ? 'bg-desk-chip text-ink' : 'text-ink-3')}>
          {k === 'q' ? T('Quarters · cache', 'Quý · cache') : T('Years · note', 'Năm · ghi chú')}
        </button>
      ))}
    </span>
  )
  return (
    <Frame
      title={T('Add-on Vingroup · intra-group cash bridge', 'Add-on Vingroup · cầu nối dòng tiền nội bộ')}
      size={size}
      src={tab === 'q' ? bq?.cmd ?? 'invest cashflow VHM · invest cashflow VIC' : 'vault frameworks/Vingroup.md'}
      asOf={tab === 'q' ? bq?.quarters.at(-1) : by?.date}
      head={head}
    >
      {v.el ??
        (tab === 'q' && bq ? (
          <div className='flex h-full min-h-[220px] flex-col'>
            <EChart
              className='h-[130px] flex-none'
              option={{
                grid: { left: 40, right: 8, top: 22, bottom: 20 },
                legend: { top: 0, right: 4, textStyle: { color: C.ink2, fontSize: 10 }, itemHeight: 6, itemWidth: 12 },
                tooltip: { trigger: 'axis', valueFormatter: (x: number) => `${fmt(x)} tn` },
                xAxis: { type: 'category', data: bq.quarters, axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } } },
                yAxis: { type: 'value', axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { lineStyle: { color: C.rule } } },
                series: series.map((s, i) => ({ name: s.label.replace(/ \(.*\)/, ''), type: 'bar', data: s.values, itemStyle: { color: C.series[i] }, barMaxWidth: 10 })),
              }}
            />
            <table className='w-full text-[11.5px]'>
              <thead>
                <tr>
                  <th className={th}>{T('VND tn', 'nghìn tỷ')}</th>
                  {bq.quarters.map((q) => <th key={q} className={th}>{q}</th>)}
                </tr>
              </thead>
              <tbody>
                {bq.rows.map((r) => (
                  <tr key={r.label} className={cn('border-t border-desk-rule/60', r.kind === 'sum' && 'bg-desk-chip/40')}>
                    <td className={cn(td, 'py-1 whitespace-nowrap')} title={r.note}>
                      {r.label}
                      {r.kind === 'sum' && <span className='ml-1 text-[10px] text-ink-3'>({T('terminal sum: drawn + repaid', 'terminal cộng: vay mới + trả nợ')})</span>}
                    </td>
                    {r.values.map((x, i) => <td key={i} className={cn(td, 'py-1 tabular-nums', sgn(x))}>{fmt(x)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : by?.table ? (
          <>
            <div className='px-3 pt-2'><Excerpt date={by.date} /> <span className='text-[11px] text-ink-3'>{strip(by.heading)}</span></div>
            <NoteTable t={by.table} />
            {by.notes.map((n, i) => <div key={i} className='px-3 py-1 text-[11.5px] text-ink-2'><Inline text={n} /></div>)}
          </>
        ) : (
          <div className='p-3 text-ink-3'>{T('no bridge in the note', 'ghi chú chưa có cầu nối')}</div>
        ))}
    </Frame>
  )
}

/** 3. Profit quality: operating gross profit vs financial income and other income (VIC income lines). */
export function VinProfit({ size }: WidgetProps) {
  const T = useT()
  const v = useVin('profit quality')
  const pr = v.d?.profit
  const row = (c: string) => pr?.rows.find((r) => r.code === c)
  const ny = pr?.n_years ?? 0
  return (
    <Frame title={T('Add-on Vingroup · profit quality (VIC)', 'Add-on Vingroup · chất lượng lợi nhuận (VIC)')} size={size} src={pr?.cmd ?? 'fundamentals cache VIC.json'} asOf={pr?.as_of?.slice(0, 10)}>
      {v.el ??
        (pr?.error || !pr ? (
          <div className='p-3 text-ink-3'>{pr?.error ?? 'no data'}</div>
        ) : (
          <div className='flex h-full min-h-[200px] flex-col'>
            <EChart
              className='h-[120px] flex-none'
              option={{
                grid: { left: 36, right: 8, top: 22, bottom: 20 },
                legend: { top: 0, right: 4, textStyle: { color: C.ink2, fontSize: 10 }, itemHeight: 6, itemWidth: 12 },
                tooltip: { trigger: 'axis', valueFormatter: (x: number) => `${fmt(x)} tn` },
                xAxis: { type: 'category', data: pr.columns.slice(ny), axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } } },
                yAxis: { type: 'value', axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { lineStyle: { color: C.rule } } },
                series: [
                  { name: T('Gross profit', 'LN gộp'), type: 'bar', stack: 'p', data: row('isa5')?.values.slice(ny), itemStyle: { color: C.series[0] }, barMaxWidth: 12 },
                  { name: T('Financial income', 'DT tài chính'), type: 'bar', stack: 'p', data: row('isa6')?.values.slice(ny), itemStyle: { color: C.series[1] }, barMaxWidth: 12 },
                  { name: T('Other income (net)', 'TN khác (ròng)'), type: 'bar', stack: 'p', data: row('isa14')?.values.slice(ny), itemStyle: { color: C.series[4] }, barMaxWidth: 12 },
                ],
              }}
            />
            <table className='w-full text-[11px]'>
              <thead>
                <tr>
                  <th className={th}>{pr.unit}</th>
                  {pr.columns.map((c, i) => <th key={c} className={cn(th, i === ny && 'border-l border-desk-rule')}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {pr.rows.map((r) => (
                  <tr key={r.code} className='border-t border-desk-rule/60'>
                    <td className={cn(td, 'py-1 whitespace-nowrap')}>{r.label}</td>
                    {r.values.map((x, i) => <td key={i} className={cn(td, 'py-1 tabular-nums', i === ny && 'border-l border-desk-rule', sgn(x))}>{fmt(x)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </Frame>
  )
}

/** 4. Sum of the parts: low / mid / high vs the market cap, and the inputs that move it. */
export function VinSotp({ size }: WidgetProps) {
  const T = useT()
  const v = useVin('SOTP')
  const s = v.d?.sotp
  return (
    <Frame title={T('Add-on Vingroup · sum of the parts', 'Add-on Vingroup · tổng các phần (SOTP)')} size={size} src='vault VIC Valuation.md, frameworks/Vingroup.md' asOf={s?.date} head={s && <Excerpt date={s.date} />}>
      {v.el ??
        (s?.table ? (
          <>
            <NoteTable t={s.table} />
            {s.basis && <div className='px-3 py-1 text-[11px] text-ink-3'><Inline text={s.basis} /></div>}
            {s.implies && <div className='border-t border-desk-rule px-3 py-1.5 text-[11.5px] text-ink-2'><Inline text={s.implies} /></div>}
            {s.inputs.length > 0 && (
              <div className='border-t border-desk-rule px-3 py-1.5 text-[11.5px]'>
                <div className='pb-0.5 font-semibold text-ink-2'>{strip(s.inputs_heading ?? '')}</div>
                <ol className='list-decimal pl-4 text-ink-2'>{s.inputs.map((x, i) => <li key={i}><Inline text={x} /></li>)}</ol>
                {s.inputs_text.map((x, i) => <div key={i} className='pt-1 text-ink-3'><Inline text={x} /></div>)}
              </div>
            )}
          </>
        ) : (
          <div className='p-3 text-ink-3'>{T('no SOTP table in VIC Valuation', 'VIC Valuation chưa có bảng SOTP')}</div>
        ))}
    </Frame>
  )
}

const STATUS: Record<string, [string, string, string]> = {
  lit: ['LIT', 'ĐÃ SÁNG', 'text-down'],
  clear: ['CLEAR', 'CHƯA SÁNG', 'text-up'],
  note: ['READ NOTE', 'THEO GHI CHÚ', 'text-ink-3'],
}

/** 5. Kill KPIs and signposts, the VIC-GROUP risk chain stage, the playbook line. */
export function VinKpis({ size }: WidgetProps) {
  const T = useT()
  const v = useVin('kill KPIs')
  const ch = useSource<Chains>('eq.addon.chains')
  const chain = ch.data?.chains.find((c) => c.id === 'VIC-GROUP')
  const k = v.d?.kpis
  const pb = v.d?.playbook
  return (
    <Frame title={T('Add-on Vingroup · kill KPIs and signposts', 'Add-on Vingroup · KPI dừng và tín hiệu')} size={size} src='vault frameworks/Vingroup.md, invest risk chains, playbooks.yml' asOf={k?.date} head={k && <Excerpt date={k.date} />}>
      {v.el ?? (
        <>
          <div className='px-3 pt-1.5 text-[10.5px] text-ink-3'>
            {T('Any one lit → re-read the group; context, not a trade signal. Status is checked on data only where the cache holds the KPI; the rest read from the note.', 'Một KPI sáng → đọc lại cả tập đoàn; là bối cảnh, không phải tín hiệu giao dịch. Chỉ KPI có trong cache mới được kiểm trên dữ liệu; còn lại đọc theo ghi chú.')}
          </div>
          <table className='w-full text-[11.5px]'>
            <tbody>
              {k?.items.map((x, i) => {
                const [en, vi, cls] = STATUS[x.status] ?? STATUS.note
                return (
                  <tr key={i} className='border-t border-desk-rule/60 align-top'>
                    <td className={cn(td, 'w-[88px] py-1 font-mono text-[10.5px] whitespace-nowrap', cls)}>{T(en, vi)}</td>
                    <td className={cn(td, 'py-1 text-left')}>
                      <Inline text={x.text} />
                      {x.check && <div className='font-mono text-[10.5px] text-ink-3'>{T('data', 'dữ liệu')}: {x.check}</div>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className='border-t border-desk-rule px-3 py-1.5 text-[11.5px]'>
            <div className='flex items-baseline gap-2'>
              <b className='text-ink-2'>{T('Risk chain VIC-GROUP', 'Chuỗi rủi ro VIC-GROUP')}</b>
              <span className='font-mono text-[10.5px] text-ink-3'>{ch.meta?.cmd ?? 'invest risk chains'}{chain ? ` · ${ch.data?.as_of}` : ''}</span>
            </div>
            {gate(ch, 'risk chains') ??
              (chain ? (
                <>
                  <div>
                    <b className={chain.stage_key === 'CASCADE' || chain.stage_key === 'DOMESTIC' ? 'text-down' : chain.stage_key === 'HEAD' ? 'text-sym' : 'text-ink'}>{chain.stage_key}</b>{' '}
                    <span className='text-ink-2'>
                      {chain.lit}/{chain.known} {T('links lit', 'mắt xích sáng')} · P(VNINDEX −10% 6m) {(chain.p_event * 100).toFixed(0)}% · P({T('next link', 'mắt xích kế')}) {(chain.p_next * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className='flex flex-wrap gap-x-3 text-[11px]'>
                    {chain.links.map((l) => (
                      <span key={l.id} className={l.level > 0 ? 'text-down' : 'text-ink-3'} title={`${l.evidence} · ${l.as_of}`}>
                        {l.level > 0 ? '●' : '○'} {l.name}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <div className='text-ink-3'>{T('VIC-GROUP not on the chain board', 'VIC-GROUP không có trên bảng chuỗi')}</div>
              ))}
          </div>
          {pb && (
            <div className='border-t border-desk-rule px-3 py-1.5 text-[11.5px]'>
              <div>
                <b className='text-ink-2'>{T('Playbook', 'Playbook')}</b> <span className='font-mono text-fn'>{pb.id}</span>{' '}
                <span className='rounded bg-desk-chip px-1 text-[10.5px] text-sym'>{pb.status}</span> <span className='text-ink-3'>· {pb.instrument} · {pb.horizon} · playbooks.yml</span>
              </div>
              {pb.hypothesis && (
                <div className='text-ink-3'>
                  {T('Forward log', 'Nhật ký forward')}: <span className='font-mono'>{pb.hypothesis.id.slice(0, 11)}</span> {pb.hypothesis.title} ({pb.hypothesis.status}, {pb.hypothesis.date})
                </div>
              )}
              {pb.answer && <div className='pt-1 text-ink-2'><Inline text={pb.answer} /> <Excerpt date={pb.date} /></div>}
            </div>
          )}
        </>
      )}
    </Frame>
  )
}

/** 6. Index weight: VIC and the family in HOSE and VN30, and the desk's chain read (VIC Risks). */
export function VinWeight({ size }: WidgetProps) {
  const T = useT()
  const v = useVin('index weight')
  const w = v.d?.weight
  return (
    <Frame title={T('Add-on Vingroup · index weight', 'Add-on Vingroup · tỷ trọng chỉ số')} size={size} src='vault VIC Risks.md' asOf={w?.date} head={w && <Excerpt date={w.date} />}>
      {v.el ?? (
        <div className='space-y-2 px-3 py-2 text-[11.5px] leading-relaxed text-ink-2'>
          {w?.text ? <Inline text={w.text} /> : <span className='text-ink-3'>{T('no weight paragraph in VIC Risks', 'VIC Risks chưa có đoạn tỷ trọng')}</span>}
          {w?.chain_text && <div className='border-t border-desk-rule pt-2'><Inline text={w.chain_text} /></div>}
          <div className='text-[10.5px] text-ink-3'>
            {T('Desk calculations and estimates as written in the note; official VN30 weights are a gap.', 'Số tính và ước lượng của desk như trong ghi chú; tỷ trọng VN30 chính thức còn thiếu.')}
          </div>
        </div>
      )}
    </Frame>
  )
}
