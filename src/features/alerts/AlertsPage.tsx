import { Select } from 'antd'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { FilterToolbar } from '@/components/FilterToolbar'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { ALERT_KINDS, ALERT_SEVERITIES, ALERT_STATUSES } from '@/constants/fleet'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useAlerts } from '@/hooks/useFleet'
import { usePaging, useResetPage } from '@/hooks/usePaging'
import type { Alert } from '@/types/fleet'
import { enumOptions, formatDateTime, labelize } from '@/utils/format'

export default function AlertsPage() {
  const [params, setParams] = useSearchParams()
  const deviceId = params.get('device_id') ?? ''
  const [q, setQ] = useState('')
  const [severity, setSeverity] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [kind, setKind] = useState<string>()
  const search = useDebouncedValue(q, 300)
  const paging = usePaging()
  useResetPage([search, severity, status, kind, deviceId].join('|'), paging.setPage)

  const query = useAlerts({
    page: paging.page,
    limit: paging.limit,
    q: search || undefined,
    severity,
    status,
    kind,
    device_id: deviceId || undefined,
    sort: paging.sort ?? '-id',
    expand: 'device,site',
  })

  return (
    <section>
      <PageHeader
        title="Alerts"
        description="Live alert events often have no id, so those notifications open this list filtered by device."
        crumbs={[{ label: 'Alerts' }]}
      />
      <FilterToolbar
        searchLabel="Search alerts"
        searchPlaceholder="Message"
        searchValue={q}
        onSearchChange={setQ}
        onClear={() => {
          setQ('')
          setSeverity(undefined)
          setStatus(undefined)
          setKind(undefined)
          setParams({})
        }}
        extra={deviceId ? <span className="so-muted">Device {deviceId}</span> : null}
        filters={
          <>
            <Select
              aria-label="Severity"
              allowClear
              placeholder="Severity"
              style={{ minWidth: 140 }}
              value={severity}
              options={enumOptions(ALERT_SEVERITIES)}
              onChange={setSeverity}
            />
            <Select
              aria-label="Status"
              allowClear
              placeholder="Status"
              style={{ minWidth: 150 }}
              value={status}
              options={enumOptions(ALERT_STATUSES)}
              onChange={setStatus}
            />
            <Select
              aria-label="Kind"
              allowClear
              placeholder="Kind"
              style={{ minWidth: 150 }}
              value={kind}
              options={enumOptions(ALERT_KINDS)}
              onChange={setKind}
            />
          </>
        }
      />
      <DataTable<Alert>
        rowKey="id"
        rows={query.data?.data ?? []}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        emptyTitle="No alerts match these filters"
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
            title: 'Message',
            dataIndex: 'message',
            render: (message: string | null | undefined, alert) => (
              <Link to={`/alerts/${alert.id}`}>{message || labelize(alert.kind)}</Link>
            ),
          },
          { title: 'Severity', dataIndex: 'severity', key: 'severity', sorter: true, render: (value: string) => <StatusBadge value={value} /> },
          { title: 'Kind', dataIndex: 'kind', render: (value: string) => labelize(value) },
          { title: 'Status', dataIndex: 'status', key: 'status', sorter: true, render: (value?: string) => <StatusBadge value={value} /> },
          {
            title: 'Device',
            render: (_, alert) =>
              alert.device ? <Link to={`/devices/${alert.device.id}`}>{alert.device.serial}</Link> : alert.device_id,
          },
          {
            title: 'Site',
            render: (_, alert) =>
              alert.site ? <Link to={`/sites/${alert.site.id}`}>{alert.site.code}</Link> : (alert.site_id ?? '—'),
          },
          {
            title: 'Opened',
            dataIndex: 'opened_at',
            render: (value: string | null | undefined) => formatDateTime(value),
          },
        ]}
      />
    </section>
  )
}
