import { useNavigate } from 'react-router-dom'
import { Menu, LogOut, Sun, Moon, Keyboard } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../context/ThemeContext'
import { useLang } from '../../context/LangContext'

const LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ro', label: 'RO', name: 'Română'  },
  { code: 'fa', label: 'FA', name: 'فارسی'   },
]

export default function Navbar({ onToggleSidebar, onHelpOpen }) {
  const { user, logout }     = useAuth()
  const { theme, toggle }    = useTheme()
  const { lang, changeLang, t } = useLang()
  const navigate             = useNavigate()

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <header style={{
      height: 64,
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      padding: '0 20px',
      gap: 8,
      position: 'sticky', top: 0, zIndex: 50,
      boxShadow: '0 1px 4px rgba(0,0,0,.06)',
    }}>
      <button className="btn btn-ghost" onClick={onToggleSidebar}
        style={{ padding: 8, borderRadius: 8 }}>
        <Menu size={20} />
      </button>

      <div style={{ flex: 1 }} />

      {/* Lang switcher */}
      <div style={{
        display: 'flex', gap: 2,
        background: 'var(--surface-2)', borderRadius: 8,
        padding: 3, border: '1px solid var(--border)',
      }}>
        {LANGS.map(({ code, label, name }) => (
          <button key={code} title={name} onClick={() => changeLang(code)}
            style={{
              padding: '4px 10px', borderRadius: 6,
              fontSize: 12, fontWeight: 700, fontFamily: 'var(--mono)',
              background: lang === code ? 'var(--teal)' : 'transparent',
              color: lang === code ? '#fff' : 'var(--text-3)',
              transition: 'all .15s', border: 'none', cursor: 'pointer',
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* Theme toggle */}
      <button onClick={toggle} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: theme === 'dark' ? '#FCD34D' : 'var(--text-2)',
          transition: 'all .15s', cursor: 'pointer', flexShrink: 0,
        }}>
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      {/* Keyboard shortcuts hint */}
      <button onClick={onHelpOpen} title="Keyboard shortcuts (?)'"
        style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--text-3)',
          transition: 'all .15s', cursor: 'pointer', flexShrink: 0,
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--teal)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
      >
        <Keyboard size={15} />
      </button>

      <div style={{ width: 1, height: 24, background: 'var(--border)', margin: '0 4px' }} />

      {/* User */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{user?.name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{user?.role}</div>
        </div>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'var(--teal)', color: '#fff',
          fontWeight: 700, fontSize: 13,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, boxShadow: '0 2px 8px rgba(0,137,123,.4)',
        }}>
          {initials}
        </div>
        <button className="btn btn-ghost" onClick={() => { logout(); navigate('/login') }}
          title={t('auth.signOut')} style={{ padding: 8, borderRadius: 8, color: 'var(--text-2)' }}>
          <LogOut size={16} />
        </button>
      </div>
    </header>
  )
}
