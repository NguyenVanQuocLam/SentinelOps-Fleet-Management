import { useVirtualizer } from '@tanstack/react-virtual'
import { Button, Select } from 'antd'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ResponsiveContainer } from 'recharts'
import { ChartCard } from '@/components/ChartCard'
import { DeviceSelect } from '@/components/DeviceSelect'
import { FilterToolbar } from '@/components/FilterToolbar'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { RANGE_OPTIONS, READING_QUALITIES } from '@/constants/fleet'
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
    estimateSize: () => 52,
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
        title="Telemetry"
        description="Readings stay paged. The list virtualizes rows that are already loaded."
        crumbs={[{ label: 'Telemetry' }]}
      />
      <FilterToolbar
        searchLabel="Search readings"
        searchPlaceholder="Search text fields"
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
              aria-label="Quality"
              allowClear
              placeholder="Quality"
              style={{ minWidth: 140 }}
              value={quality}
              options={READING_QUALITIES.map((value) => ({ value, label: labelize(value) }))}
              onChange={setQuality}
            />
            <Select
              aria-label="Time range"
              style={{ minWidth: 140 }}
              value={range.range}
              options={RANGE_OPTIONS.map((item) => ({ value: item.value, label: item.label }))}
              onChange={range.setRange}
            />
            <Button aria-label="Refresh telemetry" onClick={range.refresh}>
              Apply
            </Button>
          </>
        }
      />
      <ChartCard
        title={activeMetric ? labelize(activeMetric) : 'Metric'}
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={!query.isLoading && points.length === 0}
        onRetry={() => query.refetch()}
        extra={
          <Select
            aria-label="Metric"
            placeholder="Metric"
            style={{ minWidth: 180 }}
            value={activeMetric}
            options={metrics.map((value) => ({ value, label: labelize(value) }))}
            onChange={setMetric}
            disabled={metrics.length === 0}
          />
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
              <Line type="monotone" dataKey="value" name={activeMetric ? labelize(activeMetric) : 'Value'} stroke="#0f766e" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
      <div style={{ marginTop: 16 }}>
        {query.isLoading ? <p className="so-muted">Loading readings…</p> : null}
        {query.error ? (
          <Button onClick={() => query.refetch()} aria-label="Retry readings">
            Retry
          </Button>
        ) : null}
        <div className="so-virtual" ref={parentRef} aria-label="Readings list">
          <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
            {virtualizer.getVirtualItems().map((item) => {
              const reading = rows[item.index]
              if (!reading) return null
              return (
                <div
                  key={reading.id}
                  className="so-virtual-row"
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: item.size, transform: `translateY(${item.start}px)` }}
                >
                  <span>{formatDateTime(reading.recorded_at)}</span>
                  <span>
                    {reading.device ? (
                      <Link to={`/devices/${reading.device.id}`}>{reading.device.serial}</Link>
                    ) : (
                      reading.device_id
                    )}
                  </span>
                  <span>{metricSummary(reading.metrics)}</span>
                  <StatusBadge value={reading.quality} />
                </div>
              )
            })}
          </div>
        </div>
        <p className="so-muted" aria-live="polite">
          {query.isFetchingNextPage
            ? 'Loading more readings…'
            : query.hasNextPage
              ? `${rows.length} readings loaded. Scroll for more.`
              : rows.length === 0
                ? 'No readings in this range.'
                : `End of list. ${rows.length} readings.`}
        </p>
      </div>
    </section>
  )
}
