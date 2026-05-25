import { useEffect, useState } from 'react'
import { FolderOpen, Plus, Trash2, Edit2, X, Check } from 'lucide-react'
import { departmentService, employeeService } from '../../services'
import Loader from '../../components/common/Loader'

export default function ManageDepartments() {
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees]     = useState([])
  const [loading, setLoading]         = useState(true)
  const [showForm, setShowForm]       = useState(false)
  const [editId, setEditId]           = useState(null)
  const [form, setForm]   = useState({ name: '', responsibleEmplId: '' })
  const [error, setError] = useState('')

  const load = () => Promise.all([departmentService.getAll(), employeeService.getAll()])
    .then(([d, e]) => { setDepartments(d); setEmployees(e) })
    .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const resetForm = () => {
    setForm({ name: '', responsibleEmplId: '' })
    setShowForm(false); setEditId(null); setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    const payload = {
      name: form.name,
      responsibleEmplId: form.responsibleEmplId ? parseInt(form.responsibleEmplId) : null
    }
    try {
      if (editId) await departmentService.update(editId, payload)
      else        await departmentService.create(payload)
      resetForm(); load()
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed.')
    }
  }

  const handleEdit = (d) => {
    setForm({ name: d.name, responsibleEmplId: d.responsibleEmplId?.toString() || '' })
    setEditId(d.deptId); setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this department?')) return
    await departmentService.delete(id)
    setDepartments(prev => prev.filter(d => d.deptId !== id))
  }

  if (loading) return <Loader />

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Departments</h1>
          <p className="page-subtitle">{departments.length} departments</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true) }}>
          <Plus size={16} /> Add Department
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>{editId ? 'Edit Department' : 'New Department'}</h3>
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
                <label className="form-label">Department Name *</label>
                <input className="form-input" required value={form.name}
                  placeholder="IT, HR, Finance..."
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Responsible Employee</label>
                <select className="form-input" value={form.responsibleEmplId}
                  onChange={e => setForm(f => ({ ...f, responsibleEmplId: e.target.value }))}>
                  <option value="">No responsible assigned</option>
                  {employees.map(e => (
                    <option key={e.emplId} value={e.emplId}>{e.name}</option>
                  ))}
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 16 }}>
        {departments.map(dept => {
          const memberCount = employees.filter(e => e.deptId === dept.deptId).length
          return (
            <div key={dept.deptId} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: 'var(--teal-bg)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <FolderOpen size={22} color="var(--teal)" />
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost" style={{ padding: '6px 8px' }}
                    onClick={() => handleEdit(dept)}><Edit2 size={14} /></button>
                  <button className="btn btn-ghost" style={{ padding: '6px 8px', color: 'var(--status-rejected)' }}
                    onClick={() => handleDelete(dept.deptId)}><Trash2 size={14} /></button>
                </div>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{dept.name}</h3>
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 4 }}>
                <strong>Responsible:</strong> {dept.responsibleName || 'Not assigned'}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-3)' }}>
                {memberCount} employee{memberCount !== 1 ? 's' : ''}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
