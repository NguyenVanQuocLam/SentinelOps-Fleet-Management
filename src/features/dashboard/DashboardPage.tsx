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
  online: '#0f766e',
  degraded: '#d97706',
  provisioning: '#2563eb',
  offline: '#64748b',
  retired: '#94a3b8',
  critical: '#dc2626',
  warning: '#d97706',
  info: '#2563eb',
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

  return (
    <section>
      <PageHeader
        title="Overview"
        description="Counts come from Fleet API totals. The dataset is simulated."
        crumbs={[{ label: 'Overview' }]}
        extra={
          <Button onClick={() => summary.refetch()} aria-label="Refresh overview">
            Refresh
          </Button>
        }
      />
      {anyWidget ? null : <p className="so-muted">Turn a dashboard widget back on in Settings.</p>}
      {widgets.kpis ? (
        <div className="so-grid">
          <MetricCard label="Sites" value={summary.data?.sites} loading={summary.isLoading} />
          <MetricCard label="Devices" value={summary.data?.devices} loading={summary.isLoading} />
          <MetricCard
            label="Online"
            value={summary.data?.deviceStatus.online}
            hint="status = online"
            loading={summary.isLoading}
          />
          <MetricCard
            label="Open alerts"
            value={summary.data?.alertStatus.open}
            hint="status = open"
            loading={summary.isLoading}
          />
        </div>
      ) : null}
      <div className="so-split" style={{ marginTop: 16 }}>
        {widgets.status ? (
          <ChartCard
            title="Devices by status"
            isLoading={summary.isLoading}
            error={summary.error}
            isEmpty={!summary.isLoading && statusData.length === 0}
            emptyTitle="No devices in the fleet totals"
            onRetry={() => summary.refetch()}
          >
            <div className="so-chart">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={90} label>
                    {statusData.map((entry) => (
                      <Cell key={entry.key} fill={STATUS_COLORS[entry.key] ?? '#0f766e'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        ) : null}
        {widgets.alerts ? (
          <ChartCard
            title="Alerts by severity"
            isLoading={summary.isLoading}
            error={summary.error}
            isEmpty={!summary.isLoading && alertData.every((item) => item.value === 0)}
            emptyTitle="No alerts"
            onRetry={() => summary.refetch()}
          >
            <div className="so-chart">
              <ResponsiveContainer>
                <BarChart data={alertData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name="Alerts">
                    {alertData.map((entry) => (
                      <Cell key={entry.key} fill={STATUS_COLORS[entry.key] ?? '#2563eb'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        ) : null}
      </div>
      {widgets.telemetry ? (
        <div style={{ marginTop: 16 }}>
          <ChartCard
            title="Telemetry"
            isLoading={Boolean(deviceId) && (readings.isLoading || readings.isFetching)}
            error={deviceId ? readings.error : null}
            isEmpty={!deviceId || (!readings.isLoading && points.length === 0)}
            emptyTitle={deviceId ? 'No numeric readings in this range' : 'Select a device'}
            onRetry={() => readings.refetch()}
            extra={
              <div className="so-header-actions">
                <DeviceSelect value={deviceId} onChange={setDeviceId} />
                <Select
                  aria-label="Metric"
                  placeholder="Metric"
                  style={{ minWidth: 160 }}
                  value={activeMetric}
                  options={enumOptions(metrics)}
                  onChange={setMetric}
                  disabled={metrics.length === 0}
                />
                <Select
                  aria-label="Time range"
                  style={{ minWidth: 140 }}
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
              <ResponsiveContainer>
                <LineChart data={points}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="recordedAt" tickFormatter={(value) => formatTime(String(value))} minTickGap={28} />
                  <YAxis />
                  <Tooltip labelFormatter={(value) => formatDateTime(String(value))} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name={activeMetric ? labelize(activeMetric) : 'Value'}
                    stroke="#0f766e"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      ) : null}
      {widgets.live ? (
        <section className="so-card" style={{ marginTop: 16 }} aria-label="Live events">
          <div className="so-page-header" style={{ marginBottom: 8 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Live events</h2>
            <Button aria-label={paused ? 'Resume live view' : 'Pause live view'} onClick={() => setPaused(!paused)}>
              {paused ? 'Resume' : 'Pause'}
            </Button>
          </div>
          {events.length === 0 ? (
            <p className="so-muted">Waiting for the Fleet stream.</p>
          ) : (
            <div className="so-live-list">
              {events.map((event) => (
                <div className="so-live-row" key={eventKey(event)}>
                  <div>
                    <StatusBadge value={event.topic} />
                    <div>{describeEvent(event)}</div>
                  </div>
                  <span className="so-muted">{formatTime(event.ts)}</span>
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
  if (event.topic === 'devices') return `${event.data.serial} ${event.data.status}`
  return event.data.message || event.data.serial || labelize(event.data.kind ?? 'alert')
}
