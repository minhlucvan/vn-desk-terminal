// Generative UI for ASK (server/app/genui.py has the spec). The model composes a view from a fixed set
// of blocks; every figure is a binding {src, params, path} that this page resolves from the desk source
// itself, so a view never shows a number the model typed. Formatting only: no arithmetic here.
import { getLang } from '@/lib/i18n'
import { Fragment } from 'react'
import { useNavigate } from '@tanstack/react-router'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useSource, useTickers, type Meta } from '@/data/api'
import { pct, price, signClass } from '@/lib/format'
import { cn } from '@/lib/utils'
import { parseCommand, targetPath } from '@/nav/command'
import { EChart } from '@/widgets/charts'
import { WidgetView } from '@/widgets/registry'

export type Bind = { src: string; params?: Record<string, string>; path?: string }
type Fmt = 'num' | 'int' | 'pct' | 'pctpt' | 'vnd' | 'bn' | 'price' | 'x' | 'date' | 'text'
type Col = { key: string; label?: string; fmt?: Fmt; signed?: boolean }
export type Block =
  | { type: 'stats'; items: { label: string; bind: Bind; fmt?: Fmt; signed?: boolean }[] }
  | { type: 'table'; bind: Bind; columns: Col[]; limit?: number; sym_key?: string }
  | { type: 'chart'; bind: Bind; kind?: 'line' | 'bar'; x: string; y: string[]; title?: string }
  | { type: 'note'; tone: 'fact' | 'desk' | 'read' | 'warn'; md: string }
  | { type: 'widget'; widget: string; params?: Record<string, string>; size?: 'S' | 'M' }
  | { type: 'links'; items: { label: string; go: string }[] }
  | { type: 'row'; blocks: Block[] }
export type UiSpec = { title?: string | null; blocks: Block[] }

const MISSING = Symbol('missing')

/** Dotted path, numeric parts index lists: the same rule as genui.walk on the server. */
export function walk(data: unknown, path?: string): unknown {
  let cur: unknown = data
  for (const part of (path ?? '').split('.').filter(Boolean)) {
    if (Array.isArray(cur) && /^-?\d+$/.test(part)) {
      const i = Number(part)
      cur = cur[i < 0 ? cur.length + i : i]
    } else if (cur && typeof cur === 'object' && part in (cur as object)) cur = (cur as Record<string, unknown>)[part]
    else return MISSING
    if (cur === undefined) return MISSING
  }
  return cur
}

export function rowsOf(v: unknown): Record<string, unknown>[] {
  if (Array.isArray(v)) return v.map((r) => (r && typeof r === 'object' ? (r as Record<string, unknown>) : { value: r }))
  if (v && typeof v === 'object')
    return Object.entries(v).map(([key, r]) => ({ key, ...(r && typeof r === 'object' ? (r as object) : { value: r }) }))
  return []
}

export function fmtValue(v: unknown, f: Fmt = 'num'): string {
  if (v === MISSING || v === null || v === undefined) return '–'
  if (typeof v !== 'number') return String(v)
  switch (f) {
    case 'int':
      return Math.round(v).toLocaleString('en-US')
    case 'pct':
      return pct(v, 1, false)
    case 'pctpt':
      return `${v.toFixed(1)}%`
    case 'vnd':
      return Math.abs(v) >= 1e9 ? `${(v / 1e9).toFixed(2)}bn ₫` : Math.abs(v) >= 1e6 ? `${(v / 1e6).toFixed(1)}M ₫` : `${v.toLocaleString('en-US')} ₫`
    case 'bn':
      return `${v.toLocaleString('en-US', { maximumFractionDigits: 1 })} bn`
    case 'price':
      return price(v)
    case 'x':
      return `${v.toFixed(2)}×`
    case 'text':
    case 'date':
      return String(v)
    default:
      return Math.abs(v) >= 1000 ? v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : v.toLocaleString('en-US', { maximumFractionDigits: 3 })
  }
}

const tint = (v: unknown, signed?: boolean) => (signed && typeof v === 'number' ? signClass(v) : '')

