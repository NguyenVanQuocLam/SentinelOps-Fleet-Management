import { Button, Select } from 'antd'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { FilterToolbar } from '@/components/FilterToolbar'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { SITE_KINDS, SITE_STATUSES } from '@/constants/fleet'
import { usePermission } from '@/hooks/usePermission'
import { useSites } from '@/hooks/useFleet'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePaging } from '@/hooks/usePaging'
import type { Site } from '@/types/fleet'
import { enumOptions, formatAddress } from '@/utils/format'
import { SiteForm } from '@/features/sites/SiteForm'

export default function SitesPage() {
  const canWrite = usePermission('sites:write')
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [open, setOpen] = useState(false)
  const search = useDebouncedValue(q, 300)
  const paging = usePaging()
  const { setPage } = paging

  useEffect(() => {
    setPage(1)
  }, [search, kind, status, setPage])

  const query = useSites({
    page: paging.page,
    limit: paging.limit,
    q: search || undefined,
    kind,
    status,
    sort: paging.sort ?? 'name',
  })

  return (
    <section>
      <PageHeader
        title="Sites"
        description="Sites from the Fleet API. Writes stay on this browser session."
        crumbs={[{ label: 'Sites' }]}
        extra={
          canWrite ? (
            <Button type="primary" onClick={() => setOpen(true)} aria-label="Create site">
              New site
            </Button>
          ) : null
        }
      />
      <FilterToolbar
        searchLabel="Search sites"
        searchPlaceholder="Name or code"
        searchValue={q}
        onSearchChange={setQ}
        onClear={() => {
          setQ('')
          setKind(undefined)
          setStatus(undefined)
        }}
        filters={
          <>
            <Select
              aria-label="Kind"
              allowClear
              placeholder="Kind"
              style={{ minWidth: 160 }}
              value={kind}
              options={enumOptions(SITE_KINDS)}
              onChange={setKind}
            />
            <Select
              aria-label="Status"
              allowClear
              placeholder="Status"
              style={{ minWidth: 160 }}
              value={status}
              options={enumOptions(SITE_STATUSES)}
              onChange={setStatus}
            />
          </>
        }
      />
      <DataTable<Site>
        rowKey="id"
        rows={query.data?.data ?? []}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        emptyTitle="No sites match these filters"
        scroll={{ x: 860 }}
        onChange={paging.onChange}
        pagination={{
          current: paging.page,
          pageSize: paging.limit,
          total: query.data?.meta.total,
          showSizeChanger: true,
          pageSizeOptions: [20, 50, 100],
        }}
        columns={[
          {
            title: 'Code',
            dataIndex: 'code',
            key: 'code',
            sorter: true,
            render: (code: string, site) => <Link to={`/sites/${site.id}`}>{code}</Link>,
          },
          { title: 'Name', dataIndex: 'name', key: 'name', sorter: true },
          {
            title: 'Kind',
            dataIndex: 'kind',
            key: 'kind',
            render: (value?: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (value?: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Place',
            key: 'address',
            render: (_, site) => formatAddress(site.address),
          },
          { title: 'Devices', dataIndex: 'device_count', key: 'device_count', sorter: true },
        ]}
      />
      <SiteForm open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
