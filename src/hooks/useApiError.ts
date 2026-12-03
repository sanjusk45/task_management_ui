// Returns a message for the UI. A 401 means the session expired: log out,
// and the route guard sends the person to the login page.
import { useCallback } from 'react'
import { errorMessage, errorStatus } from '@/utils'
import { useAuth } from './useAuth'

export function useApiError() {
  const { logout } = useAuth()
  return useCallback(
    (error: unknown) => {
      if (errorStatus(error) === 401) logout({ expired: true })
      return errorMessage(error)
    },
    [logout],
  )
}
