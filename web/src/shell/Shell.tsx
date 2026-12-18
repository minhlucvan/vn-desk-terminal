// The shell every screen shares (DESIGN_DASHBOARD_UI.md §3): rail, command line, function bar,
// screen, status line, alerts drawer. Read-only: nothing here can place an order.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useDeskStatus, useSource, useTickers, type Agenda } from '@/data/api'
import { SetupScreen } from './Setup'
import { AREA, AREAS, groupWord } from '@/nav/catalog'
import { setGroup, useGroup } from '@/areas/sec/widgets'
import { setCommodity, useCommodity } from '@/areas/com/widgets'
import { parseCommand, targetPath, type Target } from '@/nav/command'
import { search, type Hit, type Kind } from '@/nav/search'
import { AREA_WIDGETS } from '@/areas'
import { ScreenView, screenSource } from '@/screens/screens'
import { cn } from '@/lib/utils'
import { setLang, t, useLang } from '@/lib/i18n'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'

/** page: a full page shown in place of the screen grid (e.g. one research item). */
export function Shell({ area, fn, sym, page }: Target & { page?: React.ReactNode }) {
  const nav = useNavigate()
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const a = AREA[area]
  const desk = useDeskStatus()
  useLang()
  // No desk (or no server): show the setup screen in place of data screens; the widget catalogue still works.
  const blank = desk.data && !desk.data.ok && !(area === 'RPT' && fn === 'WDG')

  const go = (t: Target, remember = true) => {
    if (remember) pushRecent(t)
    if (t.group) setGroup(t.group)
    if (t.com) setCommodity(t.com)
    nav({ to: targetPath(t) })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input,textarea,[contenteditable]')
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
        return
      }
      if (typing) return
      if (e.key === '/') {
        e.preventDefault()
        inputRef.current?.focus()
      } else if (e.key === 'Escape') setAlertsOpen(false)
      else if (e.key.toLowerCase() === 'a' && !e.metaKey && !e.ctrlKey) setAlertsOpen((o) => !o)
      else if ((e.key === '[' || e.key === ']') && a) {
        const i = a.fns.findIndex((f) => f.code === fn)
        const j = (i + (e.key === ']' ? 1 : -1) + a.fns.length) % a.fns.length
        go({ area, fn: a.fns[j].code, sym }, false)
      } else if (e.altKey && /^Digit[1-8]$/.test(e.code)) {
        const data = AREAS.filter((x) => x.group === 'data')
        const t = data[Number(e.code.slice(5)) - 1]
        if (t) go({ area: t.code, fn: t.fns[0].code, sym: t.code === 'EQ' ? sym ?? 'FPT' : undefined }, false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className='flex h-full bg-desk-bg text-ink'>
      <Rail area={area} sym={sym} />
      <div className='relative flex min-w-0 flex-1 flex-col'>
        <CommandLine inputRef={inputRef} area={area} fn={fn} sym={sym} onGo={go} />
        <FunctionBar area={area} fn={fn} sym={sym} />
        {blank ? <SetupScreen status={desk.data} /> : page ?? <ScreenView area={area} fn={fn} sym={sym} />}
        <StatusLine src={screenSource(area, fn)} onAlerts={() => setAlertsOpen((o) => !o)} />
        {alertsOpen && <AlertsDrawer onClose={() => setAlertsOpen(false)} />}
      </div>
      <Palette open={paletteOpen} onOpenChange={setPaletteOpen} onGo={go} sym={sym} />
    </div>
  )
}

function Rail({ area, sym }: { area: string; sym?: string }) {
  let prev: string | undefined
  return (
    <nav className='flex w-[68px] flex-none flex-col border-r border-desk-rule bg-desk-rail py-2'>
      <Link to='/$area/$fn' params={{ area: 'PORT', fn: 'BOOK' }} className='pb-3 text-center text-[13px] font-bold'>
        VN<span className='text-fn'>D</span>
      </Link>
      {AREAS.map((x) => {
        const sep = prev !== undefined && prev !== x.group
        prev = x.group
        const to = x.code === 'EQ' ? `/EQ/${x.fns[0].code}/${sym ?? 'FPT'}` : `/${x.code}/${x.fns[0].code}`
        return (
          <div key={x.code}>
            {sep && <i className='mx-3 my-1.5 block h-px bg-desk-chip' />}
            <Link
              to={to}
              className={cn(
                'flex flex-col items-center gap-px border-l-2 border-transparent py-2 text-ink-2',
                x.code === area && 'border-fn bg-desk-raised text-ink'
              )}
            >
              <b className='text-[11.5px] font-bold tracking-wide'>{x.code}</b>
              <span className='text-[9.5px]'>{t(x.name)}</span>
            </Link>
          </div>
        )
      })}
    </nav>
  )
}

function CommandLine(props: {
  inputRef: React.RefObject<HTMLInputElement | null>
  area: string
  fn: string
  sym?: string
  onGo: (t: Target) => void
}) {
  const { inputRef, area, fn, sym, onGo } = props
  const tickers = useTickers()
  const set = useMemo(() => new Set((tickers.data ?? []).map((t) => t.s)), [tickers.data])
  const [v, setV] = useState('')
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null)
  const group = useGroup()
  const com = useCommodity()
  const current = area === 'EQ' ? `EQ ${sym} ${fn}` : area === 'SEC' && fn !== 'BRD' ? `SEC ${groupWord(group)} ${fn}` : area === 'COM' && fn === 'DES' ? `COM ${com.toUpperCase()}` : `${area} ${fn}`
  return (
    <header className='flex h-11 flex-none items-center gap-3 border-b border-desk-rule px-3'>
      <form
        className='flex h-[30px] w-[380px] items-center gap-2 rounded-md border border-input bg-desk-bg px-2.5 font-mono text-[12.5px]'
        onSubmit={(e) => {
          e.preventDefault()
          const p = parseCommand(v, (s) => set.has(s))
          if (p.kind === 'go') {
            setMsg(null)
            setV('')
            onGo(p.target)
          } else setMsg({ text: p.message, bad: p.kind === 'refuse' })
        }}
      >
        <span className='text-ink-2'>&gt;</span>
        <input
          ref={inputRef}
          value={v}
          onChange={(e) => setV(e.target.value)}
          placeholder={current}
          className='min-w-0 flex-1 bg-transparent uppercase outline-none placeholder:text-sym/80'
          aria-label={t('Command line')}
        />
        <button type='submit' className='rounded border border-desk-rule px-1.5 text-[10.5px] text-ink-2'>
          GO
        </button>
      </form>
      {msg ? (
        <span className={cn('truncate text-[11.5px]', msg.bad ? 'text-down' : 'text-sym')}>{msg.text}</span>
      ) : (
        <span className='truncate text-[11.5px] text-ink-2'>
          {t('area · ticker or group · function · Enter')} &nbsp; {t('e.g.')} <span className='text-ink'>EQ FPT DES</span>,{' '}
          <span className='text-ink'>SEC BANK DES</span>, <span className='text-ink'>HPG FA</span>,{' '}
          <span className='text-ink'>CAL POL</span> · {t('⌘K all functions')}
        </span>
      )}
      <LangSwitch />
      <span className='rounded border border-desk-rule px-2 py-0.5 text-[11px] text-ink-2'>{t('Paper')}</span>
    </header>
  )
}

