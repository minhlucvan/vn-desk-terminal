import { describe, expect, it } from 'vitest'
import { parseCommand, targetPath } from './command'

const TICKERS = new Set(['HPG', 'FPT', 'MAC', 'SBV', 'TOP'])
const isT = (s: string) => TICKERS.has(s)
const go = (s: string) => {
  const p = parseCommand(s, isT)
  if (p.kind !== 'go') throw new Error(`${s}: ${p.kind} ${'message' in p ? p.message : ''}`)
  return p.target
}

describe('parseCommand', () => {
  it('ticker + function opens the company area', () => {
    expect(go('hpg fa')).toEqual({ area: 'EQ', fn: 'FA', sym: 'HPG' })
  })
  it('bare ticker opens its overview', () => {
    expect(go('FPT')).toEqual({ area: 'EQ', fn: 'DES', sym: 'FPT' })
  })
  it('area + function', () => {
    expect(go('CAL POL')).toEqual({ area: 'CAL', fn: 'POL', sym: undefined })
    expect(go('liq flow')).toEqual({ area: 'LIQ', fn: 'FLOW', sym: undefined })
  })
  it('commodities: COM <WORD>, a bare commodity word, never a ticker', () => {
    expect(go('COM GOLD')).toEqual({ area: 'COM', fn: 'GOLD', sym: undefined })
    expect(go('com vang')).toEqual({ area: 'COM', fn: 'GOLD' })
    expect(go('vang')).toEqual({ area: 'COM', fn: 'GOLD' })
    expect(go('dau')).toEqual({ area: 'COM', fn: 'OIL' })
    expect(go('COM')).toEqual({ area: 'COM', fn: 'BRD', sym: undefined })
    expect(go('HPG')).toEqual({ area: 'EQ', fn: 'DES', sym: 'HPG' })
  })
  it('bare area opens its first function', () => {
    expect(go('PORT')).toEqual({ area: 'PORT', fn: 'BOOK', sym: undefined })
  })
  it('MAC alone is the stock, MAC <FN> is the Macro area', () => {
    expect(go('MAC')).toEqual({ area: 'EQ', fn: 'DES', sym: 'MAC' })
    expect(go('MAC HOUSE')).toEqual({ area: 'MAC', fn: 'HOUSE', sym: undefined })
    expect(go('MAC FA')).toEqual({ area: 'EQ', fn: 'FA', sym: 'MAC' })
  })
  it('function codes that are tickers are fine in second position', () => {
    expect(go('NEWS TOP')).toEqual({ area: 'NEWS', fn: 'TOP', sym: undefined })
    expect(go('MAC SBV')).toEqual({ area: 'MAC', fn: 'SBV', sym: undefined })
  })
  it('trade verbs are refused (paper only, no order path)', () => {
    expect(parseCommand('buy HPG', isT).kind).toBe('refuse')
    expect(parseCommand('HPG bán', isT).kind).toBe('refuse')
  })
  it('unknowns are errors', () => {
    expect(parseCommand('XYZ', isT).kind).toBe('error')
    expect(parseCommand('PORT ZZZ', isT).kind).toBe('error')
    expect(parseCommand('', isT).kind).toBe('error')
  })
  it('EQ <TICKER> <FN>, either order, bare ticker means DES', () => {
    expect(go('eq fpt des')).toEqual({ area: 'EQ', fn: 'DES', sym: 'FPT' })
    expect(go('EQ HPG CHN')).toEqual({ area: 'EQ', fn: 'CHN', sym: 'HPG' })
    expect(go('EQ CHN HPG')).toEqual({ area: 'EQ', fn: 'CHN', sym: 'HPG' })
    expect(go('EQ HPG')).toEqual({ area: 'EQ', fn: 'DES', sym: 'HPG' })
    expect(go('EQ FA')).toEqual({ area: 'EQ', fn: 'FA', sym: 'FPT' })
    expect(parseCommand('EQ XYZ DES', isT).kind).toBe('error')
  })
  it('SEC <GROUP> <FN> by alias or word prefix', () => {
    expect(go('sec bank des')).toEqual({ area: 'SEC', fn: 'DES', group: 'Banks' })
    expect(go('SEC STEEL RISK')).toEqual({ area: 'SEC', fn: 'RISK', group: 'Steel' })
    expect(go('SEC RISK STEEL')).toEqual({ area: 'SEC', fn: 'RISK', group: 'Steel' })
    expect(go('SEC INDUSTRIAL')).toEqual({ area: 'SEC', fn: 'DES', group: 'Industrial parks' })
    expect(go('SEC OIL CYC')).toEqual({ area: 'SEC', fn: 'CYC', group: 'Oil & gas' })
    expect(go('SEC RISK')).toEqual({ area: 'SEC', fn: 'RISK', sym: undefined })
    expect(go('SEC BRD')).toEqual({ area: 'SEC', fn: 'BRD', sym: undefined })
    expect(parseCommand('SEC DOMESTIC DES', isT).kind).toBe('error')
    expect(parseCommand('SEC BANK ZZZ', isT).kind).toBe('error')
  })
  it('a group word alone opens SEC, tickers win', () => {
    expect(go('steel')).toEqual({ area: 'SEC', fn: 'DES', group: 'Steel' })
    expect(go('BANK CTX')).toEqual({ area: 'SEC', fn: 'CTX', group: 'Banks' })
    expect(go('HPG')).toEqual({ area: 'EQ', fn: 'DES', sym: 'HPG' })
  })
  it('paths', () => {
    expect(targetPath(go('HPG FA'))).toBe('/EQ/FA/HPG')
    expect(targetPath(go('CAL POL'))).toBe('/CAL/POL')
  })
})
