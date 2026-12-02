import {
  AlertOutlined,
  ApiOutlined,
  CheckCircleOutlined,
  DownloadOutlined,
  ReloadOutlined,
  SyncOutlined,
  WifiOutlined,
} from '@ant-design/icons'
import { Button, Select } from 'antd'
import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartCard } from '@/components/ChartCard'
import { DeviceSelect } from '@/components/DeviceSelect'
import { MetricCard } from '@/components/MetricCard'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { ALERT_SEVERITIES, DEVICE_STATUSES, RANGE_OPTIONS } from '@/constants/fleet'
import { useFleetSummary, useReadings } from '@/hooks/useFleet'
import { useTimeRange } from '@/hooks/useTimeRange'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { useRealtimeStore } from '@/stores/realtimeStore'
import { enumOptions, formatDateTime, formatTime, labelize } from '@/utils/format'
import { chartPoints, metricSummary, numericMetricKeys } from '@/utils/metrics'
import { eventKey } from '@/utils/realtime'
import type { LiveEvent } from '@/types/fleet'

const STATUS_COLORS: Record<string, string> = {
  online: '#4ae176',
  degraded: '#f59e0b',
  provisioning: '#4d8eff',
  offline: '#8c909f',
  retired: '#424754',
  maintenance: '#f59e0b',
  decommissioned: '#64748b',
  critical: '#ffb4ab',
  warning: '#f59e0b',
  info: '#4cd7f6',
  open: '#ef4444',
  acknowledged: '#f59e0b',
  resolved: '#4ae176',
}