function LangSwitch() {
  const lang = useLang()
  return (
    <span className='ml-auto flex rounded border border-desk-rule text-[11px]' role='group' aria-label='Language / Ngôn ngữ'>
      {(['vi', 'en'] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={cn('px-1.5 py-0.5 uppercase', lang === l ? 'bg-desk-chip text-ink' : 'text-ink-3')}
          title={l === 'vi' ? 'Tiếng Việt' : 'English'}
        >
          {l}
        </button>
      ))}
    </span>
  )
}

function FunctionBar({ area, fn, sym }: Target) {
  const a = AREA[area]
  return (
    <div className='flex h-10 flex-none items-center gap-0.5 overflow-hidden border-b border-desk-rule bg-desk-panel px-2.5'>
      {area === 'EQ' && <b className='mr-2 border-r border-desk-rule pr-3 text-[14px] text-sym'>{sym}</b>}
      {a?.fns.map((f) => (
        <Link
          key={f.code}
          to={area === 'EQ' ? '/EQ/$fn/$sym' : '/$area/$fn'}
          params={area === 'EQ' ? { fn: f.code, sym: sym ?? 'FPT' } : { area, fn: f.code }}
          className={cn('rounded-[5px] px-[7px] py-[5px] whitespace-nowrap text-ink-2', f.code === fn && 'bg-desk-chip text-ink')}
        >
          <b className={cn('mr-1.5 font-mono text-[10.5px] text-ink-3', f.code === fn && 'text-sym')}>{f.code}</b>
          {t(f.name)}
        </Link>
      ))}
    </div>
  )
}

