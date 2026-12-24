import { describe, expect, it } from 'vitest'
import { formatDate, formatPrice } from '../../utils/format'

describe('formatPrice', () => {
  it('Türk lirası biçiminde gösterir', () => {
    expect(formatPrice(55999)).toBe('55.999,00 ₺')
    expect(formatPrice(999.5)).toBe('999,50 ₺')
    expect(formatPrice(0)).toBe('0,00 ₺')
  })
})

describe('formatDate', () => {
  it('İstanbul saat dilimiyle uzun Türkçe tarih döner', () => {
    expect(formatDate('2026-12-20T21:30:00Z')).toBe('21 Aralık 2026')
  })
})
