// Shared helpers for the eq2 screens (OWN REL CHN RISK DEAL NOTE). Formatting only: every number
// comes from an `invest` source or a vault note as given.
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useSource, useVault, type Deals } from '@/data/api'
import { Failed, Loading } from '@/widgets/frame'

export const symOf = (params?: Record<string, string>) => (params?.symbol ?? 'FPT').toUpperCase()

/** A pane with no source: says why. */
export function NA({ why }: { why: string }) {
  return <div className='p-3 text-[12px] text-ink-3'>not available yet: {why}</div>
}

/** loading / error gate for a query-like object. */
export function gate(q: { isLoading: boolean; error: unknown }, what: string): ReactNode | null {
  if (q.isLoading) return <Loading what={what} />
  if (q.error) return <Failed what={what} error={q.error} />
  return null
}

const TICKER = /^[A-Z0-9]{3}$/

/** Obsidian wikilinks -> markdown links with a wiki: scheme (rendered by `Md`). */
function wikify(text: string) {
  return text
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/<!--\s*auto:(start|end)\s*-->/g, '')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, t, l) => `[${l}](wiki:${encodeURIComponent(t)})`)
    .replace(/\[\[([^\]]+)\]\]/g, (_, t) => `[${t}](wiki:${encodeURIComponent(t)})`)
}

/** Markdown from the vault or a library (react-markdown + remark-gfm). Ticker links open that company;
 *  `onWiki` gets other wikilink targets (e.g. a dossier page). */
export function Md({ text, fn = 'DES', onWiki, className }: { text: string; fn?: string; onWiki?: (target: string) => void; className?: string }) {
  return (
    <div className={className ?? 'md px-3 py-2 text-[12px] leading-relaxed'}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(u) => u}
        components={{
          a: ({ href, children }) => {
            if (href?.startsWith('wiki:')) {
              const t = decodeURIComponent(href.slice(5))
              if (TICKER.test(t))
                return (
                  <Link to='/EQ/$fn/$sym' params={{ fn, sym: t }} className='text-sym'>
                    {children}
                  </Link>
                )
              if (onWiki)
                return (
                  <a href='#' onClick={(e) => {
                      e.preventDefault()
                      onWiki(t)
                    }} className='text-fn'>
                    {children}
                  </a>
                )
              return <span className='text-fn'>{children}</span>
            }
            return (
              <a href={href} target='_blank' rel='noreferrer'>
                {children}
              </a>
            )
          },
        }}
      >
        {wikify(text)}
      </ReactMarkdown>
    </div>
  )
}

/** One dossier page: knowledge/companies/SYM/SYM <page>.md (page '' = the hub). */
export function useNote(sym: string, page: string) {
  return useVault(`companies/${sym}/${sym}${page ? ' ' + page : ''}.md`)
}

/** Split a note into its sections by heading ('## X' or '### X'); key = heading text. */
export function sections(md: string, level = 2): Record<string, string> {
  const out: Record<string, string> = {}
  const mark = '#'.repeat(level) + ' '
  let cur = '_top'
  for (const line of md.split('\n')) {
    if (line.startsWith(mark)) {
      cur = line.slice(mark.length).trim()
      out[cur] = ''
    } else out[cur] = (out[cur] ?? '') + line + '\n'
  }
  return out
}

/** The section whose heading starts with one of the given words (case-insensitive). */
export function pick(sec: Record<string, string>, ...starts: string[]) {
  const k = Object.keys(sec).find((h) => starts.some((s) => h.toLowerCase().startsWith(s.toLowerCase())))
  return k ? { heading: k, body: sec[k].trim() } : undefined
}

/** The active thesis id for a symbol, from `invest deals watch` (core source `deals`). */
export function useThesisId(sym: string) {
  const q = useSource<Deals>('deals')
  const row = q.data?.rows.find((r) => r.symbol === sym)
  return { id: row?.thesis, row, q }
}

/** Number as given, trimmed for a table cell (no arithmetic beyond display rounding). */
export function num(v: unknown, d = 3): string {
  if (v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v))) return '–'
  if (typeof v !== 'number') return String(v)
  const a = Math.abs(v)
  if (a >= 1000) return v.toLocaleString('en-US', { maximumFractionDigits: 0 })
  if (a >= 10) return v.toFixed(1)
  return Number(v.toFixed(d)).toString()
}

export const pct0 = (v: number | null | undefined) => (v === null || v === undefined ? '–' : `${(v * 100).toFixed(0)}%`)
