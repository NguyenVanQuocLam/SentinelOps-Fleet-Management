import { useMemo, useState } from 'react'
import { RANGE_OPTIONS, type RangeKey } from '@/constants/fleet'
import { shiftIso } from '@/utils/format'

export function useTimeRange(initial: RangeKey = '24h') {
  const [range, setRange] = useState<RangeKey>(initial)
  const [end, setEnd] = useState(() => new Date().toISOString())
  const option = RANGE_OPTIONS.find((item) => item.value === range) ?? RANGE_OPTIONS[1]
  const from = useMemo(() => shiftIso(end, -option.ms), [end, option.ms])

  return {
    range,
    setRange: (next: RangeKey) => {
      if (RANGE_OPTIONS.some((item) => item.value === next)) setRange(next)
    },
    from,
    to: end,
    refresh: () => setEnd(new Date().toISOString()),
  }
}
