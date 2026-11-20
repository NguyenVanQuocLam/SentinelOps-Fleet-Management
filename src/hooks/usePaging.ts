import { useCallback, useState } from 'react'
import type { FilterValue, TablePaginationConfig } from 'antd/es/table/interface'
import { sortParam } from '@/utils/listParams'

type SorterLike = {
  columnKey?: string | number
  order?: 'ascend' | 'descend' | null
}

export function usePaging(defaultLimit = 20) {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(defaultLimit)
  const [sort, setSort] = useState<string | undefined>()

  const onChange = useCallback(
    (
      pagination: TablePaginationConfig,
      _filters: Record<string, FilterValue | null>,
      sorter: unknown,
    ) => {
      setPage(pagination.current ?? 1)
      setLimit(pagination.pageSize ?? defaultLimit)
      const current = Array.isArray(sorter) ? (sorter[0] as SorterLike | undefined) : (sorter as SorterLike | undefined)
      const field = typeof current?.columnKey === 'string' ? current.columnKey : undefined
      setSort(sortParam(field, current?.order ?? null))
    },
    [defaultLimit],
  )

  return { page, limit, sort, setPage, onChange }
}

export function useResetPage(signature: string, setPage: (page: number) => void) {
  const [seen, setSeen] = useState(signature)
  if (seen !== signature) {
    setSeen(signature)
    setPage(1)
  }
}
