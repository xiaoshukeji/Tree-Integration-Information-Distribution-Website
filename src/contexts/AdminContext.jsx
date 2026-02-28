import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

const AdminContext = createContext()

export function AdminProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    checkAdminStatus()
  }, [])

  const checkAdminStatus = async () => {
    try {
      const response = await api.get('/api/admin/check-auth')
      setIsAdmin(response.data.authenticated)
    } catch (error) {
      setIsAdmin(false)
    } finally {
      setChecking(false)
    }
  }

  const refreshAdminStatus = () => {
    checkAdminStatus()
  }

  return (
    <AdminContext.Provider value={{ isAdmin, checking, refreshAdminStatus }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider')
  }
  return context
}
