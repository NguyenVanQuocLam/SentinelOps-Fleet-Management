import { App, Button } from 'antd'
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
        title={record?.name || record?.serial || 'Device'}
        crumbs={[{ label: 'Devices', to: '/devices' }, { label: record?.serial ?? String(id) }]}
        extra={
          canWrite && record ? (
            <div className="so-header-actions">
              <Button onClick={() => setEditing(true)} aria-label="Edit device">
                Edit
              </Button>
              <ConfirmButton
                danger
                title="Delete this device?"
                description="The Fleet API removes it for this browser session only."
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
          <div className="so-card">
            <dl className="so-definition">
              <dt>Serial</dt>
              <dd>{record.serial}</dd>
              <dt>Type</dt>
              <dd>{labelize(record.type)}</dd>
              <dt>Model</dt>
              <dd>{record.model || '—'}</dd>
              <dt>Status</dt>
              <dd>
                <StatusBadge value={record.status} />
              </dd>
              <dt>Site</dt>
              <dd>
                {record.site ? (
                  <Link to={`/sites/${record.site.id}`}>{record.site.name}</Link>
                ) : (
                  record.site_id
                )}
              </dd>
              <dt>Firmware</dt>
              <dd>{record.firmware || '—'}</dd>
              <dt>Battery</dt>
              <dd>{record.battery_pct === null || record.battery_pct === undefined ? '—' : `${formatNumber(record.battery_pct)}%`}</dd>
              <dt>RSSI</dt>
              <dd>{formatNumber(record.rssi_dbm)}</dd>
              <dt>IP</dt>
              <dd>{record.ip || '—'}</dd>
              <dt>MAC</dt>
              <dd>{record.mac || '—'}</dd>
              <dt>Last seen</dt>
              <dd>{formatDateTime(record.last_seen_at)}</dd>
              <dt>Installed</dt>
              <dd>{formatDateTime(record.installed_at)}</dd>
            </dl>
          </div>
        ) : null}
      </QueryState>
      <h2>Latest readings</h2>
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
            render: (value: string) => formatDateTime(value),
          },
          { title: 'Metrics', render: (_, reading) => metricSummary(reading.metrics) },
          { title: 'Quality', dataIndex: 'quality', render: (value?: string) => <StatusBadge value={value} /> },
        ]}
      />
      <h2>Alerts</h2>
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
            title: 'Message',
            dataIndex: 'message',
            render: (messageText: string | null | undefined, alert) => (
              <Link to={`/alerts/${alert.id}`}>{messageText || labelize(alert.kind)}</Link>
            ),
          },
          { title: 'Severity', dataIndex: 'severity', render: (value: string) => <StatusBadge value={value} /> },
          { title: 'Status', dataIndex: 'status', render: (value?: string) => <StatusBadge value={value} /> },
        ]}
      />
      <h2>Commands</h2>
      <DataTable<Command>
        rowKey="id"
        rows={id === null ? [] : (commands.data?.data ?? [])}
        isLoading={commands.isLoading}
        error={commands.error}
        onRetry={() => commands.refetch()}
        emptyTitle="No commands for this device"
        pagination={false}
        columns={[
          { title: 'Action', dataIndex: 'action', render: (value: string) => labelize(value) },
          { title: 'Status', dataIndex: 'status', render: (value?: string) => <StatusBadge value={value} /> },
          { title: 'Issued', dataIndex: 'created_at', render: (value: string) => formatDateTime(value) },
        ]}
      />
      <DeviceForm open={editing} device={record} onClose={() => setEditing(false)} />
    </section>
  )
}
