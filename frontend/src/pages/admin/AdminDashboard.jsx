import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintService, employeeService, assetService, departmentService } from '../../services'
import { useAuth } from '../../hooks/useAuth'
import StatsCards from '../../components/dashboard/StatsCards'
import ComplaintChart from '../../components/dashboard/ComplaintChart'
import ComplaintTable from '../../components/complaints/ComplaintTable'
import Loader from '../../components/common/Loader'

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [data, setData]   = useState({ complaints: [], employees: [], assets: [], departments: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const isAdmin = user?.role === 'ADMIN'
    Promise.all([
      complaintService.getAll(),
      isAdmin ? employeeService.getAll() : Promise.resolve([]),
      isAdmin ? assetService.getAll()    : Promise.resolve([]),
      departmentService.getAll(),
    ]).then(([complaints, employees, assets, departments]) => {
      setData({ complaints, employees, assets, departments })
    }).finally(() => setLoading(false))
  }, [])

  const { complaints, employees, assets, departments } = data

  const stats = {
    total:      complaints.length,
    open:       complaints.filter(c => c.status === 'NEW').length,
    inProgress: complaints.filter(c => ['IN_REVIEW','IN_PROGRESS'].includes(c.status)).length,
    resolved:   complaints.filter(c => c.status === 'RESOLVED').length,
  }

  const recent = complaints.slice(0, 5)

  if (loading) return <Loader />

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Overview of all complaints and system status</p>
        </div>
      </div>

      <StatsCards stats={stats} />

      {/* Quick counters (admin only) */}
      {user?.role === 'ADMIN' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Employees',   value: employees.length,   path: '/admin/users' },
            { label: 'Assets',      value: assets.length,      path: '/admin/assets' },
            { label: 'Departments', value: departments.length, path: '/admin/departments' },
          ].map(({ label, value, path }) => (
            <div key={label} className="card" style={{ padding: '20px 24px', cursor: 'pointer' }}
              onClick={() => navigate(path)}>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--teal)' }}>{value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24, marginBottom: 28 }}>
        <ComplaintChart complaints={complaints} />

        {/* Dept breakdown */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>By Department</h3>
          {departments.map(dept => {
            const count = complaints.filter(c => c.departmentName === dept.name).length
            const pct   = complaints.length ? (count / complaints.length) * 100 : 0
            return (
              <div key={dept.deptId} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{dept.name}</span>
                  <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{count}</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg)', borderRadius: 99 }}>
                  <div style={{
                    height: '100%', background: 'var(--teal)', borderRadius: 99,
                    width: `${pct}%`, transition: 'width .4s ease'
                  }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent complaints table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Recent Complaints</h3>
          <button className="btn btn-ghost" style={{ fontSize: 13 }}
            onClick={() => navigate('/admin/complaints')}>
            View all →
          </button>
        </div>
        <ComplaintTable complaints={recent} isAdmin />
      </div>
    </div>
  )
}
