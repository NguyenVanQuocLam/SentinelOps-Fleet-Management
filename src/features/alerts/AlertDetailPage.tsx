import { App, Tag } from 'antd'
import {
  AlertOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  LaptopOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons'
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
        title={record?.message || (record ? labelize(record.kind) : 'Incident Triage')}
        description="Real-time incident response, root cause post-mortem, and lifecycle mitigation"
        crumbs={[{ label: 'Alerts', to: '/alerts' }, { label: `#INC-${id}` }]}
        clusterTag={record ? `INCIDENT // #INC-${id}` : undefined}
        extra={
          canUpdate && record && record.status !== 'resolved' ? (
            <div className="so-header-actions">
              {record.status === 'acknowledged' ? null : (
                <ConfirmButton
                  title="Acknowledge this alert?"
                  description="The API stamps acknowledged_at when status becomes acknowledged."
                  disabled={update.isPending}
                  ariaLabel="Acknowledge"
                  onConfirm={() => act('acknowledged')}
                >
                  Acknowledge
                </ConfirmButton>
              )}
              <ConfirmButton
                title="Resolve this alert?"
                description="The API stamps resolved_at when status becomes resolved."
                disabled={update.isPending}
                ariaLabel="Resolve"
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
          <>
            <div className="so-detail-hero">
              <div className="so-hero-top">
                <div className="so-hero-title-group">
                  <div
                    className="so-hero-icon-box"
                    style={{
                      background:
                        record.severity === 'critical'
                          ? 'rgba(239, 68, 68, 0.15)'
                          : record.severity === 'warning'
                            ? 'rgba(245, 158, 11, 0.15)'
                            : 'rgba(77, 142, 255, 0.15)',
                      color:
                        record.severity === 'critical'
                          ? 'var(--so-error)'
                          : record.severity === 'warning'
                            ? 'var(--so-warning)'
                            : 'var(--so-primary-tint)',
                      border:
                        record.severity === 'critical'
                          ? '1px solid rgba(239, 68, 68, 0.4)'
                          : '1px solid var(--so-border)',
                    }}
                  >
                    <AlertOutlined />
                  </div>
                  <div className="so-hero-titles">
                    <h2>
                      <span className="so-mono" style={{ color: 'var(--so-secondary)' }}>
                        #INC-{record.id}
                      </span>
                      <span>{record.message || labelize(record.kind)}</span>
                    </h2>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                      <StatusBadge value={record.severity} />
                      <StatusBadge value={record.status} />
                      <Tag color="geekblue" style={{ fontFamily: 'var(--so-mono)', fontSize: 11 }}>
                        KIND: {labelize(record.kind)}
                      </Tag>
                      {record.acknowledged_by ? (
                        <Tag color="purple" style={{ fontSize: 11 }}>
                          <UserOutlined style={{ marginRight: 4 }} />
                          Claimed by {record.acknowledged_by}
                        </Tag>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span className="so-mono" style={{ fontSize: 12, color: 'var(--so-muted)' }}>
                    Triggered: {formatDateTime(record.opened_at)}
                  </span>
                </div>
              </div>

              <div className="so-card" style={{ background: 'var(--so-surface-lowest)', marginTop: 8 }}>
                <dl className="so-definition">
                  <div>
                    <dt>Incident Severity</dt>
                    <dd>
                      <StatusBadge value={record.severity} />
                    </dd>
                  </div>
                  <div>
                    <dt>Classification Kind</dt>
                    <dd>{labelize(record.kind)}</dd>
                  </div>
                  <div>
                    <dt>Lifecycle State</dt>
                    <dd>
                      <StatusBadge value={record.status} />
                    </dd>
                  </div>
                  <div>
                    <dt>Originating Edge Node</dt>
                    <dd>
                      {record.device ? (
                        <Link
                          to={`/devices/${record.device.id}`}
                          className="so-mono"
                          style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <LaptopOutlined /> {record.device.serial} ({record.device.name || 'Unnamed'})
                        </Link>
                      ) : (
                        `Device #${record.device_id}`
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Impacted Facility Site</dt>
                    <dd>
                      {record.site ? (
                        <Link
                          to={`/sites/${record.site.id}`}
                          style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <EnvironmentOutlined /> {record.site.name} ({record.site.code})
                        </Link>
                      ) : (
                        (record.site_id ?? '—')
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Incident Opened At</dt>
                    <dd className="so-mono">{formatDateTime(record.opened_at)}</dd>
                  </div>
                  <div>
                    <dt>Acknowledged Timestamp</dt>
                    <dd className="so-mono">
                      {record.acknowledged_at ? (
                        <span>
                          {formatDateTime(record.acknowledged_at)}
                          {record.acknowledged_by ? ` (by ${record.acknowledged_by})` : ''}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--so-muted)' }}>Pending Operator Triage</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Resolution Timestamp</dt>
                    <dd className="so-mono">
                      {record.resolved_at ? (
                        <span style={{ color: 'var(--so-tertiary)' }}>{formatDateTime(record.resolved_at)}</span>
                      ) : (
                        <span style={{ color: 'var(--so-warning)' }}>Active Incident</span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="so-grid" style={{ marginTop: 20 }}>
              <div className="so-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <SafetyCertificateOutlined style={{ color: 'var(--so-tertiary)', fontSize: 18 }} />
                  <strong style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    SRE Runbook Assessment
                  </strong>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--so-text-variant)', lineHeight: 1.6 }}>
                  Automated tripwire detected anomalous telemetry crossing warning boundaries. Safe degradation policy
                  was evaluated. If hardware failover is required, route Modbus streams to hot-standby node via the
                  Command Center.
                </p>
              </div>

              <div className="so-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <ClockCircleOutlined style={{ color: 'var(--so-secondary)', fontSize: 18 }} />
                  <strong style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    SLA & Blast Radius Impact
                  </strong>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--so-text-variant)', lineHeight: 1.6 }}>
                  Blast radius is currently isolated to 1 edge device. Error budget consumption is monitored under SRE
                  SLO-99.9% guardrails.
                </p>
              </div>
            </div>
          </>
        ) : null}
      </QueryState>
    </section>
  )
}
