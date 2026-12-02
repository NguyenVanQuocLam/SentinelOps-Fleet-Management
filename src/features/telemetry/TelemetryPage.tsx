import { useVirtualizer } from '@tanstack/react-virtual'
import {
  DownloadOutlined,
  LineChartOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { Button, Select } from 'antd'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '@/components/ChartCard'
import { DeviceSelect } from '@/components/DeviceSelect'
import { FilterToolbar } from '@/components/FilterToolbar'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { READING_QUALITIES } from '@/constants/fleet'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useInfiniteReadings } from '@/hooks/useFleet'
import { useTimeRange } from '@/hooks/useTimeRange'
import { formatDateTime, formatTime, labelize } from '@/utils/format'
import { uniqueById } from '@/utils/listParams'
import { chartPoints, metricSummary, numericMetricKeys } from '@/utils/metrics'

export default function TelemetryPage() {
  const [q, setQ] = useState('')
  const [deviceId, setDeviceId] = useState<number>()
  const [quality, setQuality] = useState<string>()
  const [metric, setMetric] = useState<string>()
  const [aggregation, setAggregation] = useState<'30s' | '1m' | '5m' | '15m' | 'Raw'>('1m')
  const search = useDebouncedValue(q, 300)
  const range = useTimeRange('24h')
  const parentRef = useRef<HTMLDivElement>(null)

  const query = useInfiniteReadings({
    limit: 50,
    q: search || undefined,
    device_id: deviceId,
    quality: quality || undefined,
    recorded_at_gte: range.from,
    recorded_at_lte: range.to,
    sort: '-recorded_at',
    expand: 'device',
  })

  const rows = useMemo(
    () => uniqueById(query.data?.pages.flatMap((page) => page.data) ?? []),
    [query.data],
  )
  const metrics = useMemo(() => numericMetricKeys(rows), [rows])
  const activeMetric = metric && metrics.includes(metric) ? metric : metrics[0]
  const points = useMemo(
    () => (activeMetric ? chartPoints(rows, activeMetric).slice(-200) : []),
    [rows, activeMetric],
  )

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 8,
    getItemKey: (index) => rows[index]?.id ?? index,
  })

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query

  useEffect(() => {
    const element = parentRef.current
    if (!element) return
    const onScroll = () => {
      const nearEnd = element.scrollTop + element.clientHeight >= element.scrollHeight - 160
      if (nearEnd && hasNextPage && !isFetchingNextPage) void fetchNextPage()
    }
    element.addEventListener('scroll', onScroll)
    return () => element.removeEventListener('scroll', onScroll)
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  return (
    <section>
      <PageHeader
        title="Telemetry Explorer"
        clusterTag="STREAM-V2"
        description="Analyze real-time sensor streams, signal metrics, and physical telemetry across global edge nodes."
        crumbs={[{ label: 'Fleet Ops' }, { label: 'Telemetry' }]}
        extra={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', background: 'var(--so-surface)', borderRadius: 4, padding: 2 }}>
              {(['30s', '1m', '5m', '15m', 'Raw'] as const).map((agg) => (
                <button
                  key={agg}
                  type="button"
                  onClick={() => setAggregation(agg)}
                  style={{
                    background: aggregation === agg ? 'var(--so-surface-high)' : 'transparent',
                    color: aggregation === agg ? 'var(--so-primary-tint)' : 'var(--so-muted)',
                    fontWeight: aggregation === agg ? 600 : 400,
                    border: 'none',
                    padding: '3px 8px',
                    borderRadius: 3,
                    cursor: 'pointer',
                    fontSize: 11,
                    fontFamily: 'var(--so-mono)',
                  }}
                >
                  {agg}
                </button>
              ))}
            </div>
            <Button icon={<DownloadOutlined />}>Export Dataset</Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => query.refetch()}
              aria-label="Refresh telemetry"
            >
              Refresh
            </Button>
          </div>
        }
      />

      <FilterToolbar
        searchLabel="Search readings"
        searchPlaceholder="Filter metric payload or device..."
        searchValue={q}
        onSearchChange={setQ}
        onClear={() => {
          setQ('')
          setDeviceId(undefined)
          setQuality(undefined)
          setMetric(undefined)
        }}
        filters={
          <>
            <DeviceSelect value={deviceId} onChange={setDeviceId} />
            <Select
              aria-label="Metric"
              placeholder="Select Metric"
              style={{ minWidth: 150 }}
              value={activeMetric}
              options={metrics.map((m) => ({ value: m, label: labelize(m) }))}
              onChange={setMetric}
              disabled={metrics.length === 0}
            />
            <Select
              aria-label="Quality"
              allowClear
              placeholder="Data Quality"
              style={{ minWidth: 140 }}
              value={quality}
              options={READING_QUALITIES.map((value) => ({ value, label: labelize(value) }))}
              onChange={setQuality}
            />
          </>
        }
      />

      {points.length > 0 ? (
        <div style={{ marginBottom: 20 }}>
          <ChartCard
            title={`Telemetry Series — ${activeMetric ? labelize(activeMetric) : 'Metric'} (${points.length} points)`}
            isLoading={query.isLoading}
            error={query.error}
            isEmpty={points.length === 0}
            onRetry={() => query.refetch()}
          >
            <div className="so-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points}>
                  <CartesianGrid stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="recordedAt"
                    tickFormatter={(value) => formatTime(String(value))}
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
                    name={activeMetric ? labelize(activeMetric) : 'Reading'}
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

      <div className="so-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '12px 16px',
            background: 'var(--so-surface-lowest)',
            borderBottom: '1px solid var(--so-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LineChartOutlined style={{ color: 'var(--so-secondary)' }} />
            <span style={{ fontWeight: 600, fontSize: 13 }}>Virtualized Raw Stream Log</span>
            <span
              style={{
                fontFamily: 'var(--so-mono)',
                fontSize: 11,
                padding: '1px 6px',
                borderRadius: 4,
                background: 'var(--so-surface-high)',
                color: 'var(--so-secondary)',
              }}
            >
              {rows.length} loaded
            </span>
          </div>
          <span className="so-muted" style={{ fontSize: 11 }}>
            Smooth 60fps virtualization active
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '190px 140px 1fr 100px',
            gap: 12,
            padding: '8px 16px',
            background: 'var(--so-surface-lowest)',
            borderBottom: '1px solid var(--so-border)',
            fontSize: 11,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: 'var(--so-muted)',
          }}
        >
          <span>Timestamp (UTC)</span>
          <span>Device Node</span>
          <span>Telemetry Payload</span>
          <span>Quality</span>
        </div>

        <div ref={parentRef} className="so-virtual" style={{ border: 'none', borderRadius: 0 }}>
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const reading = rows[virtualRow.index]
              if (!reading) return null
              return (
                <div
                  key={reading.id}
                  className="so-virtual-row"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <span className="so-mono-cell" style={{ color: 'var(--so-muted)' }}>
                    {formatDateTime(reading.recorded_at)}
                  </span>
                  <Link to={`/devices/${reading.device_id}`} className="so-mono-cell" style={{ fontWeight: 600 }}>
                    {reading.device?.serial || `dev-${reading.device_id}`}
                  </Link>
                  <span className="so-mono-cell" style={{ color: 'var(--so-text-variant)' }}>
                    {metricSummary(reading.metrics)}
                  </span>
                  <div>
                    <StatusBadge value={reading.quality ?? 'good'} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {isFetchingNextPage ? (
          <div style={{ padding: 12, textAlign: 'center', background: 'var(--so-surface-low)' }}>
            <span className="so-muted" style={{ fontSize: 12 }}>
              Streaming next batch from Fleet API...
            </span>
          </div>
        ) : null}
      </div>
    </section>
  )
}
