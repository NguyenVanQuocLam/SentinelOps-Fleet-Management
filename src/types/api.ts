export type PageMeta = {
  page: number
  limit: number
  total: number
  pages: number
}

export type Page<T> = {
  data: T[]
  meta: PageMeta
}

export type ApiErrorDetail = {
  field?: string
  message: string
}

export type ApiErrorBody = {
  error?: {
    code?: string
    message?: string
    details?: ApiErrorDetail[]
  }
}

export type ListParams = Record<string, string | number | boolean | undefined>
