import React, { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('auth')
    if (saved) {
      const { user: u, token: t } = JSON.parse(saved)
      setUser(u)
      setToken(t)
    }
  }, [])

  function login(u, t) {
    setUser(u)
    setToken(t)
    localStorage.setItem('auth', JSON.stringify({ user: u, token: t }))
  }
  function logout() {
    setUser(null)
    setToken(null)
    localStorage.removeItem('auth')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}