function useBind(b: Bind) {
  const q = useSource<unknown>(b.src, b.params)
  return { value: q.data === undefined ? undefined : walk(q.data, b.path), meta: q.meta, loading: q.isLoading, error: q.error as Error | null }
}

function SrcLine({ meta, error }: { meta?: Meta; error?: Error | null }) {
  if (error) return <div className='text-[10.5px] text-down'>{error.message}</div>
  if (!meta) return null
  return (
    <div className='font-mono text-[10px] text-ink-3'>
      {meta.cmd} · {getLang() === 'vi' ? (meta.age_s < 90 ? `${meta.age_s} giây trước` : `${Math.round(meta.age_s / 60)} phút trước`) : `${meta.age_s < 90 ? `${meta.age_s}s` : `${Math.round(meta.age_s / 60)}m`} ago`}
    </div>
  )
}

function Stat({ it }: { it: { label: string; bind: Bind; fmt?: Fmt; signed?: boolean } }) {
  const { value, loading, meta } = useBind(it.bind)
  return (
    <div className='min-w-[110px] flex-1 rounded border border-desk-rule bg-desk-bg px-2.5 py-1.5' title={meta?.cmd}>
      <div className='text-[10.5px] text-ink-3 uppercase'>{it.label}</div>
      <div className={cn('font-mono text-[15px] font-semibold tabular-nums', tint(value, it.signed))}>{loading ? '…' : fmtValue(value, it.fmt)}</div>
    </div>
  )
}

function Stats({ b }: { b: Extract<Block, { type: 'stats' }> }) {
  const srcs = [...new Set(b.items.map((i) => i.bind.src))]
  return (
    <div className='flex flex-col gap-1'>
      <div className='flex flex-wrap gap-2'>
        {b.items.map((it, i) => (
          <Stat key={i} it={it} />
        ))}
      </div>
      {srcs.map((s) => (
        <SrcOf key={s} bind={b.items.find((i) => i.bind.src === s)!.bind} />
      ))}
    </div>
  )
}

function SrcOf({ bind }: { bind: Bind }) {
  const { meta, error } = useBind(bind)
  return <SrcLine meta={meta} error={error} />
}

