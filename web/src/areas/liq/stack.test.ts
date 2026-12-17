import { describe, expect, it } from 'vitest'
import { STACK, regime } from './stack'

describe('money stack', () => {
  it('runs from the world down to VN stocks', () => {
    expect(STACK[0].layer).toBe('World')
    expect(STACK[STACK.length - 1].layer).toBe('Market')
  })
  it('bands a percentile by where it sits in its history', () => {
    expect(regime(null).key).toBe('na')
    expect(regime(0.04).key).toBe('vlow')
    expect(regime(0.3).key).toBe('low')
    expect(regime(0.5).key).toBe('mid')
    expect(regime(0.86).key).toBe('high')
    expect(regime(0.95).key).toBe('vhigh')
  })
})
