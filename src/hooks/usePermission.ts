import type { Permission } from '@/constants/permissions'
import { useAuthStore } from '@/stores/authStore'
import { can } from '@/utils/permissions'

export function usePermission(permission: Permission): boolean {
  const role = useAuthStore((state) => state.user?.role)
  return can(role, permission)
}
