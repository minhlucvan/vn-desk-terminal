// Shared helpers for the PORT and RES areas. Display only: every number comes from an invest source.
import { useState, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useSource, useVault, type Params } from '@/data/api'
import { Failed, Frame, Loading, type Size } from '@/widgets/frame'
import { cn } from '@/lib/utils'

/** One source with its loading / error gate and the command line for the frame. */
export function useOr<T>(name: string, cmd: string, params?: Params) {
  const q = useSource<T>(name, params)
  const gate = q.isLoading ? <Loading what={cmd} /> : q.error ? <Failed what={cmd} error={q.error} /> : null
  return { d: q.data, gate, src: cmd, meta: q.meta }
}

/** A pane with no read-only source yet. */
export function NotAvailable({ title, size, why, src = 'not available' }: { title: string; size: Size; why: string; src?: string }) {
  return (
    <Frame title={title} size={size} src={src}>
      <div className='p-3 text-[12px] text-ink-3'>Not available yet: {why}</div>
    </Frame>
  )
}

/** Colour of a desk status word (OK / WATCH / BREACH, green / amber / red, …). */
export function tone(s: string | null | undefined) {
  const v = String(s ?? '').toLowerCase()
  if (['ok', 'green', 'normal', 'intact', 'core', 'proven', 'on track', 'approved', 'supported', 'measured', 'sourced'].some((w) => v === w || v.startsWith(w)))
    return 'text-up'
  if (['breach', 'red', 'emergency', 'broken', 'review', 'retired', 'denied', 'wrong', 'off track', 'killed', 'not supported'].some((w) => v === w || v.startsWith(w)))
    return 'text-down'
  if (['watch', 'amber', 'edge', 'at_risk', 'trial', 'experience', 'stale', 'lore', 'running'].some((w) => v === w || v.startsWith(w))) return 'text-sym'
  return 'text-ink-2'
}

export function Chip({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cn('inline-block rounded bg-desk-chip px-1.5 text-[11px] leading-[18px]', className)}>
      {children}
    </span>
  )
}

/** Tabs inside a pane head. */
export function useTabs<T extends string>(tabs: readonly T[], first?: T) {
  const [tab, setTab] = useState<T>(first ?? tabs[0])
  const head = (
    <span className='flex gap-1'>
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => setTab(t)}
          className={cn('rounded px-1.5 text-[11px] leading-[18px]', t === tab ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink-2')}
        >
          {t}
        </button>
      ))}
    </span>
  )
  return { tab, head, setTab }
}

/** Splits a vault note into its front matter (key: value lines) and body. */
export function splitFront(md: string): { front: Record<string, string>; body: string } {
  const m = md.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!m) return { front: {}, body: md }
  const front: Record<string, string> = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0 && !line.startsWith(' ')) front[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
  return { front, body: md.slice(m[0].length) }
}

/** Path of a kb note relative to knowledge/ (kb rows carry an absolute path). */
export const vaultRel = (p: string | undefined) => (p ? p.slice(p.indexOf('knowledge/') + 'knowledge/'.length) : undefined)

export function Markdown({ md }: { md: string }) {
  return (
    <div className='desk-md text-[12px] leading-[1.5] text-ink [&_a]:text-fn [&_code]:text-sym [&_h1]:mb-2 [&_h1]:text-[14px] [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:mb-1 [&_h2]:text-[12.5px] [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:font-semibold [&_li]:ml-4 [&_li]:list-disc [&_p]:my-1.5 [&_table]:my-2 [&_table]:w-full [&_td]:border-t [&_td]:border-desk-rule [&_td]:px-1.5 [&_td]:py-0.5 [&_th]:px-1.5 [&_th]:text-left [&_th]:text-ink-2'>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {md.replace(/<!--[\s\S]*?-->/g, '').replace(/\[\[([^\]|]+)(\|([^\]]+))?\]\]/g, (_, a: string, __, b?: string) => b ?? a.split('/').pop() ?? a)}
      </ReactMarkdown>
    </div>
  )
}

/** A vault note: front matter as chips, the body as markdown. */
export function VaultNote({ path, empty = 'Pick a row to read its note.' }: { path?: string; empty?: string }) {
  const q = useVault(path)
  if (!path) return <div className='p-3 text-ink-3'>{empty}</div>
  if (q.isLoading) return <Loading what={path} />
  if (q.error) return <Failed what={path} error={q.error} />
  const { front, body } = splitFront(q.data ?? '')
  return (
    <div className='p-3'>
      {Object.keys(front).length > 0 && (
        <div className='mb-2 flex flex-wrap gap-1'>
          {Object.entries(front)
            .filter(([k]) => !['aliases', 'tags'].includes(k))
            .map(([k, v]) => (
              <Chip key={k} className='text-ink-2'>
                {k}: <span className={cn('text-ink', k === 'status' && tone(v))}>{v}</span>
              </Chip>
            ))}
        </div>
      )}
      <Markdown md={body} />
    </div>
  )
}

/** Weight bar with a cap tick (both 0–1 of NAV, as given). */
export function CapBar({ value, cap, max = 1 }: { value: number; cap?: number; max?: number }) {
  const w = (x: number) => `${Math.max(0, Math.min(1, x / max)) * 100}%`
  return (
    <span className='relative inline-block h-[6px] w-full rounded bg-desk-chip align-middle'>
      <span className='absolute top-0 left-0 block h-[6px] rounded bg-fn' style={{ width: w(value) }} />
      {cap !== undefined && <span className='absolute -top-[2px] block h-[10px] w-[2px] bg-sym' style={{ left: w(cap) }} />}
    </span>
  )
}

export const vnd = (x: number | null | undefined) => (x == null ? '–' : `${Math.round(x).toLocaleString('en-US')} ₫`)
export const num = (x: number | null | undefined, d = 2) => (x == null ? '–' : x.toFixed(d))
