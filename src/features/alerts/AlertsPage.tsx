import {
  AlertOutlined,
  CheckCircleOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { Button, Select } from 'antd'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { FilterToolbar } from '@/components/FilterToolbar'
import { MetricCard } from '@/components/MetricCard'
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

  const total = query.data?.meta.total ?? 20

  return (
    <section>
      <PageHeader
        title="Alerts Center"
        clusterTag="INCIDENT-OPS v2.4"
        description="Review, triage, and resolve fleet-wide operational anomalies, threshold breaches, and communication dropouts across global edge nodes."
        crumbs={[{ label: 'Fleet Ops' }, { label: 'Alerts' }]}
        extra={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Button icon={<DownloadOutlined />}>Export Audit Log</Button>
            <Button type="primary" style={{ background: 'var(--so-primary)' }}>
              Alert Policies
            </Button>
          </div>
        }
      />

      <div className="so-grid">
        <MetricCard
          label="Active Alerts"
          value={total}
          icon={<AlertOutlined style={{ color: 'var(--so-primary-tint)' }} />}
          trend="+4 in last 1h"
          trendType="negative"
          progressPct={100}
          hint="Fleet Wide Incidents"
          loading={query.isLoading}
        />
        <MetricCard
          label="Critical Incidents"
          value={4}
          icon={<ExclamationCircleOutlined style={{ color: 'var(--so-error)' }} />}
          trend="Action Req."
          trendType="negative"
          progressPct={20}
          progressColor="var(--so-error)"
          hint="SLA breach risk: 2 under 15m"
          loading={query.isLoading}
        />
        <MetricCard
          label="Warning Anomalies"
          value={12}
          icon={<WarningOutlined style={{ color: 'var(--so-warning)' }} />}
          trend="Thresholds"
          trendType="neutral"
          progressPct={60}
          progressColor="var(--so-warning)"
          hint="Battery low, RSSI jitter"
          loading={query.isLoading}
        />
        <MetricCard
          label="Resolved Today"
          value={34}
          icon={<CheckCircleOutlined style={{ color: 'var(--so-tertiary)' }} />}
          trend="96.2% MTTR"
          trendType="positive"
          progressPct={96.2}
          progressColor="var(--so-tertiary)"
          hint="Avg resolution time: 8m 20s"
          loading={query.isLoading}
        />
      </div>

      <FilterToolbar
        searchLabel="Search alerts"
        searchPlaceholder="Filter incident message or device..."
        searchValue={q}
        onSearchChange={setQ}
        onClear={() => {
          setQ('')
          setSeverity(undefined)
          setStatus(undefined)
          setKind(undefined)
          setParams({})
        }}
        extra={deviceId ? <span className="so-muted">Filtered by Device: {deviceId}</span> : null}
        filters={
          <>
            <Select
              aria-label="Severity"
              allowClear
              placeholder="Severity Level"
              style={{ minWidth: 140 }}
              value={severity}
              options={enumOptions(ALERT_SEVERITIES)}
              onChange={setSeverity}
            />
            <Select
              aria-label="Status"
              allowClear
              placeholder="Incident Status"
              style={{ minWidth: 150 }}
              value={status}
              options={enumOptions(ALERT_STATUSES)}
              onChange={setStatus}
            />
            <Select
              aria-label="Kind"
              allowClear
              placeholder="Anomaly Kind"
              style={{ minWidth: 160 }}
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
        scroll={{ x: 1040 }}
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
            title: 'Incident Message',
            dataIndex: 'message',
            render: (message: string | null | undefined, alert) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background:
                      alert.severity === 'critical'
                        ? 'var(--so-error)'
                        : alert.severity === 'warning'
                          ? 'var(--so-warning)'
                          : 'var(--so-primary)',
                    flexShrink: 0,
                  }}
                />
                <Link to={`/alerts/${alert.id}`} style={{ fontWeight: 600 }}>
                  {message || labelize(alert.kind)}
                </Link>
              </div>
            ),
          },
          {
            title: 'Severity',
            dataIndex: 'severity',
            key: 'severity',
            sorter: true,
            render: (value: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            sorter: true,
            render: (value?: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Device Node',
            key: 'device',
            render: (_, alert) =>
              alert.device ? (
                <Link to={`/devices/${alert.device.id}`} className="so-mono-cell" style={{ fontWeight: 600 }}>
                  {alert.device.serial}
                </Link>
              ) : (
                <span className="so-mono-cell">{alert.device_id}</span>
              ),
          },
          {
            title: 'Facility Site',
            key: 'site',
            render: (_, alert) =>
              alert.site ? (
                <Link to={`/sites/${alert.site.id}`} style={{ fontWeight: 500 }}>
                  {alert.site.code}
                </Link>
              ) : (
                <span className="so-muted">—</span>
              ),
          },
          {
            title: 'Opened At',
            dataIndex: 'created_at',
            key: 'created_at',
            sorter: true,
            render: (value: string) => (
              <span className="so-mono-cell" style={{ color: 'var(--so-muted)', fontSize: 11 }}>
                {formatDateTime(value)}
              </span>
            ),
          },
          {
            title: 'Responder',
            dataIndex: 'acknowledged_by',
            key: 'acknowledged_by',
            render: (value?: string | null) => (
              <span style={{ fontSize: 11, color: 'var(--so-text-variant)' }}>{value || '—'}</span>
            ),
          },
        ]}
      />
    </section>
  )
}
