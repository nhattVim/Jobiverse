import React, { createContext, useEffect, useState } from 'react'
import { startServerHealthMonitor } from '../services/serverHealth'

const ServerReadyContext = createContext({ ready: true, checking: false, offline: false })

export function ServerReadyProvider({ children }) {
  const [status, setStatus] = useState({ ready: true, checking: false, offline: false })

  useEffect(() => {
    return startServerHealthMonitor({
      apiUrl: import.meta.env.VITE_API_URL,
      onStatus: setStatus
    })
  }, [])

  return (
    <ServerReadyContext.Provider value={status}>
      {children}
    </ServerReadyContext.Provider>
  )
}

export { ServerReadyContext }
