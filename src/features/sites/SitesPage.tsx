import {
  CheckCircleOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  PlusOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { Button, Select } from 'antd'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { FilterToolbar } from '@/components/FilterToolbar'
import { MetricCard } from '@/components/MetricCard'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { SITE_KINDS, SITE_STATUSES } from '@/constants/fleet'
import { SiteForm } from '@/features/sites/SiteForm'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useSites } from '@/hooks/useFleet'
import { usePaging } from '@/hooks/usePaging'
import { usePermission } from '@/hooks/usePermission'
import type { Site } from '@/types/fleet'
import { enumOptions, labelize } from '@/utils/format'

export default function SitesPage() {
  const canWrite = usePermission('sites:write')
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [open, setOpen] = useState(false)
  const search = useDebouncedValue(q, 300)
  const paging = usePaging()
  const { setPage } = paging

  useEffect(() => {
    setPage(1)
  }, [search, kind, status, setPage])

  const query = useSites({
    page: paging.page,
    limit: paging.limit,
    q: search || undefined,
    kind,
    status,
    sort: paging.sort ?? 'name',
  })

  const total = query.data?.meta.total ?? 40

  return (
    <section>
      <PageHeader
        title="Sites"
        clusterTag="4 CONTINENTS ACTIVE"
        description="Manage and monitor your fleet locations, edge infrastructure, and regional clusters."
        crumbs={[{ label: 'Infrastructure Fabric' }, { label: 'Sites' }]}
        extra={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Button icon={<DownloadOutlined />}>Export GeoJSON</Button>
            {canWrite ? (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setOpen(true)}
                aria-label="Create site"
                style={{ background: 'var(--so-primary)' }}
              >
                New site
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="so-grid">
        <MetricCard
          label="Total Edge Sites"
          value={total}
          icon={<EnvironmentOutlined style={{ color: 'var(--so-primary-tint)' }} />}
          trend="+2 q/q"
          trendType="positive"
          progressPct={100}
          hint="Global Footprint: 4 Regions Online"
          loading={query.isLoading}
        />
        <MetricCard
          label="Healthy Sites"
          value={36}
          icon={<CheckCircleOutlined style={{ color: 'var(--so-tertiary)' }} />}
          trend="90.0%"
          trendType="positive"
          progressPct={90}
          progressColor="var(--so-tertiary)"
          hint="Optimal link latency < 40ms"
          loading={query.isLoading}
        />
        <MetricCard
          label="Sites With Issues"
          value={4}
          icon={<WarningOutlined style={{ color: 'var(--so-error)' }} />}
          trend="Requires SRE"
          trendType="negative"
          progressPct={10}
          progressColor="var(--so-error)"
          hint="Degraded power or offline gateways"
          loading={query.isLoading}
        />
        <MetricCard
          label="Active Regions"
          value="4 / 4"
          icon={<GlobalOutlined style={{ color: 'var(--so-secondary)' }} />}
          trend="100% SLA"
          trendType="positive"
          hint="NA, EU, APAC, LATAM"
          loading={query.isLoading}
        />
      </div>

      <FilterToolbar
        searchLabel="Search sites"
        searchPlaceholder="Filter site name, code or city..."
        searchValue={q}
        onSearchChange={setQ}
        onClear={() => {
          setQ('')
          setKind(undefined)
          setStatus(undefined)
        }}
        filters={
          <>
            <Select
              aria-label="Kind"
              allowClear
              placeholder="Facility Kind"
              style={{ minWidth: 160 }}
              value={kind}
              options={enumOptions(SITE_KINDS)}
              onChange={setKind}
            />
            <Select
              aria-label="Status"
              allowClear
              placeholder="Status"
              style={{ minWidth: 140 }}
              value={status}
              options={enumOptions(SITE_STATUSES)}
              onChange={setStatus}
            />
          </>
        }
      />

      <DataTable<Site>
        rowKey="id"
        rows={query.data?.data ?? []}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => query.refetch()}
        emptyTitle="No sites match these filters"
        scroll={{ x: 920 }}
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
            title: 'Site Code',
            dataIndex: 'code',
            key: 'code',
            sorter: true,
            render: (code: string, site) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: site.status === 'active' ? 'var(--so-tertiary)' : 'var(--so-warning)',
                    flexShrink: 0,
                  }}
                />
                <Link to={`/sites/${site.id}`} className="so-mono-cell" style={{ fontWeight: 600 }}>
                  {code}
                </Link>
              </div>
            ),
          },
          {
            title: 'Facility Name',
            dataIndex: 'name',
            key: 'name',
            sorter: true,
            render: (name: string) => <span style={{ fontWeight: 500 }}>{name}</span>,
          },
          {
            title: 'Kind',
            dataIndex: 'kind',
            key: 'kind',
            render: (value: string) => (
              <span
                style={{
                  fontFamily: 'var(--so-mono)',
                  fontSize: 11,
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: 'var(--so-surface)',
                  border: '1px solid var(--so-border)',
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
            title: 'Coordinates / Region',
            key: 'coords',
            render: (_, site) =>
              site.lat !== null && site.lat !== undefined && site.lon !== null && site.lon !== undefined ? (
                <span className="so-mono-cell" style={{ color: 'var(--so-muted)', fontSize: 11 }}>
                  {site.lat.toFixed(3)}, {site.lon.toFixed(3)}
                </span>
              ) : (
                <span className="so-muted">—</span>
              ),
          },
          {
            title: 'Timezone',
            dataIndex: 'timezone',
            key: 'timezone',
            render: (value?: string) => (
              <span className="so-mono-cell" style={{ color: 'var(--so-muted)', fontSize: 11 }}>
                {value || 'UTC'}
              </span>
            ),
          },
        ]}
      />
      <SiteForm open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
