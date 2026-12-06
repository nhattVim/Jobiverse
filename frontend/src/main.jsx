import React from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './routes'
import { createRoot } from 'react-dom/client'
import { UserProvider } from './contexts/UserContext'
import { ApplicationStatusProvider } from './contexts/ApplicationStatusContext'
import { ServerReadyProvider } from './contexts/ServerReadyContext'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ServerReadyProvider>
      <UserProvider>
        <ApplicationStatusProvider>
          <RouterProvider router={router} />
        </ApplicationStatusProvider>
      </UserProvider>
    </ServerReadyProvider>
  </React.StrictMode>
)
