import { describe, expect, it } from 'vitest'
import { setLang, t } from './i18n'
import { VI } from './vi'

describe('i18n', () => {
  it('translates a known key in Vietnamese and passes English through', () => {
    VI['Book'] ??= 'Danh mục'
    setLang('vi')
    expect(t('Book')).toBe(VI['Book'])
    expect(t('no such words here')).toBe('no such words here')
    setLang('en')
    expect(t('Book')).toBe('Book')
  })
  it('translates " · " parts one by one', () => {
    VI['Deal'] ??= 'Thương vụ'
    setLang('vi')
    expect(t('Deal · FPT')).toBe(`${VI['Deal']} · FPT`)
    setLang('en')
  })
})
