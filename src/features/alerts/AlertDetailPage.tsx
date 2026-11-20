import { App } from 'antd'
import { Link, useParams } from 'react-router-dom'
import { ConfirmButton } from '@/components/ConfirmButton'
import { ErrorState, QueryState } from '@/components/StateViews'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { useAlert, useUpdateAlert } from '@/hooks/useFleet'
import { usePermission } from '@/hooks/usePermission'
import { useAuthStore } from '@/stores/authStore'
import { ApiError } from '@/utils/errors'
import { alertStatusPatch } from '@/utils/commands'
import { formatDateTime, labelize, parseId } from '@/utils/format'

export default function AlertDetailPage() {
  const params = useParams()
  const id = parseId(params.id)
  const { message } = App.useApp()
  const canUpdate = usePermission('alerts:update')
  const actor = useAuthStore((state) => state.user?.name ?? 'operator')
  const alert = useAlert(id)
  const update = useUpdateAlert()
  const record = alert.data

  if (id === null) {
    return <ErrorState error={new ApiError('That alert id is not valid.', { status: 404 })} />
  }

  const act = (status: 'acknowledged' | 'resolved') => {
    update.mutate(
      { id, body: alertStatusPatch(status, actor) },
      {
        onSuccess: (next) => message.success(`Alert is ${next.status ?? status}.`),
        onError: (error) =>
          message.error(error instanceof ApiError ? error.message : 'Could not update the alert.'),
      },
    )
  }

  return (
    <section>
      <PageHeader
        title={record?.message || (record ? labelize(record.kind) : 'Alert')}
        crumbs={[{ label: 'Alerts', to: '/alerts' }, { label: String(id) }]}
        extra={
          canUpdate && record && record.status !== 'resolved' ? (
            <div className="so-header-actions">
              {record.status === 'acknowledged' ? null : (
                <ConfirmButton
                  title="Acknowledge this alert?"
                  description="The API stamps acknowledged_at when status becomes acknowledged."
                  disabled={update.isPending}
                  onConfirm={() => act('acknowledged')}
                >
                  Acknowledge
                </ConfirmButton>
              )}
              <ConfirmButton
                title="Resolve this alert?"
                description="The API stamps resolved_at when status becomes resolved."
                disabled={update.isPending}
                onConfirm={() => act('resolved')}
              >
                Resolve
              </ConfirmButton>
            </div>
          ) : null
        }
      />
      <QueryState isLoading={alert.isLoading} error={alert.error} onRetry={() => alert.refetch()}>
        {record ? (
          <div className="so-card">
            <dl className="so-definition">
              <dt>Severity</dt>
              <dd>
                <StatusBadge value={record.severity} />
              </dd>
              <dt>Kind</dt>
              <dd>{labelize(record.kind)}</dd>
              <dt>Status</dt>
              <dd>
                <StatusBadge value={record.status} />
              </dd>
              <dt>Device</dt>
              <dd>
                {record.device ? (
                  <Link to={`/devices/${record.device.id}`}>{record.device.serial}</Link>
                ) : (
                  record.device_id
                )}
              </dd>
              <dt>Site</dt>
              <dd>
                {record.site ? (
                  <Link to={`/sites/${record.site.id}`}>{record.site.name}</Link>
                ) : (
                  (record.site_id ?? '—')
                )}
              </dd>
              <dt>Opened</dt>
              <dd>{formatDateTime(record.opened_at)}</dd>
              <dt>Acknowledged</dt>
              <dd>
                {formatDateTime(record.acknowledged_at)}
                {record.acknowledged_by ? ` · ${record.acknowledged_by}` : ''}
              </dd>
              <dt>Resolved</dt>
              <dd>{formatDateTime(record.resolved_at)}</dd>
            </dl>
          </div>
        ) : null}
      </QueryState>
    </section>
  )
}
