import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api-error'

const MAX_RETRY_ATTEMPTS = 2

function isRetryableStatus(status: number): boolean {
  return status === 0 || status === 408 || status >= 500
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && !isRetryableStatus(error.status)) {
          return false
        }
        return failureCount < MAX_RETRY_ATTEMPTS
      },
    },
    mutations: {
      retry: false,
    },
  },
})
