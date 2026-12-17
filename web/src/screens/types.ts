// A screen is a fixed 12-column × 6-row grid of widgets at size L (DESIGN_DASHBOARD_UI.md §4).
import type { ComponentType } from 'react'
import type { Size } from '@/widgets/frame'

export type WidgetCall = { widget: string; params?: Record<string, string>; size: Size }
export type Cell = WidgetCall & { col: string; row: string }
/** src: the commands behind the screen, for the status line. cells: the layout, given the ticker for EQ screens. */
export type Screen = { src: string; cells: (sym?: string) => Cell[] }

export type WidgetProps = { size: Size; params?: Record<string, string> }
export type WidgetEntry = {
  id: string // area.name, e.g. "liq.flow"
  name: string
  shows: string
  params: string // e.g. "symbol" or "–"
  fedBy: string // the invest command(s)
  home: string // the screen it lives on, e.g. "LIQ FLOW"
  C: ComponentType<WidgetProps>
}

/** A cell: widget id, grid column "a / b", grid row "a / b" (rows 1–7, columns 1–13), params. */
export const L = (widget: string, col: string, row: string, params?: Record<string, string>): Cell => ({ widget, size: 'L', col, row, params })