function Table({ b }: { b: Extract<Block, { type: 'table' }> }) {
  const { value, meta, loading, error } = useBind(b.bind)
  const nav = useNavigate()
  const rows = rowsOf(value)
  const shown = rows.slice(0, b.limit ?? 20)
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <div className='overflow-auto rounded border border-desk-rule'>
        <table className='w-full text-[11.5px]'>
          <thead className='bg-desk-chip text-ink-3'>
            <tr>
              {b.columns.map((c) => (
                <th key={c.key} className='px-2 py-1 text-left font-medium whitespace-nowrap'>
                  {c.label ?? c.key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className='px-2 py-1 text-ink-3' colSpan={b.columns.length}>
                  …
                </td>
              </tr>
            )}
            {shown.map((r, i) => (
              <tr key={i} className='border-t border-desk-rule'>
                {b.columns.map((c) => {
                  const v = walk(r, c.key)
                  const sym = b.sym_key === c.key && typeof v === 'string'
                  return (
                    <td key={c.key} className={cn('px-2 py-0.5 font-mono tabular-nums whitespace-nowrap', tint(v, c.signed))}>
                      {sym ? (
                        <button className='text-sym hover:underline' onClick={() => nav({ to: targetPath({ area: 'EQ', fn: 'DES', sym: v as string }) })}>
                          {v as string}
                        </button>
                      ) : (
                        fmtValue(v, c.fmt ?? (typeof v === 'number' ? 'num' : 'text'))
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SrcLine meta={meta} error={error} />
      {rows.length > shown.length && <div className='text-[10.5px] text-ink-3'>{shown.length} of {rows.length} rows</div>}
    </div>
  )
}

function Chart({ b }: { b: Extract<Block, { type: 'chart' }> }) {
  const { value, meta, error } = useBind(b.bind)
  const rows = rowsOf(value)
  const xs = rows.map((r) => fmtValue(walk(r, b.x), 'text'))
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      {b.title && <div className='text-[11px] font-semibold text-ink-2'>{b.title}</div>}
      <div className='h-[200px] rounded border border-desk-rule bg-desk-bg'>
        <EChart
          option={{
            legend: b.y.length > 1 ? { top: 0, textStyle: { color: '#8b919c' } } : undefined,
            tooltip: { trigger: 'axis' },
            xAxis: { type: 'category', data: xs, axisLabel: { color: '#8b919c' } },
            yAxis: { type: 'value', splitLine: { lineStyle: { color: '#20242c' } }, axisLabel: { color: '#8b919c' } },
            series: b.y.map((k) => ({
              name: k,
              type: b.kind ?? 'line',
              showSymbol: false,
              data: rows.map((r) => {
                const v = walk(r, k)
                return typeof v === 'number' ? v : null
              }),
            })),
          }}
          className='h-full w-full'
        />
      </div>
      <SrcLine meta={meta} error={error} />
    </div>
  )
}

const TONE: Record<string, [string, string]> = {
  fact: ['Fact', 'border-l-ink-3'],
  desk: ['Desk view', 'border-l-fn'],
  read: ['My read', 'border-l-sym'],
  warn: ['Watch', 'border-l-down'],
}

function Note({ b }: { b: Extract<Block, { type: 'note' }> }) {
  const [label, cls] = TONE[b.tone] ?? TONE.fact
  return (
    <div className={cn('rounded border border-l-[3px] border-desk-rule bg-desk-bg px-2.5 py-1.5', cls)}>
      <div className='text-[10px] font-semibold tracking-wide text-ink-3 uppercase'>{label}</div>
      <div className='md leading-relaxed'>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{b.md}</ReactMarkdown>
      </div>
    </div>
  )
}

function Links({ b }: { b: Extract<Block, { type: 'links' }> }) {
  const nav = useNavigate()
  const tickers = useTickers()
  const isTicker = (s: string) => !!tickers.data?.some((t) => t.s === s)
  return (
    <div className='flex flex-wrap gap-1.5'>
      {b.items.map((it, i) => {
        const p = parseCommand(it.go, isTicker)
        return (
          <button
            key={i}
            disabled={p.kind !== 'go'}
            title={it.go}
            onClick={() => p.kind === 'go' && nav({ to: targetPath(p.target) })}
            className='rounded border border-desk-rule px-2 py-0.5 text-[11.5px] text-ink-2 hover:border-fn hover:text-ink disabled:opacity-40'
          >
            {it.label} <span className='font-mono text-[10px] text-ink-3'>{it.go}</span>
          </button>
        )
      })}
    </div>
  )
}

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case 'stats':
      return <Stats b={b} />
    case 'table':
      return <Table b={b} />
    case 'chart':
      return <Chart b={b} />
    case 'note':
      return <Note b={b} />
    case 'widget':
      return <WidgetView widget={b.widget} params={b.params ?? {}} size={b.size ?? 'M'} />
    case 'links':
      return <Links b={b} />
    case 'row':
      return (
        <div className='grid gap-3' style={{ gridTemplateColumns: `repeat(${Math.min(b.blocks.length, 3)}, minmax(0, 1fr))` }}>
          {b.blocks.map((k, i) => (
            <Fragment key={i}>{k.type === 'row' ? null : <BlockView b={k} />}</Fragment>
          ))}
        </div>
      )
    default:
      return <div className='text-down'>Unknown block</div>
  }
}

/** A composed view: title + blocks, each figure read live from its desk source. */
export function UiView({ spec, className }: { spec: UiSpec; className?: string }) {
  return (
    <section className={cn('flex flex-col gap-3 rounded-md border border-desk-rule bg-desk-panel p-3', className)}>
      {spec.title && <div className='text-[12.5px] font-semibold'>{spec.title}</div>}
      {spec.blocks.map((b, i) => (
        <BlockView key={i} b={b} />
      ))}
    </section>
  )
}
