import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { authService, departmentService } from '../../services'
import { useAuth } from '../../hooks/useAuth'

export default function Register() {
  const [form, setForm]           = useState({ name: '', email: '', password: '', deptId: '' })
  const [departments, setDepts]   = useState([])
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  useEffect(() => {
    departmentService.getAll().then(setDepts).catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.deptId) { setError('Please select a department.'); return }
    setLoading(true)
    try {
      const data = await authService.register({ ...form, deptId: parseInt(form.deptId) })
      login(data)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0D1B2A 0%, #00897B 100%)', padding: 24
    }}>
      <div style={{
        width: '100%', maxWidth: 440,
        background: 'rgba(255,255,255,.07)', backdropFilter: 'blur(20px)',
        borderRadius: 20, padding: '40px', border: '1px solid rgba(255,255,255,.12)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <Shield size={24} color="var(--teal-light)" />
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>Asset Complaint Hub</span>
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Create account
        </h2>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,.5)', marginBottom: 28 }}>
          Register as an employee
        </p>

        {error && (
          <div style={{
            background: '#FFEBEE', color: '#B71C1C',
            padding: '12px 16px', borderRadius: 8, fontSize: 14, marginBottom: 20
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { label: 'Full Name', field: 'name', type: 'text', placeholder: 'Ion Popescu' },
            { label: 'Email',     field: 'email', type: 'email', placeholder: 'you@company.com' },
            { label: 'Password',  field: 'password', type: 'password', placeholder: '••••••••' },
          ].map(({ label, field, type, placeholder }) => (
            <div key={field} className="form-group">
              <label className="form-label" style={{ color: 'rgba(255,255,255,.7)' }}>{label}</label>
              <input className="form-input" type={type} required placeholder={placeholder}
                value={form[field]} onChange={set(field)}
                style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }}
              />
            </div>
          ))}

          <div className="form-group">
            <label className="form-label" style={{ color: 'rgba(255,255,255,.7)' }}>Department</label>
            <select className="form-input" required
              value={form.deptId} onChange={set('deptId')}
              style={{ background: 'rgba(255,255,255,.1)', color: form.deptId ? '#fff' : 'rgba(255,255,255,.4)', borderColor: 'rgba(255,255,255,.2)' }}>
              <option value="">Select department...</option>
              {departments.map(d => (
                <option key={d.deptId} value={d.deptId} style={{ color: '#000' }}>{d.name}</option>
              ))}
            </select>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ marginTop: 8, padding: '13px', justifyContent: 'center', fontSize: 15 }}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'rgba(255,255,255,.45)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--teal-light)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
