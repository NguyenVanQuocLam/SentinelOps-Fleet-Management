import axios from 'axios'
import { FLEET_API_BASE_URL } from '@/constants/fleet'
import { normalizeError } from '@/utils/errors'
import { getSessionToken, setSessionToken } from '@/services/session'

export const api = axios.create({
  baseURL: FLEET_API_BASE_URL,
  timeout: 20_000,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = getSessionToken()
  if (token) {
    config.headers['X-Sondahub-Session'] = token
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    const token = response.headers['x-sondahub-session']
    if (typeof token === 'string' && token) setSessionToken(token)
    return response
  },
  (error: unknown) => Promise.reject(normalizeError(error)),
)
