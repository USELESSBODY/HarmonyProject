import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

// Auth pages
import Login    from './pages/auth/Login'
import Register from './pages/auth/Register'

// Employee pages
import Dashboard       from './pages/employee/Dashboard'
import MyAssets        from './pages/employee/MyAssets'
import MyComplaints    from './pages/employee/MyComplaints'
import CreateComplaint from './pages/employee/CreateComplaint'
import ComplaintDetails from './pages/employee/ComplaintDetails'

// Admin pages
import AdminDashboard    from './pages/admin/AdminDashboard'
import ManageUsers       from './pages/admin/ManageUsers'
import ManageAssets      from './pages/admin/ManageAssets'
import ManageDepartments from './pages/admin/ManageDepartments'
import AllComplaints     from './pages/admin/AllComplaints'
import Reports           from './pages/admin/Reports'

import ProtectedRoute from './components/common/ProtectedRoute'

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={!user ? <Login />    : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />

      {/* Employee routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/"                     element={user?.role === 'USER' ? <Dashboard /> : <Navigate to="/admin" />} />
        <Route path="/my-assets"            element={<MyAssets />} />
        <Route path="/my-complaints"        element={<MyComplaints />} />
        <Route path="/complaints/new"       element={<CreateComplaint />} />
        <Route path="/complaints/:id"       element={<ComplaintDetails />} />
      </Route>

      {/* Admin / DEPT_RESPONSIBLE routes */}
      <Route element={<ProtectedRoute roles={['ADMIN', 'DEPT_RESPONSIBLE']} />}>
        <Route path="/admin"                element={<AdminDashboard />} />
        <Route path="/admin/complaints"     element={<AllComplaints />} />
        <Route path="/admin/complaints/:id" element={<ComplaintDetails isAdmin />} />
        <Route path="/admin/reports"        element={<Reports />} />
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/admin/users"          element={<ManageUsers />} />
        <Route path="/admin/assets"         element={<ManageAssets />} />
        <Route path="/admin/departments"    element={<ManageDepartments />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
