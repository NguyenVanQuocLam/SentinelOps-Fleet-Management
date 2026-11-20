import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider } from 'antd'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { createQueryClient } from '@/services/queryClient'

export function TestProviders({
  children,
  route = '/',
}: {
  children: ReactNode
  route?: string
}) {
  return (
    <ConfigProvider>
      <AntdApp>
        <QueryClientProvider client={createQueryClient()}>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  )
}
