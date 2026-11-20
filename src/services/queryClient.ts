import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/utils/errors'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (error instanceof ApiError) {
            if (error.isNetwork) return failureCount < 2
            if ((error.status ?? 0) >= 500) return failureCount < 2
            return false
          }
          return failureCount < 1
        },
      },
      mutations: { retry: false },
    },
  })
}
