import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function AdminProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />

  return <Outlet />
}
