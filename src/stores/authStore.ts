import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { findDemoAccount } from '@/constants/demoAccounts'
import type { Role } from '@/constants/permissions'

export type SessionUser = {
  email: string
  name: string
  role: Role
}

type AuthState = {
  user: SessionUser | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (email, password) => {
        const account = findDemoAccount(email, password)
        if (!account) return false
        set({
          user: { email: account.email, name: account.name, role: account.role },
        })
        return true
      },
      logout: () => set({ user: null }),
    }),
    { name: 'sentinelops-auth' },
  ),
)
