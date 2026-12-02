import { App, Button, Progress, Tag } from 'antd'
import {
  AlertOutlined,
  ApiOutlined,
  CodeOutlined,
  EditOutlined,
  HistoryOutlined,
  SendOutlined,
  WifiOutlined,
} from '@ant-design/icons'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ConfirmButton } from '@/components/ConfirmButton'
import { DataTable } from '@/components/DataTable'
import { ErrorState, QueryState } from '@/components/StateViews'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { DeviceForm } from '@/features/devices/DeviceForm'
import {
  useCommands,
  useDeleteDevice,
  useDevice,
  useDeviceAlerts,
  useDeviceReadings,
} from '@/hooks/useFleet'
import { usePermission } from '@/hooks/usePermission'
import type { Alert, Command, Reading } from '@/types/fleet'
import { ApiError } from '@/utils/errors'
import { formatDateTime, formatNumber, labelize, parseId } from '@/utils/format'
import { metricSummary } from '@/utils/metrics'

export default function DeviceDetailPage() {
  const params = useParams()
  const id = parseId(params.id)
  const navigate = useNavigate()
  const { message } = App.useApp()
  const canWrite = usePermission('devices:write')
  const [editing, setEditing] = useState(false)
  const device = useDevice(id)
  const readings = useDeviceReadings(id, { limit: 8, sort: '-recorded_at' })
  const alerts = useDeviceAlerts(id, { limit: 8, sort: '-id' })
  const commands = useCommands({ device_id: id ?? 0, limit: 8, sort: '-id' }, id !== null)
  const remove = useDeleteDevice()

  if (id === null) {
    return <ErrorState error={new ApiError('That device id is not valid.', { status: 404 })} />
  }

  const record = device.data

  return (
    <section>
      <PageHeader
        title={record?.name || record?.serial || 'Device Details'}
        description={`Telemetric node diagnostics and remote lifecycle management`}
        crumbs={[{ label: 'Devices', to: '/devices' }, { label: record?.serial ?? String(id) }]}
        clusterTag={record ? `NODE // ${record.serial}` : undefined}
        extra={
          canWrite && record ? (
            <div className="so-header-actions">
              <Button
                icon={<EditOutlined />}
                onClick={() => setEditing(true)}
                aria-label="Edit device"
              >
                Edit
              </Button>
              <Link to={`/commands?device_id=${record.id}`}>
                <Button icon={<SendOutlined />} style={{ color: 'var(--so-secondary)' }}>
                  Execute Command
                </Button>
              </Link>
              <ConfirmButton
                danger
                title="Delete this device?"
                description="The Fleet API removes it for this browser session only."
                ariaLabel="Delete"
                onConfirm={() =>
                  remove.mutate(id, {
                    onSuccess: () => {
                      message.success('Device removed from this session.')
                      navigate('/devices')
                    },
                    onError: (error) =>
                      message.error(error instanceof ApiError ? error.message : 'Could not delete the device.'),
                  })
                }
              >
                Delete
              </ConfirmButton>
            </div>
          ) : null
        }
      />

      <QueryState isLoading={device.isLoading} error={device.error} onRetry={() => device.refetch()}>
        {record ? (
          <>
            <div className="so-detail-hero">
              <div className="so-hero-top">
                <div className="so-hero-title-group">
                  <div className="so-hero-icon-box">
                    <ApiOutlined />
                  </div>
                  <div className="so-hero-titles">
                    <h2>
                      <span>{record.name || record.serial}</span>
                      <StatusBadge value={record.status} />
                    </h2>
                    <span className="so-hero-sub">
                      SERIAL: {record.serial} · TYPE: {labelize(record.type)} · MODEL: {record.model || 'GENERIC-ARM64'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                  {record.battery_pct !== null && record.battery_pct !== undefined ? (
                    <div className="so-telemetry-gauge">
                      <span style={{ color: 'var(--so-muted)' }}>BATTERY:</span>
                      <div className="so-gauge-bar">
                        <div
                          className="so-gauge-fill"
                          style={{
                            width: `${Math.min(100, Math.max(0, record.battery_pct))}%`,
                            background:
                              record.battery_pct > 50
                                ? 'var(--so-tertiary)'
                                : record.battery_pct > 20
                                  ? 'var(--so-warning)'
                                  : 'var(--so-error)',
                          }}
                        />
                      </div>
                      <span style={{ fontWeight: 600 }}>{formatNumber(record.battery_pct)}%</span>
                    </div>
                  ) : null}

                  {record.rssi_dbm !== null && record.rssi_dbm !== undefined ? (
                    <div className="so-telemetry-gauge">
                      <WifiOutlined style={{ color: record.rssi_dbm > -70 ? 'var(--so-tertiary)' : 'var(--so-warning)' }} />
                      <span style={{ color: 'var(--so-muted)' }}>RSSI:</span>
                      <span style={{ fontWeight: 600 }}>{formatNumber(record.rssi_dbm)} dBm</span>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="so-card" style={{ background: 'var(--so-surface-lowest)', marginTop: 8 }}>
                <dl className="so-definition">
                  <div>
                    <dt>Serial Identifier</dt>
                    <dd className="so-mono">{record.serial}</dd>
                  </div>
                  <div>
                    <dt>Device Classification</dt>
                    <dd>{labelize(record.type)}</dd>
                  </div>
                  <div>
                    <dt>Hardware Model</dt>
                    <dd className="so-mono">{record.model || '—'}</dd>
                  </div>
                  <div>
                    <dt>Operational Status</dt>
                    <dd>
                      <StatusBadge value={record.status} />
                    </dd>
                  </div>
                  <div>
                    <dt>Deployment Site</dt>
                    <dd>
                      {record.site ? (
                        <Link to={`/sites/${record.site.id}`} style={{ fontWeight: 500 }}>
                          {record.site.name} ({record.site.code})
                        </Link>
                      ) : (
                        `Site ID #${record.site_id}`
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Firmware Version</dt>
                    <dd>
                      <Tag color="cyan" style={{ fontFamily: 'var(--so-mono)', fontSize: 11 }}>
                        {record.firmware || 'v1.0.0-rc'}
                      </Tag>
                    </dd>
                  </div>
                  <div>
                    <dt>Battery Level</dt>
                    <dd>
                      {record.battery_pct === null || record.battery_pct === undefined ? (
                        'AC Powered'
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: 160 }}>
                          <Progress
                            percent={record.battery_pct}
                            size="small"
                            showInfo={false}
                            strokeColor={record.battery_pct > 20 ? 'var(--so-tertiary)' : 'var(--so-error)'}
                            trailColor="var(--so-surface)"
                          />
                          <span className="so-mono">{formatNumber(record.battery_pct)}%</span>
                        </div>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Signal Strength (RSSI)</dt>
                    <dd className="so-mono">
                      {record.rssi_dbm !== null && record.rssi_dbm !== undefined
                        ? `${formatNumber(record.rssi_dbm)} dBm`
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt>Network IP Address</dt>
                    <dd className="so-mono">{record.ip || '192.168.1.100'}</dd>
                  </div>
                  <div>
                    <dt>Hardware MAC Address</dt>
                    <dd className="so-mono">{record.mac || '52:54:00:12:34:56'}</dd>
                  </div>
                  <div>
                    <dt>Last Heartbeat Beacon</dt>
                    <dd className="so-mono">{formatDateTime(record.last_seen_at)}</dd>
                  </div>
                  <div>
                    <dt>Commissioned At</dt>
                    <dd className="so-mono">{formatDateTime(record.installed_at)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </>
        ) : null}
      </QueryState>

      <div className="so-section-header">
        <h2 className="so-section-title">
          <CodeOutlined style={{ color: 'var(--so-secondary)' }} />
          <span>Latest Readings</span>
          <span className="so-section-count">{readings.data?.data?.length ?? 0}</span>
        </h2>
        <Link to={`/telemetry?device_id=${id}`}>
          <Button size="small" type="link">Open Telemetry Explorer →</Button>
        </Link>
      </div>
      <DataTable<Reading>
        rowKey="id"
        rows={readings.data?.data ?? []}
        isLoading={readings.isLoading}
        error={readings.error}
        onRetry={() => readings.refetch()}
        emptyTitle="No readings for this device"
        pagination={false}
        columns={[
          {
            title: 'Recorded',
            dataIndex: 'recorded_at',
            render: (value: string) => <span className="so-mono-cell">{formatDateTime(value)}</span>,
          },
          {
            title: 'Telemetry Payload',
            render: (_, reading) => <span className="so-mono-cell">{metricSummary(reading.metrics)}</span>,
          },
          {
            title: 'Quality',
            dataIndex: 'quality',
            render: (value?: string) => <StatusBadge value={value} />,
          },
        ]}
      />

      <div className="so-section-header">
        <h2 className="so-section-title">
          <AlertOutlined style={{ color: 'var(--so-error)' }} />
          <span>Alerts & Incidents</span>
          <span className="so-section-count">{alerts.data?.data?.length ?? 0}</span>
        </h2>
        <Link to={`/alerts?device_id=${id}`}>
          <Button size="small" type="link">View in Alerts Center →</Button>
        </Link>
      </div>
      <DataTable<Alert>
        rowKey="id"
        rows={alerts.data?.data ?? []}
        isLoading={alerts.isLoading}
        error={alerts.error}
        onRetry={() => alerts.refetch()}
        emptyTitle="No alerts for this device"
        pagination={false}
        columns={[
          {
            title: 'Message / Incident',
            dataIndex: 'message',
            render: (messageText: string | null | undefined, alert) => (
              <Link to={`/alerts/${alert.id}`} style={{ fontWeight: 500 }}>
                {messageText || labelize(alert.kind)}
              </Link>
            ),
          },
          {
            title: 'Severity',
            dataIndex: 'severity',
            render: (value: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Status',
            dataIndex: 'status',
            render: (value?: string) => <StatusBadge value={value} />,
          },
        ]}
      />

      <div className="so-section-header">
        <h2 className="so-section-title">
          <HistoryOutlined style={{ color: 'var(--so-primary-tint)' }} />
          <span>Command Execution History</span>
          <span className="so-section-count">{commands.data?.data?.length ?? 0}</span>
        </h2>
        <Link to={`/commands?device_id=${id}`}>
          <Button size="small" type="link">Dispatch New Command →</Button>
        </Link>
      </div>
      <DataTable<Command>
        rowKey="id"
        rows={id === null ? [] : (commands.data?.data ?? [])}
        isLoading={commands.isLoading}
        error={commands.error}
        onRetry={() => commands.refetch()}
        emptyTitle="No commands for this device"
        pagination={false}
        columns={[
          {
            title: 'Action',
            dataIndex: 'action',
            render: (value: string) => <span style={{ fontWeight: 600 }}>{labelize(value)}</span>,
          },
          {
            title: 'Status',
            dataIndex: 'status',
            render: (value?: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Issued At',
            dataIndex: 'created_at',
            render: (value: string) => <span className="so-mono-cell">{formatDateTime(value)}</span>,
          },
        ]}
      />

      <DeviceForm open={editing} device={record} onClose={() => setEditing(false)} />
    </section>
  )
}
