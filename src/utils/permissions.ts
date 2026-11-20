import { PERMISSIONS, type Permission, type Role } from '@/constants/permissions'

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false
  return (PERMISSIONS[permission] as readonly Role[]).includes(role)
}
