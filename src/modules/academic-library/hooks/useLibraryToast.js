import { useCallback, useEffect, useRef, useState } from 'react'

export function useLibraryToast() {
  const [toast, setToast] = useState(null)
  const timeoutRef = useRef(null)

  const dismissToast = useCallback(() => {
    window.clearTimeout(timeoutRef.current)
    setToast(null)
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    window.clearTimeout(timeoutRef.current)
    setToast({ message, type })
    timeoutRef.current = window.setTimeout(() => setToast(null), 4200)
  }, [])

  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  return { toast, showToast, dismissToast }
}
