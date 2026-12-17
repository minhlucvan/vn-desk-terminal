// Reports are the terminal's own saved lists of widget calls and text (server/data/reports).
// A report holds no numbers: each widget (and each binding of a composed view) re-reads its source when
// the report is opened.
import type { WidgetCall } from '@/screens/types'
import type { UiSpec } from './genui'

export type ReportItem = ({ type: 'widget' } & WidgetCall) | { type: 'text'; text: string } | ({ type: 'ui' } & UiSpec)
export type Report = { title: string; items: ReportItem[]; updated?: string; frozen?: boolean }
export type ReportRow = { id: string; title: string; updated?: string }

export const listReports = async (): Promise<ReportRow[]> => (await fetch('/api/reports')).json()

export async function loadReport(id: string): Promise<Report> {
  const r = await fetch(`/api/reports/${id}`)
  if (!r.ok) return { title: id, items: [] }
  return r.json()
}

export async function saveReport(id: string, rep: Report) {
  const r = await fetch(`/api/reports/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rep) })
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail ?? `save failed (${r.status})`)
  return r.json()
}

export const deleteReport = (id: string) => fetch(`/api/reports/${id}`, { method: 'DELETE' })

/** Append one widget call to a report (created when missing). Used by "+ report" in Ask. */
export async function addToReport(id: string, item: ReportItem, title = 'Scratch') {
  const rep = await loadReport(id)
  if (!rep.title || rep.title === id) rep.title = title
  rep.items.push(item)
  await saveReport(id, rep)
}

export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'report'
