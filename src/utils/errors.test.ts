import { describe, expect, it } from 'vitest'
import { AxiosError } from 'axios'
import { ApiError, canRetryError, normalizeError } from '@/utils/errors'

describe('api errors', () => {
  it('keeps validation details and hides retry for them', () => {
    const axiosError = new AxiosError('nope')
    axiosError.response = {
      status: 422,
      data: { error: { code: 'validation_failed', message: 'Serial taken', details: [{ field: 'serial', message: 'taken' }] } },
      statusText: 'Unprocessable',
      headers: {},
      config: { headers: {} } as never,
    }
    const error = normalizeError(axiosError)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.isValidation).toBe(true)
    expect(error.details?.[0]?.field).toBe('serial')
    expect(canRetryError(error)).toBe(false)
  })

  it('retries network and server failures', () => {
    const network = new AxiosError('fail')
    network.code = 'ERR_NETWORK'
    const error = normalizeError(network)
    expect(error.isNetwork).toBe(true)
    expect(canRetryError(error)).toBe(true)
    expect(canRetryError(new ApiError('down', { status: 503 }))).toBe(true)
    expect(canRetryError(new ApiError('missing', { status: 404 }))).toBe(false)
  })
})