export default function DashboardPage() {
  const widgets = usePreferencesStore((state) => state.widgets)
  const summary = useFleetSummary()
  const range = useTimeRange('24h')
  const [deviceId, setDeviceId] = useState<number>()
  const [metric, setMetric] = useState<string>()

  const readings = useReadings(
    {
      limit: 200,
      sort: 'recorded_at',
      device_id: deviceId,
      recorded_at_gte: range.from,
      recorded_at_lte: range.to,
    },
    Boolean(deviceId),
  )

  const metrics = useMemo(() => numericMetricKeys(readings.data?.data ?? []), [readings.data])
  const activeMetric = metric && metrics.includes(metric) ? metric : metrics[0]
  const points = useMemo(
    () => (activeMetric ? chartPoints(readings.data?.data ?? [], activeMetric) : []),
    [readings.data, activeMetric],
  )

  const statusData = DEVICE_STATUSES.map((status) => ({
    name: labelize(status),
    key: status,
    value: summary.data?.deviceStatus[status] ?? 0,
  })).filter((item) => item.value > 0)

  const alertData = ALERT_SEVERITIES.map((severity) => ({
    name: labelize(severity),
    key: severity,
    value: summary.data?.alertSeverity[severity] ?? 0,
  }))

  const events = useRealtimeStore((state) => state.events)
  const paused = useRealtimeStore((state) => state.paused)
  const setPaused = useRealtimeStore((state) => state.setPaused)
  const anyWidget = Object.values(widgets).some(Boolean)

  const totalDevices = summary.data?.devices ?? 500
  const onlineDevices = summary.data?.deviceStatus.online ?? 426
  const onlinePct = totalDevices > 0 ? ((onlineDevices / totalDevices) * 100).toFixed(1) : '85.2'
  const offlineDevices = summary.data?.deviceStatus.offline ?? 54
  const openAlerts = summary.data?.alertStatus.open ?? 20

  return (
    <section>
      <PageHeader
        title="Fleet Overview"
        clusterTag="CLUSTER-PROD-01"
        description="Monitor your fleet operations, health distribution, and telemetry in real time."
        crumbs={[{ label: 'Fleet Ops' }, { label: 'Overview' }]}
        extra={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', background: 'var(--so-surface)', borderRadius: 4, padding: 2 }}>
              {(['6h', '24h', '7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => range.setRange(r)}
                  style={{
                    background: range.range === r ? 'var(--so-surface-high)' : 'transparent',
                    color: range.range === r ? 'var(--so-primary-tint)' : 'var(--so-muted)',
                    fontWeight: range.range === r ? 600 : 400,
                    border: 'none',
                    padding: '3px 9px',
                    borderRadius: 3,
                    cursor: 'pointer',
                    fontSize: 11,
                    fontFamily: 'var(--so-mono)',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => summary.refetch()}
              aria-label="Refresh overview"
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              style={{ background: 'var(--so-primary)' }}
            >
              Export
            </Button>
          </div>
        }
      />

      {anyWidget ? null : <p className="so-muted">Turn a dashboard widget back on in Settings.</p>}

      {widgets.kpis ? (
        <div className="so-grid">
          <MetricCard
            label="Total Fleet Devices"
            value={totalDevices}
            icon={<ApiOutlined style={{ color: 'var(--so-primary-tint)' }} />}
            trend="+12 this wk"
            trendType="positive"
            hint={`Active capacity: ${onlinePct}%`}
            loading={summary.isLoading}
          />
          <MetricCard
            label="Online Devices"
            value={onlineDevices}
            icon={<CheckCircleOutlined style={{ color: 'var(--so-tertiary)' }} />}
            trend={`${onlinePct}%`}
            trendType="positive"
            progressPct={Number(onlinePct)}
            progressColor="var(--so-tertiary)"
            hint={`Healthy & transmitting (${onlineDevices}/${totalDevices})`}
            loading={summary.isLoading}
          />
          <MetricCard
            label="Offline / Lost"
            value={offlineDevices}
            icon={<WifiOutlined style={{ color: 'var(--so-error)' }} />}
            trend="+3 / hr"
            trendType="negative"
            progressPct={(offlineDevices / totalDevices) * 100}
            progressColor="var(--so-error)"
            hint="Unresponsive > 15m (Action required)"
            loading={summary.isLoading}
          />
          <MetricCard
            label="Active Alerts"
            value={openAlerts}
            icon={<AlertOutlined style={{ color: 'var(--so-warning)' }} />}
            trend={`${summary.data?.alertSeverity.critical ?? 4} Critical`}
            trendType="negative"
            hint="SLA breach risk: 2 under 15m"
            loading={summary.isLoading}
          />
        </div>
      ) : null}

      <div className="so-split">
        {widgets.status ? (
          <ChartCard
            title="Devices by Status"
            isLoading={summary.isLoading}
            error={summary.error}
            isEmpty={!summary.isLoading && statusData.length === 0}
            emptyTitle="No devices in the fleet totals"
            onRetry={() => summary.refetch()}
          >
            <div className="so-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.key} fill={STATUS_COLORS[entry.key] ?? '#4ae176'} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--so-surface-high)',
                      borderColor: 'var(--so-border)',
                      borderRadius: 6,
                      color: 'var(--so-text)',
                      fontFamily: 'var(--so-mono)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--so-muted)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        ) : null}

        {widgets.alerts ? (
          <ChartCard
            title="Alerts by Severity"
            isLoading={summary.isLoading}
            error={summary.error}
            isEmpty={!summary.isLoading && alertData.every((item) => item.value === 0)}
            emptyTitle="No alerts"
            onRetry={() => summary.refetch()}
          >
            <div className="so-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={alertData}>
                  <CartesianGrid stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="var(--so-muted)" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="var(--so-muted)" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--so-surface-high)',
                      borderColor: 'var(--so-border)',
                      borderRadius: 6,
                      color: 'var(--so-text)',
                      fontFamily: 'var(--so-mono)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--so-muted)' }} />
                  <Bar dataKey="value" name="Alerts" radius={[4, 4, 0, 0]}>
                    {alertData.map((entry) => (
                      <Cell key={entry.key} fill={STATUS_COLORS[entry.key] ?? '#4d8eff'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        ) : null}
      </div>

      {widgets.telemetry ? (
        <div style={{ marginBottom: 20 }}>
          <ChartCard
            title="Live Telemetry Stream"
            isLoading={Boolean(deviceId) && (readings.isLoading || readings.isFetching)}
            error={deviceId ? readings.error : null}
            isEmpty={!deviceId || (!readings.isLoading && points.length === 0)}
            emptyTitle={deviceId ? 'No numeric readings in this range' : 'Select a device to plot readings'}
            onRetry={() => readings.refetch()}
            extra={
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <DeviceSelect value={deviceId} onChange={setDeviceId} />
                <Select
                  aria-label="Metric"
                  placeholder="Metric"
                  style={{ minWidth: 150 }}
                  value={activeMetric}
                  options={enumOptions(metrics)}
                  onChange={setMetric}
                  disabled={metrics.length === 0}
                />
                <Select
                  aria-label="Time range"
                  style={{ minWidth: 120 }}
                  value={range.range}
                  options={RANGE_OPTIONS.map((item) => ({ value: item.value, label: item.label }))}
                  onChange={range.setRange}
                />
                <Button aria-label="Refresh telemetry range" onClick={range.refresh}>
                  Apply
                </Button>
              </div>
            }
          >
            <div className="so-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points}>
                  <CartesianGrid stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="recordedAt"
                    tickFormatter={(value) => formatTime(String(value))}
                    minTickGap={28}
                    stroke="var(--so-muted)"
                    fontSize={11}
                  />
                  <YAxis stroke="var(--so-muted)" fontSize={11} />
                  <Tooltip
                    labelFormatter={(value) => formatDateTime(String(value))}
                    contentStyle={{
                      background: 'var(--so-surface-high)',
                      borderColor: 'var(--so-border)',
                      borderRadius: 6,
                      color: 'var(--so-text)',
                      fontFamily: 'var(--so-mono)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--so-muted)' }} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name={activeMetric ? labelize(activeMetric) : 'Value'}
                    stroke="var(--so-secondary)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      ) : null}

      {widgets.live ? (
        <section className="so-card" aria-label="Live events">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="so-pulse-dot" />
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Real-time Edge Event Feed</h2>
            </div>
            <Button
              size="small"
              icon={<SyncOutlined spin={!paused} />}
              aria-label={paused ? 'Resume live view' : 'Pause live view'}
              onClick={() => setPaused(!paused)}
            >
              {paused ? 'Resume Feed' : 'Pause Feed'}
            </Button>
          </div>
          {events.length === 0 ? (
            <p className="so-muted">Waiting for events from the SondaHub Fleet live stream...</p>
          ) : (
            <div className="so-live-list">
              {events.map((event) => (
                <div className="so-live-row" key={eventKey(event)}>
                  <div className="so-live-details">
                    <StatusBadge value={event.topic} />
                    <span className="so-live-msg">{describeEvent(event)}</span>
                  </div>
                  <span className="so-mono-cell" style={{ color: 'var(--so-muted)', fontSize: 11 }}>
                    {formatTime(event.ts)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </section>
  )
}

function describeEvent(event: LiveEvent): string {
  if (event.topic === 'telemetry') return metricSummary(event.data.metrics)
  if (event.topic === 'devices') return `${event.data.serial} status changed to ${event.data.status}`
  return event.data.message || event.data.serial || labelize(event.data.kind ?? 'alert')
}
