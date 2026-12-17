// Helpers shared by the MAC and LIQ areas (both owned here). Formatting only: every number comes from an
// `invest` source or a vault note written by the desk. Nothing here can trade.
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useSource, useVault, type Meta } from '@/data/api'
import { Failed, Frame, Loading, type Size } from '@/widgets/frame'
import { cn } from '@/lib/utils'

export type P = { size: Size; params?: Record<string, string> }

/** One source plus the loading / error gate and the command for the source line. */
export function useOr<T>(name: string, cmd: string, params?: Record<string, string | number | undefined>) {
  const q = useSource<T>(name, params)
  const gate = q.isLoading ? <Loading what={cmd} /> : q.error ? <Failed what={cmd} error={q.error} /> : null
  return { d: q.data, gate, src: cmd, meta: q.meta as Meta | undefined }
}

/** A pane with no read-only source yet. */
export function NotAvailable({ title, size, src, why }: { title: string; size: Size; src: string; why: string }) {
  return (
    <Frame title={title} size={size} src={src}>
      <div className='p-3 text-ink-3'>Not available yet: {why}</div>
    </Frame>
  )
}

// ---------- number formatting (no arithmetic beyond scaling for display)
export const n = (x: number | null | undefined, d = 2) => (x == null || Number.isNaN(x) ? '–' : x.toFixed(d))
export const sg = (x: number | null | undefined, d = 2) => (x == null || Number.isNaN(x) ? '–' : `${x > 0 ? '+' : ''}${x.toFixed(d)}`)
export const pc = (x: number | null | undefined, d = 1, sign = true) =>
  x == null || Number.isNaN(x) ? '–' : `${sign && x > 0 ? '+' : ''}${(x * 100).toFixed(d)}%`
export const cls = (x: number | null | undefined) => (x == null ? 'text-ink-3' : x > 0 ? 'text-up' : x < 0 ? 'text-down' : 'text-ink-2')
export const big = (x: number | null | undefined) => {
  if (x == null || Number.isNaN(x)) return '–'
  const a = Math.abs(x)
  return a >= 1e12 ? `${(x / 1e12).toFixed(1)}tn` : a >= 1e9 ? `${(x / 1e9).toFixed(0)}bn` : a >= 1e6 ? `${(x / 1e6).toFixed(1)}M` : x.toFixed(0)
}
export const bn = (x: number | null | undefined, d = 0) =>
  x == null || Number.isNaN(x) ? '–' : `${x > 0 ? '+' : ''}${x.toLocaleString('en-US', { maximumFractionDigits: d })}`

/** Words that read good / bad / neutral get a colour. */
export function tone(s: string | undefined | null) {
  const t = (s ?? '').toLowerCase()
  if (/(supportive|positive|overweight|easing|\bin\b|^in$|steady|good|open|room)/.test(t)) return 'text-up'
  if (/(headwind|negative|underweight|tighten|out|stuck|risk|bad|breach|red)/.test(t)) return 'text-down'
  return 'text-ink-2'
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('rounded bg-desk-chip px-1.5 py-[1px] text-[11px]', className)}>{children}</span>
}

/** Score bar −m…+m drawn around a centre line (display of a given score). */
export function ScoreBar({ v, m = 2 }: { v: number | null | undefined; m?: number }) {
  if (v == null) return <span className='text-ink-3'>–</span>
  const w = Math.min(1, Math.abs(v) / m) * 50
  return (
    <span className='relative inline-block h-2 w-24 rounded bg-desk-chip align-middle'>
      <span className='absolute top-0 h-2 w-px bg-ink-3' style={{ left: '50%' }} />
      <span
        className={cn('absolute top-0 h-2 rounded', v >= 0 ? 'bg-up' : 'bg-down')}
        style={v >= 0 ? { left: '50%', width: `${w}%` } : { left: `${50 - w}%`, width: `${w}%` }}
      />
    </span>
  )
}

// ---------- vault notes
/** Cut one section out of a markdown note: from the heading that starts with `heading` to the next heading of the
 *  same or higher level. `first` takes the first sub-heading block under the section instead (e.g. the newest read). */
export function section(md: string, heading: string, first?: boolean): string | null {
  const lines = md.split('\n')
  const i = lines.findIndex((l) => /^#{1,6} /.test(l) && l.replace(/^#+ /, '').startsWith(heading))
  if (i < 0) return null
  const lvl = lines[i].match(/^#+/)![0].length
  let j = i + 1
  while (j < lines.length && !(/^#{1,6} /.test(lines[j]) && lines[j].match(/^#+/)![0].length <= lvl)) j++
  const body = lines.slice(i + 1, j)
  if (!first) return body.join('\n')
  const k = body.findIndex((l) => /^#{1,6} /.test(l))
  if (k < 0) return body.join('\n')
  const sub = body[k].match(/^#+/)![0].length
  let e = k + 1
  while (e < body.length && !(/^#{1,6} /.test(body[e]) && body[e].match(/^#+/)![0].length <= sub)) e++
  return body.slice(k, e).join('\n')
}

const clean = (md: string) =>
  md
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')

export function Md({ text }: { text: string }) {
  return (
    <div className='md px-3 py-2 text-[12px] leading-relaxed [&_table]:w-full [&_td]:border-t [&_td]:border-desk-rule/60 [&_td]:px-1.5 [&_td]:py-1 [&_td]:align-top [&_th]:px-1.5 [&_th]:py-1 [&_th]:text-left [&_th]:font-medium [&_th]:text-ink-2'>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{clean(text)}</ReactMarkdown>
    </div>
  )
}

/** A pane that shows one section of a vault note (written by the desk's loops; read-only here). */
export function VaultPane(props: { title: string; size: Size; path: string | undefined; heading?: string; first?: boolean; note?: string }) {
  const { title, size, path, heading, first, note } = props
  const q = useVault(path)
  const src = `vault ${path ?? '…'}${heading ? ` § ${heading}` : ''}`
  if (!path || q.isLoading) return <Frame title={title} size={size} src={src}><Loading what={path ?? 'note'} /></Frame>
  if (q.error || !q.data) return <Frame title={title} size={size} src={src}><Failed what={path} error={q.error} /></Frame>
  const body = heading ? section(q.data, heading, first) : q.data
  return (
    <Frame title={title} size={size} src={src}>
      {note && <div className='px-3 pt-2 text-[11px] text-ink-3'>{note}</div>}
      {body ? <Md text={size === 'M' ? body.slice(0, 1200) : body} /> : <div className='p-3 text-ink-3'>Section “{heading}” not found in the note.</div>}
    </Frame>
  )
}
