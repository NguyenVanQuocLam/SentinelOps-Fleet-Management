import axios from 'axios'
import type { ApiErrorBody, ApiErrorDetail } from '@/types/api'

export class ApiError extends Error {
  status?: number
  code?: string
  details?: ApiErrorDetail[]
  isNetwork: boolean
  isNotFound: boolean
  isValidation: boolean

  constructor(message: string, options: Partial<ApiError> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status
    this.code = options.code
    this.details = options.details
    this.isNetwork = options.isNetwork ?? false
    this.isNotFound = options.status === 404
    this.isValidation = options.status === 422 || options.status === 400
  }
}

export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (axios.isAxiosError(error)) {
    if (error.code === 'ERR_CANCELED') {
      return new ApiError('Request cancelled.', { code: 'cancelled' })
    }
    if (!error.response) {
      return new ApiError('Network request failed. Check your connection and try again.', {
        isNetwork: true,
        code: 'network',
      })
    }
    const status = error.response.status
    const body = error.response.data as ApiErrorBody | undefined
    const message = body?.error?.message || error.message || `Request failed (${status}).`
    return new ApiError(message, {
      status,
      code: body?.error?.code,
      details: body?.error?.details,
    })
  }
  if (error instanceof Error) return new ApiError(error.message)
  return new ApiError('Unexpected error.')
}

export function canRetryError(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true
  if (error.code === 'cancelled') return false
  if (error.isNetwork) return true
  return (error.status ?? 0) >= 500
}
