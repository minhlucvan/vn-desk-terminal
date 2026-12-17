import { isNoDesk } from '@/data/api'
import type { ReactNode } from 'react'
import type { Meta } from '@/data/api'
import { cn } from '@/lib/utils'
import { getLang, t, useLang } from '@/lib/i18n'

export type Size = 'S' | 'M' | 'L'

// Every widget carries its source and as-of (DESIGN_DASHBOARD_UI.md §5). No order control, ever.
export function Frame(props: {
  title: string
  size: Size
  src: string
  meta?: Meta
  asOf?: string
  head?: ReactNode
  children: ReactNode
  className?: string
}) {
  const { size, src, meta, asOf, head, children, className } = props
  useLang()
  const title = t(props.title)
  const cmd = meta?.cmd ?? src
  const age = meta ? ageText(meta) : ''
  const source = (
    <span
      className={cn('truncate font-mono text-[10.5px] text-ink-3', meta?.stale && 'text-sym')}
      title={`${cmd}${asOf ? ` · ${t('as of')} ${asOf}` : ''}${age ? ` · ${t('fetched')} ${age}` : ''}${meta?.stale ? ` · ${t('stale, refreshing')}` : ''}`}
    >
      {cmd}
      {asOf ? ` · ${asOf}` : ''}
    </span>
  )
  // S is inline in a sentence: a widget only reaches here at S while loading or on an error.
  if (size === 'S') return <span className='rounded bg-desk-chip px-1.5 text-[11.5px] text-ink-3'>{title} …</span>
  if (size === 'L')
    return (
      <section className={cn('flex min-h-0 min-w-0 flex-col rounded-md border border-desk-rule bg-desk-panel', className)}>
        <header className='flex h-8 flex-none items-center gap-2 border-b border-desk-rule px-3'>
          <b className='flex-none whitespace-nowrap text-[12.5px] font-semibold'>{title}</b>
          {head}
          <span className='ml-auto min-w-0'>{source}</span>
        </header>
        <div className='min-h-0 flex-1 overflow-auto'>{children}</div>
      </section>
    )
  return (
    <section className={cn('rounded-md border border-desk-rule bg-desk-panel', className)}>
      <header className='flex items-center gap-2 px-3 pt-2'>
        <b className='text-[12px] font-semibold'>{title}</b>
        {head}
      </header>
      <div className='px-3 py-2'>{children}</div>
      <footer className='border-t border-desk-rule px-3 py-1'>{source}</footer>
    </section>
  )
}

export function Loading({ what }: { what: string }) {
  return <div className='p-3 text-ink-3'>{t('Loading')} {t(what)}…</div>
}
export function Failed({ what, error }: { what: string; error: unknown }) {
  if (isNoDesk(error)) return <div className='p-3 text-ink-3'>{t('No data yet: connect a desk to fill this widget.')}</div>
  return (
    <div className='p-3 text-down'>
      {t(what)} {t('did not load')}: {String((error as Error)?.message ?? error)}
    </div>
  )
}

export function Kv({ k, v, className }: { k: string; v: ReactNode; className?: string }) {
  return (
    <div className='flex justify-between gap-3 py-[3px]'>
      <span className='text-ink-2'>{t(k)}</span>
      <b className={cn('font-semibold', className)}>{v}</b>
    </div>
  )
}

export const th = 'px-2 py-1.5 text-right font-medium text-ink-2 first:pl-3 first:text-left last:pr-3'
export const td = 'px-2 py-1.5 text-right first:pl-3 first:text-left last:pr-3'

export function ageText(m: Meta) {
  if (m.fixture) return 'fixture'
  const a = m.age_s
  if (getLang() === 'vi') return a < 60 ? `${a} giây trước` : a < 3600 ? `${Math.round(a / 60)} phút trước` : `${Math.round(a / 3600)} giờ trước`
  return a < 60 ? `${a}s ago` : a < 3600 ? `${Math.round(a / 60)}m ago` : `${Math.round(a / 3600)}h ago`
}
