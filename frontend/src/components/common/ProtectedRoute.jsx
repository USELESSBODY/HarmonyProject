import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Layout from './Layout'

export default function ProtectedRoute({ roles }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'USER' ? '/' : '/admin'} replace />
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}
