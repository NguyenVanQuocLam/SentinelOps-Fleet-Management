import { Table } from 'antd'
import type { TableProps } from 'antd'
import type { FilterValue, TableCurrentDataSource, TablePaginationConfig } from 'antd/es/table/interface'
import { QueryState } from '@/components/StateViews'

type DataTableProps<T extends object> = {
  isLoading: boolean
  error: unknown
  onRetry?: () => void
  emptyTitle: string
  rows: T[]
  columns?: TableProps<T>['columns']
  rowKey?: TableProps<T>['rowKey']
  pagination?: TableProps<T>['pagination']
  scroll?: TableProps<T>['scroll']
  onRow?: TableProps<T>['onRow']
  onChange?: (
    pagination: TablePaginationConfig,
    filters: Record<string, FilterValue | null>,
    sorter: unknown,
    extra: TableCurrentDataSource<T>,
  ) => void
}

export function DataTable<T extends object>({
  isLoading,
  error,
  onRetry,
  emptyTitle,
  rows,
  onChange,
  ...table
}: DataTableProps<T>) {
  return (
    <QueryState
      isLoading={isLoading}
      error={error}
      isEmpty={!isLoading && !error && rows.length === 0}
      onRetry={onRetry}
      emptyTitle={emptyTitle}
    >
      <Table<T>
        dataSource={rows}
        onChange={onChange as unknown as TableProps<T>['onChange']}
        {...table}
      />
    </QueryState>
  )
}
