import React, { createContext, useState, useEffect, useCallback } from 'react'

const UserContext = createContext()

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      localStorage.removeItem('user')
      return null
    }
  })

  useEffect(() => {
    try {
      if (user) localStorage.setItem('user', JSON.stringify(user))
      else localStorage.removeItem('user')
    } catch {
      // ignore storage quota errors
    }
  }, [user])

  const updateTimestamp = useCallback(() => {
    setUser((prevUser) => {
      if (!prevUser) return null
      return {
        ...prevUser,
        avatarTimestamp: Date.now()
      }
    })
  }, [])

  const clearUser = useCallback(() => {
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  return (
    <UserContext.Provider value={{ user, setUser, updateTimestamp, clearUser }}>
      {children}
    </UserContext.Provider>
  )
}

export { UserContext }