function useAlerts() {
  const q = useSource<Agenda>('agenda')
  const open = (q.data?.tasks ?? []).filter((t) => t.p <= 2)
  return { q, open, p0: open.some((t) => t.p === 0) }
}

function StatusLine({ src, onAlerts }: { src: string; onAlerts: () => void }) {
  const { open, p0 } = useAlerts()
  return (
    <footer className='flex h-6 flex-none items-center gap-4 border-t border-desk-rule bg-desk-rail px-3 text-[10.5px] text-ink-3'>
      <span className='truncate'>{t('Source')}: {t(src)}</span>
      <button onClick={onAlerts} className='ml-auto flex items-center gap-1.5 text-ink'>
        <b className='font-mono text-sym'>A</b>{t('alerts')}
        <b className={cn('rounded-full px-1.5 text-[10px] text-desk-bg', p0 ? 'bg-down' : 'bg-sym')}>{open.length}</b>
      </button>
      <span>{t('⌘K functions')}</span>
      <span>{t('/ command')}</span>
      <span>{t('[ ] previous / next function')}</span>
      <span>{t('Alt+1…8 areas')}</span>
    </footer>
  )
}

function AlertsDrawer({ onClose }: { onClose: () => void }) {
  const { q, open, p0 } = useAlerts()
  const [all, setAll] = useState(false)
  const rows = [...(q.data?.tasks ?? [])].sort((x, y) => x.p - y.p).filter((t) => all || t.p <= 2)
  const pc = (p: number) => (p <= 1 ? 'text-down' : p === 2 ? 'text-sym' : 'text-ink-3')
  return (
    <>
      <div className='absolute inset-x-0 top-11 bottom-6 z-10 bg-black/40' onClick={onClose} />
      <aside className='absolute top-11 right-0 bottom-6 z-20 flex w-[420px] flex-col border-l border-input bg-desk-panel shadow-2xl'>
        <div className='flex items-center gap-2.5 border-b border-desk-rule px-3.5 py-2.5'>
          <b className='text-[13px]'>{t('Alerts')}</b>
          <b className={cn('rounded-full px-2 text-[10.5px] text-desk-bg', p0 ? 'bg-down' : 'bg-sym')}>{open.length}</b>
          <span className='ml-auto flex gap-0.5 text-[11px]'>
            <button onClick={() => setAll(false)} className={cn('rounded px-2 py-0.5', !all ? 'bg-desk-chip text-ink' : 'text-ink-2')}>
              {t('Open')} {open.length}
            </button>
            <button onClick={() => setAll(true)} className={cn('rounded px-2 py-0.5', all ? 'bg-desk-chip text-ink' : 'text-ink-2')}>
              {t('All')} {q.data?.tasks.length ?? 0}
            </button>
          </span>
          <button onClick={onClose} className='rounded border border-desk-rule px-1.5 font-mono text-[11px] text-ink-2'>
            Esc
          </button>
        </div>
        <div className='flex-1 overflow-auto'>
          {rows.map((t, i) => (
            <div key={i} className={cn('border-b border-desk-rule/70 px-3.5 py-2.5', t.p > 2 && 'opacity-60')}>
              <div className='mb-0.5 flex items-center gap-2'>
                <b className={cn('font-mono text-[10.5px]', pc(t.p))}>P{t.p}</b>
                <span className='text-[11px] font-semibold text-ink-2'>{t.kind}</span>
                <span className='ml-auto text-[10.5px] text-ink-3'>{t.owner}</span>
              </div>
              <div className='leading-snug'>{t.what}</div>
              <div className='mt-0.5 line-clamp-2 text-[11px] text-ink-2'>{t.why}</div>
              <div className='mt-1 font-mono text-[10.5px] text-ink-3'>{t.cmd}</div>
            </div>
          ))}
        </div>
        <div className='border-t border-desk-rule px-3.5 py-2 text-[10.5px] text-ink-3'>
          invest agenda --loop ops · {q.data?.as_of?.slice(0, 16).replace('T', ' ')} UTC ·{' '}
          {t('P0–P2 in the badge (red on a P0) · an alert never places an order')}
        </div>
      </aside>
    </>
  )
}

