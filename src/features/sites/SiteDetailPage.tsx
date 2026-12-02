import { App, Button, Tag } from 'antd'
import {
  BankOutlined,
  CompassOutlined,
  EditOutlined,
  EnvironmentOutlined,
  LaptopOutlined,
} from '@ant-design/icons'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ConfirmButton } from '@/components/ConfirmButton'
import { DataTable } from '@/components/DataTable'
import { ErrorState, QueryState } from '@/components/StateViews'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { SiteForm } from '@/features/sites/SiteForm'
import { usePermission } from '@/hooks/usePermission'
import { useDeleteSite, useSite, useSiteDevices } from '@/hooks/useFleet'
import { usePaging } from '@/hooks/usePaging'
import type { Device } from '@/types/fleet'
import { ApiError } from '@/utils/errors'
import { formatAddress, formatNumber, labelize, parseId } from '@/utils/format'

export default function SiteDetailPage() {
  const params = useParams()
  const id = parseId(params.id)
  const navigate = useNavigate()
  const { message } = App.useApp()
  const canWrite = usePermission('sites:write')
  const [editing, setEditing] = useState(false)
  const paging = usePaging()
  const site = useSite(id)
  const devices = useSiteDevices(id, { page: paging.page, limit: paging.limit, sort: paging.sort ?? 'serial' })
  const remove = useDeleteSite()

  if (id === null) {
    return <ErrorState error={new ApiError('That site id is not valid.', { status: 404 })} />
  }

  const record = site.data

  return (
    <section>
      <PageHeader
        title={record?.name ?? 'Site Details'}
        description="Facility perimeter telemetry, regional topology, and connected edge nodes"
        crumbs={[{ label: 'Sites', to: '/sites' }, { label: record?.code ?? String(id) }]}
        clusterTag={record ? `FACILITY // ${record.code}` : undefined}
        extra={
          canWrite && record ? (
            <div className="so-header-actions">
              <Button
                icon={<EditOutlined />}
                onClick={() => setEditing(true)}
                aria-label="Edit site"
              >
                Edit
              </Button>
              <ConfirmButton
                danger
                title="Delete this site?"
                description="The Fleet API removes it for this browser session only."
                ariaLabel="Delete"
                onConfirm={() =>
                  remove.mutate(id, {
                    onSuccess: () => {
                      message.success('Site removed from this session.')
                      navigate('/sites')
                    },
                    onError: (error) =>
                      message.error(error instanceof ApiError ? error.message : 'Could not delete the site.'),
                  })
                }
              >
                Delete
              </ConfirmButton>
            </div>
          ) : null
        }
      />

      <QueryState
        isLoading={site.isLoading}
        error={site.error}
        onRetry={() => site.refetch()}
        isEmpty={!record}
        emptyTitle="Site not found"
      >
        {record ? (
          <div className="so-detail-hero">
            <div className="so-hero-top">
              <div className="so-hero-title-group">
                <div className="so-hero-icon-box">
                  <BankOutlined />
                </div>
                <div className="so-hero-titles">
                  <h2>
                    <span>{record.name}</span>
                    <StatusBadge value={record.status} />
                  </h2>
                  <span className="so-hero-sub">
                    CODE: {record.code} · KIND: {record.kind ? labelize(record.kind) : 'General Facility'} · TIMEZONE: {record.timezone || 'UTC'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <Tag color="blue" style={{ fontFamily: 'var(--so-mono)', padding: '4px 10px', fontSize: 12 }}>
                  <LaptopOutlined style={{ marginRight: 6 }} />
                  {formatNumber(record.device_count)} DEPLOYED DEVICES
                </Tag>
              </div>
            </div>

            <div className="so-card" style={{ background: 'var(--so-surface-lowest)', marginTop: 8 }}>
              <dl className="so-definition">
                <div>
                  <dt>Facility Code</dt>
                  <dd className="so-mono">{record.code}</dd>
                </div>
                <div>
                  <dt>Infrastructure Classification</dt>
                  <dd>{record.kind ? labelize(record.kind) : '—'}</dd>
                </div>
                <div>
                  <dt>Operational Status</dt>
                  <dd>
                    <StatusBadge value={record.status} />
                  </dd>
                </div>
                <div>
                  <dt>Physical Address</dt>
                  <dd style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <EnvironmentOutlined style={{ color: 'var(--so-secondary)' }} />
                    {formatAddress(record.address)}
                  </dd>
                </div>
                <div>
                  <dt>Timezone Reference</dt>
                  <dd className="so-mono">{record.timezone || '—'}</dd>
                </div>
                <div>
                  <dt>GPS Coordinates</dt>
                  <dd className="so-mono" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CompassOutlined style={{ color: 'var(--so-primary-tint)' }} />
                    {formatNumber(record.lat)}, {formatNumber(record.lon)}
                  </dd>
                </div>
                <div>
                  <dt>Connected IoT Fleet Devices</dt>
                  <dd className="so-mono" style={{ fontWeight: 600, color: 'var(--so-primary-tint)' }}>
                    {formatNumber(record.device_count)} nodes active
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        ) : null}
      </QueryState>

      <div className="so-section-header">
        <h2 className="so-section-title">
          <LaptopOutlined style={{ color: 'var(--so-secondary)' }} />
          <span>Devices Deployed at this Facility</span>
          <span className="so-section-count">{devices.data?.meta.total ?? 0}</span>
        </h2>
      </div>

      <DataTable<Device>
        rowKey="id"
        rows={devices.data?.data ?? []}
        isLoading={devices.isLoading}
        error={devices.error}
        onRetry={() => devices.refetch()}
        emptyTitle="This site has no devices"
        scroll={{ x: 720 }}
        onChange={paging.onChange}
        pagination={{
          current: paging.page,
          pageSize: paging.limit,
          total: devices.data?.meta.total,
          showSizeChanger: true,
          pageSizeOptions: [20, 50, 100],
        }}
        columns={[
          {
            title: 'Serial',
            dataIndex: 'serial',
            key: 'serial',
            sorter: true,
            render: (serial: string, device) => (
              <Link to={`/devices/${device.id}`} className="so-mono-cell" style={{ fontWeight: 600 }}>
                {serial}
              </Link>
            ),
          },
          {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
            render: (name?: string | null) => name || '—',
          },
          {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (value: string) => labelize(value),
          },
          {
            title: 'Firmware',
            dataIndex: 'firmware',
            key: 'firmware',
            render: (firmware?: string) => (
              <Tag color="geekblue" style={{ fontFamily: 'var(--so-mono)', fontSize: 11 }}>
                {firmware || 'v1.0.0'}
              </Tag>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (value?: string) => <StatusBadge value={value} />,
          },
        ]}
      />

      <SiteForm open={editing} site={site.data} onClose={() => setEditing(false)} />
    </section>
  )
}
