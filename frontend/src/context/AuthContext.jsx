import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await api.get('/auth/me')
        setUser(res.data)
      } catch (err) {
        // Expected behavior on first load if not signed in! Set user to null.
        setUser(null)
      } finally {
        // Stop the loading state NO MATTER WHAT (success or fail)
        setLoading(false)
      }
    }
    checkSession()
  }, []) // Empty dependency array ensures this runs exactly ONCE on mount

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (err) {
      console.error("Logout failed on server", err)
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)