const KIND_HEAD: Record<Kind, string> = {
  command: 'Go',
  recent: 'Recent',
  ticker: 'Companies',
  sector: 'Sectors',
  function: 'Functions',
  widget: 'Panes (opens the screen it lives on)',
}
const KIND_MAX: Record<Kind, number> = { command: 1, recent: 8, ticker: 8, sector: 4, function: 10, widget: 8 }

function Palette(props: { open: boolean; onOpenChange: (o: boolean) => void; onGo: (t: Target) => void; sym?: string }) {
  const { open, onOpenChange, onGo, sym } = props
  const [q, setQ] = useState('')
  const tickers = useTickers()
  const hits = useMemo(
    () => search(q, { tickers: tickers.data ?? [], widgets: AREA_WIDGETS, sym, recents: open ? readRecents() : [] }),
    [q, tickers.data, sym, open]
  )
  // Grouped in the order of the best hit of each kind, each kind capped.
  const groups = useMemo(() => {
    const m = new Map<Kind, Hit[]>()
    for (const h of hits) {
      const l = m.get(h.kind) ?? []
      if (l.length < (q ? KIND_MAX[h.kind] : 999)) l.push(h)
      m.set(h.kind, l)
    }
    return [...m.entries()]
  }, [hits, q])
  return (
    <CommandDialog
      open={open}
      onOpenChange={(o) => (onOpenChange(o), o || setQ(''))}
      title={t('Search')}
      description={t('Companies, sectors, functions and panes')}
      shouldFilter={false}
    >
      <CommandInput
        value={q}
        onValueChange={setQ}
        placeholder='hpg · hoa phat · bank risk · nim · khoi ngoai'
      />
      <CommandList className='max-h-[60vh]'>
        <CommandEmpty>{t('Nothing matches. Try a ticker (HPG), a sector (bank), or a word (margin, NIM, foreign flow).')}</CommandEmpty>
        {groups.map(([kind, list]) => (
          <CommandGroup key={kind} heading={t(!q && kind === 'function' ? 'All functions' : KIND_HEAD[kind])}>
            {list.map((h) => (
              <CommandItem
                key={h.key}
                value={h.key}
                onSelect={() => {
                  onOpenChange(false)
                  setQ('')
                  onGo(h.target)
                }}
              >
                <span className={cn('w-28 flex-none font-mono text-[11px]', h.kind === 'ticker' ? 'text-sym' : 'text-fn')}>{h.code}</span>
                <span className='min-w-0 flex-1 truncate'>
                  {t(h.title)}
                  {h.sub && <span className='ml-2 text-[11px] text-ink-3'>{t(h.sub)}</span>}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      <div className='flex gap-3 border-t border-desk-rule px-3 py-1.5 text-[10.5px] text-ink-3'>
        <span>{t('↑↓ move')}</span>
        <span>{t('Enter open')}</span>
        <span>{t('Esc close')}</span>
        <span className='ml-auto'>{t('accents optional · read-only, no orders')}</span>
      </div>
    </CommandDialog>
  )
}

// The last screens opened from the command line or the palette, newest first.
const RECENT_KEY = 'palette.recent'
function readRecents(): Target[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
  } catch {
    return []
  }
}
function pushRecent(t: Target) {
  const k = (x: Target) => `${x.area} ${x.fn} ${x.sym ?? ''} ${x.group ?? ''}`
  const l = [t, ...readRecents().filter((x) => k(x) !== k(t))].slice(0, 8)
  localStorage.setItem(RECENT_KEY, JSON.stringify(l))
}
