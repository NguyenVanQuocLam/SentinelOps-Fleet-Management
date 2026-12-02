import { CheckCircleOutlined, MinusOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import { Tag } from 'antd'
import { PageHeader } from '@/components/PageHeader'
import { PERMISSIONS, ROLES, type Role } from '@/constants/permissions'
import { useAuthStore } from '@/stores/authStore'
import { labelize } from '@/utils/format'

export default function RoleMatrixPage() {
  const role = useAuthStore((state) => state.user?.role)

  return (
    <section>
      <PageHeader
        title="Role Matrix & RBAC Guardrails"
        description="Fine-grained capability map determining UI access and operational control surfaces"
        crumbs={[{ label: 'Settings', to: '/settings' }, { label: 'Roles' }]}
        clusterTag="POLICY // RBAC-STRICT"
      />

      <div className="so-card" style={{ overflowX: 'auto', padding: 0 }}>
        <table className="so-role-table">
          <thead>
            <tr>
              <th scope="col" style={{ width: '35%' }}>Capability / Permission</th>
              {ROLES.map((item) => {
                const isCurrent = item === role
                return (
                  <th key={item} scope="col" className={isCurrent ? 'is-current-user' : ''}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{labelize(item)}</span>
                      {isCurrent ? (
                        <Tag color="blue" style={{ fontSize: 10, padding: '0 4px', margin: 0 }}>
                          YOU
                        </Tag>
                      ) : null}
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {Object.entries(PERMISSIONS).map(([permission, roles]) => (
              <tr key={permission}>
                <th scope="row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <SafetyCertificateOutlined style={{ color: 'var(--so-muted)', fontSize: 13 }} />
                    <span>{permission}</span>
                  </div>
                </th>
                {ROLES.map((item) => {
                  const allowed = (roles as readonly Role[]).includes(item)
                  const isCurrent = item === role
                  return (
                    <td key={item} className={isCurrent ? 'is-current-user' : ''}>
                      {allowed ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            color: 'var(--so-tertiary)',
                            fontFamily: 'var(--so-mono)',
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          <CheckCircleOutlined /> yes
                        </span>
                      ) : (
                        <span style={{ color: 'var(--so-muted)' }}>
                          <MinusOutlined />
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 16 }}>
        <p className="so-muted" style={{ fontSize: 12 }}>
          These checks only show or hide controls. The Fleet API does not enforce them.
        </p>
      </div>
    </section>
  )
}
