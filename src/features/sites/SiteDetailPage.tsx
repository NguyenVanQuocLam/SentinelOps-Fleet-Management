import { App, Button } from 'antd'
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

  return (
    <section>
      <PageHeader
        title={site.data?.name ?? 'Site'}
        crumbs={[{ label: 'Sites', to: '/sites' }, { label: site.data?.code ?? String(id) }]}
        extra={
          canWrite && site.data ? (
            <div className="so-header-actions">
              <Button onClick={() => setEditing(true)} aria-label="Edit site">
                Edit
              </Button>
              <ConfirmButton
                danger
                title="Delete this site?"
                description="The Fleet API removes it for this browser session only."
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
        isEmpty={!site.data}
        emptyTitle="Site not found"
      >
        {site.data ? (
          <div className="so-card">
            <dl className="so-definition">
              <dt>Code</dt>
              <dd>{site.data.code}</dd>
              <dt>Kind</dt>
              <dd>{site.data.kind ? labelize(site.data.kind) : '—'}</dd>
              <dt>Status</dt>
              <dd>
                <StatusBadge value={site.data.status} />
              </dd>
              <dt>Address</dt>
              <dd>{formatAddress(site.data.address)}</dd>
              <dt>Timezone</dt>
              <dd>{site.data.timezone || '—'}</dd>
              <dt>Coordinates</dt>
              <dd>
                {formatNumber(site.data.lat)}, {formatNumber(site.data.lon)}
              </dd>
              <dt>Devices</dt>
              <dd>{formatNumber(site.data.device_count)}</dd>
            </dl>
          </div>
        ) : null}
      </QueryState>
      <h2 style={{ marginTop: 24 }}>Devices at this site</h2>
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
            render: (serial: string, device) => <Link to={`/devices/${device.id}`}>{serial}</Link>,
          },
          { title: 'Name', dataIndex: 'name', key: 'name', render: (name?: string | null) => name || '—' },
          {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (value: string) => labelize(value),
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
