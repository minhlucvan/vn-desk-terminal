// UI language: Vietnamese by default, English on the switch. Only the terminal's own words are
// translated (shell, navigation, widget titles, labels); text the desk writes (readings, notes,
// news) arrives in its own language. A missing key falls back to English.
import { useSyncExternalStore } from 'react'
import { VI } from './vi'

export type Lang = 'vi' | 'en'
const KEY = 'lang'

function initial(): Lang {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'vi' || v === 'en') return v
  } catch {
    /* private mode */
  }
  return 'vi'
}

let lang: Lang = initial()
const subs = new Set<() => void>()
if (typeof document !== 'undefined') document.documentElement.lang = lang

export function setLang(l: Lang) {
  lang = l
  try {
    localStorage.setItem(KEY, l)
  } catch {
    /* ignore */
  }
  if (typeof document !== 'undefined') document.documentElement.lang = l
  subs.forEach((f) => f())
}
export const getLang = () => lang

/** Subscribe a component to the language, so it re-renders on the switch. */
export function useLang(): Lang {
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => void subs.delete(cb)),
    () => lang
  )
}

/** Translate one UI string. "Deal · FPT" is translated part by part; unknown text passes through. */
export function t(s: string): string {
  if (lang === 'en' || !s) return s
  const hit = VI[s]
  if (hit !== undefined) return hit
  if (s.includes(' · ')) return s.split(' · ').map((p) => VI[p] ?? p).join(' · ')
  return s
}
