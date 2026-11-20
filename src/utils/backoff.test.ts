import { describe, expect, it } from 'vitest'
import { BACKOFF_MAX_MS, nextDelay } from '@/utils/backoff'

describe('backoff', () => {
  it('doubles until the cap', () => {
    expect(nextDelay(0)).toBe(1000)
    expect(nextDelay(1)).toBe(2000)
    expect(nextDelay(2)).toBe(4000)
    expect(nextDelay(20)).toBe(BACKOFF_MAX_MS)
    expect(nextDelay(-3)).toBe(1000)
  })
})
