import { describe, expect, it } from 'vitest'
import { enumOptions, formatAddress, formatNumber, labelize, parseId, shiftIso } from '@/utils/format'

describe('formatters', () => {
  it('turns snake case into labels', () => {
    expect(labelize('low_battery')).toBe('Low Battery')
    expect(enumOptions(['open'])).toEqual([{ value: 'open', label: 'Open' }])
  })

  it('formats numbers and missing values', () => {
    expect(formatNumber(null)).toBe('—')
    expect(formatNumber(12.345)).toBe(
      new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(12.345),
    )
  })

  it('joins an address and ignores blanks', () => {
    expect(formatAddress({ city: 'Denver', country: 'US' })).toBe('Denver, US')
    expect(formatAddress(null)).toBe('—')
  })

  it('shifts an ISO timestamp and parses numeric ids', () => {
    expect(shiftIso('2026-01-01T00:00:00.000Z', 60_000)).toBe('2026-01-01T00:01:00.000Z')
    expect(parseId('12')).toBe(12)
    expect(parseId('0')).toBeNull()
    expect(parseId('abc')).toBeNull()
  })
})
