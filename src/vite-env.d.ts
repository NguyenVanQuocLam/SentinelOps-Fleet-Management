/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FLEET_API_BASE_URL?: string
  readonly VITE_FLEET_WS_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.scss'
