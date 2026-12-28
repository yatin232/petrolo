import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getMe, login as apiLogin, registerUser as apiRegisterUser, sendOtp as apiSendOtp, verifyOtp as apiVerifyOtp } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const persistSession = (token, authUser) => {
    if (token) {
      localStorage.setItem('petrolo_token', token)
    }
    setUser(authUser || null)
  }

  const restoreSession = async () => {
    const token = localStorage.getItem('petrolo_token')
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const response = await getMe()
      setUser(response.data?.user || response.data || null)
    } catch (error) {
      if (error.status === 401) {
        logout(false)
      } else {
        console.error('Auth restore failed:', error)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    restoreSession()
  }, [])

  const login = async (identifier, password) => {
    const response = await apiLogin({ identifier, password })
    const token = response.data?.token
    const authUser = response.data?.user || null
    persistSession(token, authUser)
    return response
  }

  const sendOtp = async (email, purpose = 'login') => {
    const response = await apiSendOtp({ email, purpose })
    return response
  }

  const verifyOtp = async (email, otp, purpose = 'login') => {
    const response = await apiVerifyOtp({ email, otp, purpose })
    const token = response.data?.token
    const authUser = response.data?.user || null
    persistSession(token, authUser)
    return response
  }

  const registerUser = async (payload) => {
    const response = await apiRegisterUser(payload)
    const token = response.data?.token
    const authUser = response.data?.user || null
    persistSession(token, authUser)
    return response
  }

  const logout = (silent = true) => {
    localStorage.removeItem('petrolo_token')
    setUser(null)
    if (!silent) return
  }

  const updateUser = (nextUser) => {
    if (nextUser) setUser(nextUser)
  }

  const value = useMemo(
    () => ({
      user,
      login,
      sendOtp,
      verifyOtp,
      registerUser,
      updateUser,
      logout,
      isAuthenticated: !!user,
      loading,
      token: localStorage.getItem('petrolo_token') || '',
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
