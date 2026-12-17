import { describe, expect, it } from 'vitest'
import { fmtValue, rowsOf, walk } from './genui'

const BOOK = { nav: 100, positions: [{ symbol: 'FPT', w: 0.1 }, { symbol: 'HPG', w: 0.2 }], by: { a: { v: 1 } } }

describe('genui bindings (same rule as server/app/genui.py)', () => {
  it('walks dotted paths with list indexes', () => {
    expect(walk(BOOK, 'positions.1.symbol')).toBe('HPG')
    expect(walk(BOOK, 'positions.-1.w')).toBe(0.2)
    expect(fmtValue(walk(BOOK, 'navv'))).toBe('–')
  })
  it('turns a dict of rows into rows with their key', () => {
    expect(rowsOf(BOOK.by)).toEqual([{ key: 'a', v: 1 }])
  })
  it('formats without arithmetic beyond units', () => {
    expect(fmtValue(0.1234, 'pct')).toBe('12.3%')
    expect(fmtValue(123456789, 'vnd')).toBe('123.5M ₫')
    expect(fmtValue(12.5, 'pctpt')).toBe('12.5%')
    expect(fmtValue('FPT', 'num')).toBe('FPT')
  })
})
