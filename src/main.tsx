import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from '@/app/routes'
import { createQueryClient } from '@/services/queryClient'
import { usePreferencesStore } from '@/stores/preferencesStore'
import '@/styles/global.scss'

const queryClient = createQueryClient()

function Root() {
  const mode = usePreferencesStore((state) => state.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = mode
  }, [mode])

  return (
    <ConfigProvider
      theme={{
        algorithm: mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: mode === 'dark' ? '#2dd4bf' : '#0f766e',
          colorBgLayout: mode === 'dark' ? '#0b1220' : '#f3f6fb',
          fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif",
          borderRadius: 12,
        },
      }}
    >
      <AntdApp>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Root element missing.')

createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
