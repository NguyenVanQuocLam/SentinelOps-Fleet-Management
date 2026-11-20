import { PageHeader } from '@/components/PageHeader'
import { PERMISSIONS, ROLES, type Role } from '@/constants/permissions'
import { useAuthStore } from '@/stores/authStore'

export default function RoleMatrixPage() {
  const role = useAuthStore((state) => state.user?.role)

  return (
    <section>
      <PageHeader
        title="Role matrix"
        description="These checks only show or hide controls. The Fleet API does not enforce them."
        crumbs={[{ label: 'Settings', to: '/settings' }, { label: 'Roles' }]}
      />
      <div className="so-card" style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th scope="col">Permission</th>
              {ROLES.map((item) => (
                <th key={item} scope="col">
                  {item}
                  {item === role ? ' (you)' : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(PERMISSIONS).map(([permission, roles]) => (
              <tr key={permission}>
                <th scope="row">{permission}</th>
                {ROLES.map((item) => (
                  <td key={item}>{(roles as readonly Role[]).includes(item) ? 'yes' : '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
