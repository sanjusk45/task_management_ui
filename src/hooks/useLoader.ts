// Runs `load` once (and again on retry). `load` must be stable (a module-level function).
import { useCallback, useEffect, useState } from 'react'
import { useApiError } from './useApiError'

export function useLoader<T>(load: () => Promise<T>) {
  const handleError = useApiError()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ attempt: number; data?: T; error?: string } | null>(null)

  useEffect(() => {
    let active = true
    load()
      .then((data) => active && setResult({ attempt, data }))
      .catch((err) => active && setResult({ attempt, error: handleError(err) }))
    return () => {
      active = false
    }
  }, [attempt, load, handleError])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const current = result?.attempt === attempt ? result : null
  return { data: current?.data, error: current?.error, loading: !current, retry }
}
