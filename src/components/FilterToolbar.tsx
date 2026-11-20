import { Button, Input } from 'antd'
import type { ReactNode } from 'react'

type FilterToolbarProps = {
  searchLabel: string
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  filters?: ReactNode
  onClear?: () => void
  extra?: ReactNode
}

export function FilterToolbar({
  searchLabel,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  onClear,
  extra,
}: FilterToolbarProps) {
  return (
    <div className="so-toolbar" role="search">
      <Input.Search
        aria-label={searchLabel}
        allowClear
        value={searchValue}
        placeholder={searchPlaceholder}
        onChange={(event) => onSearchChange(event.target.value)}
        style={{ maxWidth: 280 }}
      />
      {filters}
      {onClear ? (
        <Button onClick={onClear} aria-label="Clear filters">
          Clear
        </Button>
      ) : null}
      {extra}
    </div>
  )
}
