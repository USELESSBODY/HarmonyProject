import { useEffect, useState } from 'react'
import { Package, Plus, Trash2, Edit2, X, Check } from 'lucide-react'
import { assetService, employeeService } from '../../services'
import Loader from '../../components/common/Loader'

export default function ManageAssets() {
  const [assets, setAssets]       = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showForm, setShowForm]   = useState(false)
  const [editId, setEditId]       = useState(null)
  const [form, setForm]   = useState({ name: '', serialNumber: '', emplId: '' })
  const [error, setError] = useState('')

  const load = () => Promise.all([assetService.getAll(), employeeService.getAll()])
    .then(([a, e]) => { setAssets(a); setEmployees(e) })
    .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const resetForm = () => {
    setForm({ name: '', serialNumber: '', emplId: '' })
    setShowForm(false); setEditId(null); setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    try {
      if (editId) {
        await assetService.update(editId, { ...form, emplId: parseInt(form.emplId) })
      } else {
        await assetService.create({ ...form, emplId: parseInt(form.emplId) })
      }
      resetForm(); load()
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed.')
    }
  }

  const handleEdit = (a) => {
    setForm({ name: a.name, serialNumber: a.serialNumber, emplId: a.empl_id?.toString() || '' })
    setEditId(a.assetId); setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this asset?')) return
    await assetService.delete(id)
    setAssets(prev => prev.filter(a => a.assetId !== id))
  }

  if (loading) return <Loader />

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Assets</h1>
          <p className="page-subtitle">{assets.length} assets in system</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true) }}>
          <Plus size={16} /> Add Asset
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>{editId ? 'Edit Asset' : 'New Asset'}</h3>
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Asset Name *</label>
                <input className="form-input" required value={form.name}
                  placeholder="Laptop Dell XPS 15"
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Serial Number *</label>
                <input className="form-input" required value={form.serialNumber}
                  placeholder="DXL-2024-0001"
                  onChange={e => setForm(f => ({ ...f, serialNumber: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Assigned Employee *</label>
                <select className="form-input" required value={form.emplId}
                  onChange={e => setForm(f => ({ ...f, emplId: e.target.value }))}>
                  <option value="">Select employee...</option>
                  {employees.map(e => (
                    <option key={e.emplId} value={e.emplId}>{e.name} ({e.departmentName})</option>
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

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Serial Number</th>
              <th>Assigned To</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assets.map(a => (
              <tr key={a.assetId}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: 'var(--teal-bg)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <Package size={18} color="var(--teal)" />
                    </div>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</span>
                  </div>
                </td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-2)' }}>
                  {a.serialNumber}
                </td>
                <td style={{ fontSize: 13 }}>
                  {employees.find(e => e.emplId === a.empl_id)?.name || `Employee #${a.empl_id}`}
                </td>
                <td>
                  {a.hasActiveComplaint
                    ? <span className="badge" style={{ color: 'var(--status-review)', background: 'var(--status-review-bg)' }}>● Active Issue</span>
                    : <span className="badge" style={{ color: 'var(--status-resolved)', background: 'var(--status-resolved-bg)' }}>✓ OK</span>
                  }
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost" style={{ padding: '6px 8px' }}
                      onClick={() => handleEdit(a)}><Edit2 size={14} /></button>
                    <button className="btn btn-ghost" style={{ padding: '6px 8px', color: 'var(--status-rejected)' }}
                      onClick={() => handleDelete(a.assetId)}><Trash2 size={14} /></button>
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
