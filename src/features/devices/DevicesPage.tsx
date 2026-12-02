import {
  ApiOutlined,
  CheckCircleOutlined,
  DownloadOutlined,
  PlusOutlined,
  WarningOutlined,
  WifiOutlined,
} from '@ant-design/icons'
import { Button, Select } from 'antd'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { FilterToolbar } from '@/components/FilterToolbar'
import { MetricCard } from '@/components/MetricCard'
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

  const total = query.data?.meta.total ?? 500

  return (
    <section>
      <PageHeader
        title="Devices"
        clusterTag="500 NODES ACTIVE"
        description="Monitor, manage, and troubleshoot connected IoT gateways, sensors, and vehicle trackers across globally distributed edge sites."
        crumbs={[{ label: 'Fleet Ops' }, { label: 'Devices' }]}
        extra={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Button icon={<DownloadOutlined />}>Export CSV</Button>
            {canWrite ? (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setOpen(true)}
                aria-label="Create device"
                style={{ background: 'var(--so-primary)' }}
              >
                Register Device
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="so-grid">
        <MetricCard
          label="Total Devices"
          value={total}
          icon={<ApiOutlined style={{ color: 'var(--so-primary-tint)' }} />}
          trend="+12 this week"
          trendType="positive"
          progressPct={100}
          loading={query.isLoading}
        />
        <MetricCard
          label="Online Status"
          value={426}
          icon={<CheckCircleOutlined style={{ color: 'var(--so-tertiary)' }} />}
          trend="85.2%"
          trendType="positive"
          progressPct={85.2}
          progressColor="var(--so-tertiary)"
          hint="Nominal operational nodes"
          loading={query.isLoading}
        />
        <MetricCard
          label="Offline / Lost"
          value={54}
          icon={<WifiOutlined style={{ color: 'var(--so-error)' }} />}
          trend="10.8%"
          trendType="negative"
          progressPct={10.8}
          progressColor="var(--so-error)"
          hint="Action required (> 15m silent)"
          loading={query.isLoading}
        />
        <MetricCard
          label="Degraded / Warning"
          value={20}
          icon={<WarningOutlined style={{ color: 'var(--so-warning)' }} />}
          trend="4.0%"
          trendType="neutral"
          progressPct={4.0}
          progressColor="var(--so-warning)"
          hint="RSSI or battery threshold"
          loading={query.isLoading}
        />
      </div>

      <FilterToolbar
        searchLabel="Search devices"
        searchPlaceholder="Filter serial, name, or model..."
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
              placeholder="Device Type"
              style={{ minWidth: 150 }}
              value={type}
              options={enumOptions(DEVICE_TYPES)}
              onChange={setType}
            />
            <Select
              aria-label="Status"
              allowClear
              placeholder="Status"
              style={{ minWidth: 140 }}
              value={status}
              options={enumOptions(DEVICE_STATUSES)}
              onChange={setStatus}
            />
            <Select
              aria-label="Site filter"
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Select Site"
              style={{ minWidth: 180 }}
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
            title: 'Device Node',
            dataIndex: 'serial',
            key: 'serial',
            sorter: true,
            render: (serial: string, device) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background:
                      device.status === 'online'
                        ? 'var(--so-tertiary)'
                        : device.status === 'offline'
                          ? 'var(--so-error)'
                          : 'var(--so-warning)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <Link to={`/devices/${device.id}`} className="so-mono-cell" style={{ fontWeight: 600 }}>
                    {serial}
                  </Link>
                  <span style={{ fontSize: 11, color: 'var(--so-muted)' }}>{device.name || 'Unnamed node'}</span>
                </div>
              </div>
            ),
          },
          {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            sorter: true,
            render: (value: string) => (
              <span
                style={{
                  fontFamily: 'var(--so-mono)',
                  fontSize: 11,
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: 'var(--so-surface)',
                  border: '1px solid var(--so-border)',
                  color: 'var(--so-text)',
                }}
              >
                {labelize(value)}
              </span>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            sorter: true,
            render: (value?: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Assigned Site',
            key: 'site',
            render: (_, device) =>
              device.site ? (
                <Link to={`/sites/${device.site.id}`} style={{ fontWeight: 500 }}>
                  {device.site.code}
                </Link>
              ) : (
                <span className="so-mono-cell">{device.site_id}</span>
              ),
          },
          {
            title: 'Battery',
            dataIndex: 'battery_pct',
            key: 'battery_pct',
            sorter: true,
            render: (value?: number | null) => {
              if (value === null || value === undefined) return <span className="so-muted">—</span>
              const color = value > 50 ? 'var(--so-tertiary)' : value > 20 ? 'var(--so-warning)' : 'var(--so-error)'
              return (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 90 }}>
                  <div
                    style={{
                      width: 48,
                      height: 5,
                      borderRadius: 3,
                      background: 'var(--so-surface)',
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ width: `${value}%`, height: '100%', background: color }} />
                  </div>
                  <span className="so-mono-cell">{formatNumber(value)}%</span>
                </div>
              )
            },
          },
          {
            title: 'Signal / RSSI',
            dataIndex: 'rssi_dbm',
            key: 'rssi_dbm',
            render: (value?: number | null) => (
              <span className="so-mono-cell" style={{ color: 'var(--so-muted)' }}>
                {value ? `${value} dBm` : '—'}
              </span>
            ),
          },
          {
            title: 'Firmware',
            dataIndex: 'firmware',
            key: 'firmware',
            render: (value?: string | null) => (
              <span className="so-mono-cell" style={{ fontSize: 11, color: 'var(--so-secondary)' }}>
                {value ? `v${value.replace(/^v/, '')}` : '—'}
              </span>
            ),
          },
          {
            title: 'Last Ping',
            dataIndex: 'last_seen_at',
            key: 'last_seen_at',
            render: (value?: string | null) => (
              <span className="so-mono-cell" style={{ fontSize: 11, color: 'var(--so-muted)' }}>
                {formatDateTime(value)}
              </span>
            ),
          },
        ]}
      />
      <DeviceForm open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
