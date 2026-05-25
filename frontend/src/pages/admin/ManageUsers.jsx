import { useEffect, useState } from 'react'
import { UserPlus, Trash2, Edit2, X, Check } from 'lucide-react'
import { employeeService, departmentService } from '../../services'
import { TableSkeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { ROLES } from '../../utils/constants'

export default function ManageUsers() {
  const [employees, setEmployees]     = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading]         = useState(true)
  const [showForm, setShowForm]       = useState(false)
  const [editId, setEditId]           = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER', deptId: '' })
  const [error, setError] = useState('')
  const toast = useToast()

  const load = () => Promise.all([employeeService.getAll(), departmentService.getAll()])
    .then(([e, d]) => { setEmployees(e); setDepartments(d) })
    .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const resetForm = () => {
    setForm({ name: '', email: '', password: '', role: 'USER', deptId: '' })
    setShowForm(false); setEditId(null); setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    try {
      if (editId) {
        await employeeService.update(editId, {
          name: form.name, email: form.email,
          role: form.role, deptId: parseInt(form.deptId)
        })
        toast.success('User updated', `${form.name} was updated successfully.`)
      } else {
        await employeeService.create({ ...form, deptId: parseInt(form.deptId) })
        toast.success('User created', `${form.name} was added to the system.`)
      }
      resetForm(); load()
    } catch (err) {
      const msg = err.response?.data?.error || 'Operation failed.'
      setError(msg)
      toast.error('Operation failed', msg)
    }
  }

  const handleEdit = (emp) => {
    setForm({ name: emp.name, email: emp.email, password: '', role: emp.role, deptId: emp.deptId.toString() })
    setEditId(emp.emplId); setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee?')) return
    try {
      await employeeService.delete(id)
      setEmployees(prev => prev.filter(e => e.emplId !== id))
      toast.success('User deleted', 'The user has been removed.')
    } catch {
      toast.error('Delete failed', 'Could not delete this user.')
    }
  }

  if (loading) return <div style={{ padding: 28 }}><TableSkeleton rows={6} /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Users</h1>
          <p className="page-subtitle">{employees.length} employees registered</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true) }}>
          <UserPlus size={16} /> Add Employee
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>{editId ? 'Edit Employee' : 'New Employee'}</h3>
            <button className="btn btn-ghost" onClick={resetForm} style={{ padding: '6px 8px' }}>
              <X size={16} />
            </button>
          </div>

          {error && (
            <div style={{ background: '#FFEBEE', color: '#B71C1C',
              padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" required value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" required value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              {!editId && (
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" required value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Role *</label>
                <select className="form-input" value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select className="form-input" required value={form.deptId}
                  onChange={e => setForm(f => ({ ...f, deptId: e.target.value }))}>
                  <option value="">Select...</option>
                  {departments.map(d => <option key={d.deptId} value={d.deptId}>{d.name}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>
              <button type="submit" className="btn btn-primary">
                <Check size={15} /> {editId ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.emplId}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%',
                      background: 'var(--teal)', color: '#fff',
                      fontSize: 12, fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {emp.name.split(' ').map(n => n[0]).slice(0,2).join('')}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{emp.name}</span>
                  </div>
                </td>
                <td style={{ fontSize: 13, color: 'var(--text-2)' }}>{emp.email}</td>
                <td>
                  <span className="badge" style={{
                    color: emp.role === 'ADMIN' ? 'var(--status-rejected)' : emp.role === 'DEPT_RESPONSIBLE' ? 'var(--status-review)' : 'var(--status-new)',
                    background: emp.role === 'ADMIN' ? 'var(--status-rejected-bg)' : emp.role === 'DEPT_RESPONSIBLE' ? 'var(--status-review-bg)' : 'var(--status-new-bg)',
                  }}>
                    {emp.role}
                  </span>
                </td>
                <td style={{ fontSize: 13 }}>{emp.departmentName}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost" style={{ padding: '6px 8px' }}
                      onClick={() => handleEdit(emp)}>
                      <Edit2 size={14} />
                    </button>
                    <button className="btn btn-ghost" style={{ padding: '6px 8px', color: 'var(--status-rejected)' }}
                      onClick={() => handleDelete(emp.emplId)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
