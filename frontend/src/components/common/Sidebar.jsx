import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Package, MessageSquare, PlusCircle,
  Users, FolderOpen, BarChart3, Shield
} from 'lucide-react'
import { useLang } from '../../context/LangContext'

export default function Sidebar({ open, role }) {
  const { t } = useLang()
  const isAdmin = role === 'ADMIN' || role === 'DEPT_RESPONSIBLE'

  const userLinks = [
    { to: '/',               icon: LayoutDashboard, label: t('nav.dashboard')      },
    { to: '/my-assets',      icon: Package,         label: t('nav.myAssets')       },
    { to: '/my-complaints',  icon: MessageSquare,   label: t('nav.myComplaints')   },
    { to: '/complaints/new', icon: PlusCircle,      label: t('nav.newComplaint')   },
  ]

  const adminLinks = [
    { to: '/admin',              icon: LayoutDashboard, label: t('nav.dashboard')      },
    { to: '/admin/complaints',   icon: MessageSquare,   label: t('nav.allComplaints')  },
    { to: '/admin/reports',      icon: BarChart3,       label: t('nav.reports')        },
    { to: '/admin/users',        icon: Users,           label: t('nav.users'),    adminOnly: true },
    { to: '/admin/assets',       icon: Package,         label: t('nav.assets'),   adminOnly: true },
    { to: '/admin/departments',  icon: FolderOpen,      label: t('nav.departments'), adminOnly: true },
  ]

  const links = isAdmin ? adminLinks : userLinks

  const roleLabel =
    role === 'ADMIN' ? t('sidebar.administrator') :
    role === 'DEPT_RESPONSIBLE' ? t('sidebar.deptResponsible') :
    t('sidebar.employee')

  return (
    <aside style={{
      position: 'fixed', top: 0, left: 0,
      width: 256, height: '100vh',
      background: 'var(--sidebar-bg)',
      display: 'flex', flexDirection: 'column',
      transform: open ? 'translateX(0)' : 'translateX(-100%)',
      transition: 'transform .25s',
      zIndex: 100,
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 16px',
        borderBottom: '1px solid var(--sidebar-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'var(--teal)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,137,123,.5)',
            flexShrink: 0,
          }}>
            <Shield size={20} color="#fff" />
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>
              {t('appName')}
            </div>
            <div style={{ color: 'rgba(255,255,255,.35)', fontSize: 11, marginTop: 1 }}>
              {roleLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '12px 10px', flex: 1 }}>
        <div style={{
          fontSize: 10, fontWeight: 800, color: 'rgba(255,255,255,.25)',
          textTransform: 'uppercase', letterSpacing: '.1em',
          padding: '0 8px 10px',
        }}>
          {t('nav.navigation')}
        </div>
        {links.map(({ to, icon: Icon, label, adminOnly }) => {
          if (adminOnly && role !== 'ADMIN') return null
          return (
            <NavLink key={to} to={to} end={to === '/' || to === '/admin'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 8, marginBottom: 1,
                color: isActive ? '#fff' : 'rgba(255,255,255,.5)',
                background: isActive ? 'rgba(0,137,123,.3)' : 'transparent',
                fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                transition: 'all .15s',
                borderLeft: isActive ? '3px solid var(--teal)' : '3px solid transparent',
              })}>
              <Icon size={16} />
              {label}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '14px 18px',
        borderTop: '1px solid var(--sidebar-border)',
        fontSize: 11, color: 'rgba(255,255,255,.2)',
        textAlign: 'center',
      }}>
        {t('sidebar.footer')}
      </div>
    </aside>
  )
}
