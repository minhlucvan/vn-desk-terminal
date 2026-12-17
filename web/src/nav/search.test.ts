import { describe, expect, it } from 'vitest'
import { norm, search, type Ctx } from './search'

const ctx: Ctx = {
  tickers: [
    { s: 'HPG', b: 'HSX', n: 'Tập đoàn Hòa Phát' },
    { s: 'HPX', b: 'HSX', n: 'Đầu tư Hải Phát' },
    { s: 'CTG', b: 'HSX', n: 'Ngân hàng TMCP Công Thương Việt Nam' },
    { s: 'GAS', b: 'HSX', n: 'Tổng Công ty Khí Việt Nam' },
  ],
  widgets: [
    { id: 'eq.bank.spread', name: 'The spread (NIM)', shows: 'asset yield, cost of funds, NIM', fedBy: 'fundamentals cache', home: 'EQ CHN' },
    { id: 'liq.flowchart', name: 'Foreign net flow', shows: 'daily foreign net and put-through net', fedBy: 'invest data flows', home: 'LIQ FLOW' },
  ],
  sym: 'FPT',
}
const top = (q: string) => search(q, ctx)[0]

describe('palette search', () => {
  it('strips Vietnamese accents', () => {
    expect(norm('Tập đoàn Hòa Phát')).toBe('tap doan hoa phat')
  })
  it('a ticker comes first, exact before prefix', () => {
    expect(top('hpg').target).toEqual({ area: 'EQ', fn: 'DES', sym: 'HPG' })
    expect(search('hp', ctx).filter((h) => h.kind === 'ticker').map((h) => h.code)).toEqual(['HPG', 'HPX'])
  })
  it('company names match without accents', () => {
    expect(top('hoa phat').code).toBe('HPG')
    expect(top('cong thuong').code).toBe('CTG')
  })
  it('a full command goes first', () => {
    expect(top('sec bank risk').target).toEqual({ area: 'SEC', fn: 'RISK', group: 'Banks' })
    expect(top('eq ctg chn').target).toEqual({ area: 'EQ', fn: 'CHN', sym: 'CTG' })
  })
  it('ticker then words picks the function for that ticker', () => {
    expect(top('hpg supply').target).toEqual({ area: 'EQ', fn: 'CHN', sym: 'HPG' })
    expect(top('ctg bctc').target).toEqual({ area: 'EQ', fn: 'FA', sym: 'CTG' })
  })
  it('sector words open the sector', () => {
    expect(top('bank').target).toEqual({ area: 'SEC', fn: 'DES', group: 'Banks' })
    expect(top('thep').target).toEqual({ area: 'SEC', fn: 'DES', group: 'Steel' })
  })
  it('a ticker wins over a sector word', () => {
    expect(top('gas').code).toBe('GAS')
  })
  it('function words and Vietnamese synonyms', () => {
    expect(search('khoi ngoai', ctx).some((h) => h.code === 'LIQ FLOW')).toBe(true)
    expect(search('margin', ctx).some((h) => h.code === 'LIQ MRGN')).toBe(true)
  })
  it('pane words open the screen the pane lives on', () => {
    const h = search('nim', ctx).find((x) => x.kind === 'widget')!
    expect(h.target).toEqual({ area: 'EQ', fn: 'CHN', sym: 'FPT' })
  })
  it('empty query lists recents then every function', () => {
    const r = search('', { ...ctx, recents: [{ area: 'SEC', fn: 'DES', group: 'Steel' }] })
    expect(r[0].kind).toBe('recent')
    expect(r.filter((h) => h.kind === 'function').length).toBeGreaterThan(50)
  })
})
