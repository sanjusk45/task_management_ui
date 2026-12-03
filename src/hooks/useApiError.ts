import { useCallback } from 'react'
import { errorMessage, errorStatus } from '../utils/errors'
import { useAuth } from './useAuth'

// Returns a message for the UI. A 401 means the session expired: log out,
// and the route guard sends the person to the login page.
export function useApiError() {
  const { logout } = useAuth()
  return useCallback(
    (error: unknown) => {
      if (errorStatus(error) === 401) logout()
      return errorMessage(error)
    },
    [logout],
  )
}
