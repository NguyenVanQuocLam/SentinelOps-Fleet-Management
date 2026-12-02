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

  const isDark = mode === 'dark'

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: isDark ? '#4d8eff' : '#2563eb',
          colorBgBase: isDark ? '#051424' : '#f4f7fb',
          colorBgContainer: isDark ? '#0d1c2d' : '#ffffff',
          colorBgElevated: isDark ? '#1c2b3c' : '#ffffff',
          colorBgLayout: isDark ? '#051424' : '#f4f7fb',
          colorBorder: isDark ? 'rgba(66, 71, 84, 0.4)' : '#cbd5e1',
          colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
          colorText: isDark ? '#d4e4fa' : '#0f172a',
          colorTextSecondary: isDark ? '#94a3b8' : '#64748b',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          borderRadius: 4,
          controlHeight: 32,
        },
        components: {
          Table: {
            headerBg: isDark ? '#010f1f' : '#f8fafc',
            headerColor: isDark ? '#8c909f' : '#475569',
            rowHoverBg: isDark ? '#1c2b3c' : '#f1f5f9',
            borderColor: isDark ? 'rgba(66, 71, 84, 0.35)' : '#e2e8f0',
          },
          Card: {
            colorBgContainer: isDark ? '#0d1c2d' : '#ffffff',
            colorBorderSecondary: isDark ? 'rgba(66, 71, 84, 0.35)' : '#e2e8f0',
          },
          Button: {
            borderRadius: 4,
            controlHeight: 32,
          },
          Input: {
            colorBgContainer: isDark ? '#122131' : '#ffffff',
            colorBorder: isDark ? 'rgba(66, 71, 84, 0.4)' : '#cbd5e1',
          },
          Select: {
            colorBgContainer: isDark ? '#122131' : '#ffffff',
            colorBorder: isDark ? 'rgba(66, 71, 84, 0.4)' : '#cbd5e1',
          },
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
