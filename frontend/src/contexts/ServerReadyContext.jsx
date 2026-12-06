import React, { createContext, useEffect, useState } from 'react'

const ServerReadyContext = createContext({ ready: true, checking: false, offline: false })

export function ServerReadyProvider({ children }) {
  const [status, setStatus] = useState({ ready: true, checking: false, offline: false })

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL
    if (!apiUrl) return

    let cancelled = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)

    const checkHealth = async () => {
      try {
        const res = await fetch(`${apiUrl}/health-check`, { signal: controller.signal })
        if (!cancelled) {
          setStatus({ ready: res.ok, checking: false, offline: !res.ok })
        }
      } catch {
        if (!cancelled) {
          setStatus({ ready: false, checking: false, offline: true })
        }
      } finally {
        clearTimeout(timer)
      }
    }

    // Run asynchronously after initial paint so LCP/FCP are never blocked
    const idleId = 'requestIdleCallback' in window
      ? window.requestIdleCallback(checkHealth, { timeout: 1500 })
      : setTimeout(checkHealth, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
      controller.abort()
      if ('cancelIdleCallback' in window && typeof idleId === 'number') {
        window.cancelIdleCallback(idleId)
      } else {
        clearTimeout(idleId)
      }
    }
  }, [])

  return (
    <ServerReadyContext.Provider value={status}>
      {children}
    </ServerReadyContext.Provider>
  )
}

export { ServerReadyContext }
