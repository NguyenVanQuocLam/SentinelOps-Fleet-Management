import { Button, Select } from 'antd'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { FilterToolbar } from '@/components/FilterToolbar'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { DEVICE_STATUSES, DEVICE_TYPES } from '@/constants/fleet'
import { DeviceForm } from '@/features/devices/DeviceForm'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useDevices, useSites } from '@/hooks/useFleet'
import { usePaging } from '@/hooks/usePaging'
import { usePermission } from '@/hooks/usePermission'
import type { Device } from '@/types/fleet'
import { enumOptions, formatDateTime, formatNumber, labelize } from '@/utils/format'

export default function DevicesPage() {
  const canWrite = usePermission('devices:write')
  const [q, setQ] = useState('')
  const [type, setType] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [siteId, setSiteId] = useState<number>()
  const [open, setOpen] = useState(false)
  const search = useDebouncedValue(q, 300)
  const paging = usePaging()
  const { setPage } = paging
  const sites = useSites({ limit: 100, sort: 'name', fields: 'id,code,name' })

  useEffect(() => {
    setPage(1)
  }, [search, type, status, siteId, setPage])

  const query = useDevices({
    page: paging.page,
    limit: paging.limit,
    q: search || undefined,
    type,
    status,
    site_id: siteId,
    sort: paging.sort ?? 'serial',
    expand: 'site',
  })

  return (
    <section>
      <PageHeader
        title="Devices"
        description="500 simulated devices. Filters use documented Fleet query fields."
        crumbs={[{ label: 'Devices' }]}
        extra={
          canWrite ? (
            <Button type="primary" onClick={() => setOpen(true)} aria-label="Create device">
              New device
            </Button>
          ) : null
        }
      />
      <FilterToolbar
        searchLabel="Search devices"
        searchPlaceholder="Serial or name"
        searchValue={q}
        onSearchChange={setQ}
        onClear={() => {
          setQ('')
          setType(undefined)
          setStatus(undefined)
          setSiteId(undefined)
        }}
        filters={
          <>
            <Select
              aria-label="Type"
              allowClear
              placeholder="Type"
              style={{ minWidth: 160 }}
              value={type}
              options={enumOptions(DEVICE_TYPES)}
              onChange={setType}
            />
            <Select
              aria-label="Status"
              allowClear
              placeholder="Status"
              style={{ minWidth: 150 }}
              value={status}
              options={enumOptions(DEVICE_STATUSES)}
              onChange={setStatus}
            />
            <Select
              aria-label="Site filter"
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Site"
              style={{ minWidth: 200 }}
              value={siteId}
              options={(sites.data?.data ?? []).map((site) => ({
                value: site.id,
                label: site.code,
              }))}
              onChange={setSiteId}
            />
          </>
        }
      />
      <DataTable<Device>
        rowKey="id"
        rows={query.data?.data ?? []}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        emptyTitle="No devices match these filters"
        scroll={{ x: 980 }}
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
            title: 'Serial',
            dataIndex: 'serial',
            key: 'serial',
            sorter: true,
            render: (serial: string, device) => <Link to={`/devices/${device.id}`}>{serial}</Link>,
          },
          { title: 'Name', dataIndex: 'name', key: 'name', render: (name?: string | null) => name || '—' },
          { title: 'Type', dataIndex: 'type', key: 'type', sorter: true, render: (value: string) => labelize(value) },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            sorter: true,
            render: (value?: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Site',
            key: 'site',
            render: (_, device) =>
              device.site ? <Link to={`/sites/${device.site.id}`}>{device.site.code}</Link> : device.site_id,
          },
          {
            title: 'Battery',
            dataIndex: 'battery_pct',
            key: 'battery_pct',
            render: (value?: number | null) => (value === null || value === undefined ? '—' : `${formatNumber(value)}%`),
          },
          {
            title: 'Last seen',
            dataIndex: 'last_seen_at',
            key: 'last_seen_at',
            render: (value?: string | null) => formatDateTime(value),
          },
        ]}
      />
      <DeviceForm open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
