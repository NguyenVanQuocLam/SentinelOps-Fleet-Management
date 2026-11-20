import { Select } from 'antd'
import { useMemo, useState } from 'react'
import { useDevicePicker } from '@/hooks/useFleet'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

type DeviceSelectProps = {
  value?: number
  onChange: (value: number | undefined) => void
  ariaLabel?: string
}

export function DeviceSelect({ value, onChange, ariaLabel = 'Device' }: DeviceSelectProps) {
  const [search, setSearch] = useState('')
  const q = useDebouncedValue(search, 300)
  const query = useDevicePicker(q)
  const options = useMemo(
    () =>
      (query.data?.data ?? []).map((device) => ({
        value: device.id,
        label: device.name ? `${device.serial} · ${device.name}` : device.serial,
      })),
    [query.data],
  )

  return (
    <Select
      aria-label={ariaLabel}
      showSearch
      allowClear
      filterOption={false}
      placeholder="Search devices"
      style={{ minWidth: 240 }}
      value={value}
      options={options}
      loading={query.isFetching}
      onSearch={setSearch}
      onChange={(next) => onChange(next)}
    />
  )
}
