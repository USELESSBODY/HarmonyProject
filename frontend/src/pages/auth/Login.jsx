import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff } from 'lucide-react'
import { authService } from '../../services'
import { useAuth } from '../../hooks/useAuth'
import { useLang } from '../../context/LangContext'

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [showPw, setShowPw]   = useState(false)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { t } = useLang()
  const navigate  = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await authService.login(form)
      login(data)
      navigate(data.role === 'USER' ? '/' : '/admin')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'linear-gradient(135deg, #0D1B2A 0%, #00695C 100%)',
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '60px',
        color: '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'rgba(255,255,255,.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(8px)',
          }}>
            <Shield size={26} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{t('appName')}</div>
            <div style={{ fontSize: 12, opacity: .55 }}>{t('company')}</div>
          </div>
        </div>
        <h1 style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.2, marginBottom: 16 }}>
          {t('tagline')}
        </h1>
        <p style={{ fontSize: 15, opacity: .65, maxWidth: 380, lineHeight: 1.7 }}>
          {t('taglineDesc')}
        </p>

        {/* Decorative dots */}
        <div style={{ marginTop: 60, display: 'flex', gap: 8 }}>
          {[1,2,3,4,5].map(i => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: '50%',
              background: i === 1 ? 'var(--teal-light)' : 'rgba(255,255,255,.2)',
            }} />
          ))}
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{
        width: 460, display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '40px',
        background: 'rgba(255,255,255,.06)',
        backdropFilter: 'blur(24px)',
        borderLeft: '1px solid rgba(255,255,255,.08)',
      }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 6 }}>
            {t('auth.welcomeBack')}
          </h2>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,.5)', marginBottom: 32 }}>
            {t('auth.signInDesc')}
          </p>

          {error && (
            <div style={{
              background: 'rgba(183,28,28,.2)', color: '#EF9A9A',
              border: '1px solid rgba(183,28,28,.3)',
              padding: '12px 16px', borderRadius: 8, fontSize: 14, marginBottom: 20,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label" style={{ color: 'rgba(255,255,255,.65)' }}>
                {t('auth.email')}
              </label>
              <input className="form-input" type="email" required
                placeholder="you@company.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: 'rgba(255,255,255,.65)' }}>
                {t('auth.password')}
              </label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showPw ? 'text' : 'password'} required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  style={{
                    background: 'rgba(255,255,255,.1)', color: '#fff',
                    borderColor: 'rgba(255,255,255,.2)', width: '100%', paddingRight: 44,
                  }}
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', color: 'rgba(255,255,255,.45)', padding: 0,
                  }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}
              style={{ marginTop: 8, padding: '13px', justifyContent: 'center', fontSize: 15, borderRadius: 10 }}>
              {loading ? t('auth.signingIn') : t('auth.signIn')}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'rgba(255,255,255,.4)' }}>
            {t('auth.noAccount')}{' '}
            <Link to="/register" style={{ color: 'var(--teal-light)', fontWeight: 600 }}>
              {t('auth.registerHere')}
            </Link>
          </p>

          {/* Demo credentials */}
          <div style={{
            marginTop: 28, padding: '14px 16px',
            background: 'rgba(255,255,255,.05)', borderRadius: 10,
            fontSize: 12, color: 'rgba(255,255,255,.45)',
            border: '1px solid rgba(255,255,255,.08)',
          }}>
            <div style={{ fontWeight: 700, marginBottom: 6, color: 'rgba(255,255,255,.65)' }}>
              {t('auth.demoAccounts')}
            </div>
            <div>Admin: admin@company.com</div>
            <div>User: maria.ionescu@company.com</div>
            <div style={{ marginTop: 4 }}>Password: <span style={{ fontFamily: 'var(--mono)' }}>Password123!</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}
