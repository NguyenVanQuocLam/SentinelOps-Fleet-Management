import type { Role } from '@/constants/permissions'

export type DemoAccount = {
  email: string
  password: string
  name: string
  role: Role
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: 'admin@sentinelops.local',
    password: 'admin123',
    name: 'Avery Admin',
    role: 'admin',
  },
  {
    email: 'operator@sentinelops.local',
    password: 'operator123',
    name: 'Owen Operator',
    role: 'operator',
  },
  {
    email: 'viewer@sentinelops.local',
    password: 'viewer123',
    name: 'Vera Viewer',
    role: 'viewer',
  },
]

export function findDemoAccount(email: string, password: string): DemoAccount | undefined {
  const normalized = email.trim().toLowerCase()
  return DEMO_ACCOUNTS.find(
    (account) => account.email === normalized && account.password === password,
  )
}
