import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle,
  error:   XCircle,
  warning: AlertTriangle,
  info:    Info,
}

const COLORS = {
  success: { border: '#2E7D32', icon: '#4CAF50', bg: 'var(--surface)', bar: '#4CAF50' },
  error:   { border: '#C62828', icon: '#EF5350', bg: 'var(--surface)', bar: '#EF5350' },
  warning: { border: '#E65100', icon: '#FF9800', bg: 'var(--surface)', bar: '#FF9800' },
  info:    { border: '#1565C0', icon: '#42A5F5', bg: 'var(--surface)', bar: '#42A5F5' },
}

function Toast({ id, type = 'info', title, message, duration = 4000, onRemove }) {
  const Icon = ICONS[type]
  const col  = COLORS[type]

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        padding: '14px 16px',
        background: col.bg,
        border: `1px solid var(--border)`,
        borderLeft: `4px solid ${col.border}`,
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-lg)',
        minWidth: 300,
        maxWidth: 380,
        animation: 'toastIn .25s cubic-bezier(.34,1.56,.64,1) both',
        overflow: 'hidden',
      }}
    >
      {/* Icon */}
      <div style={{ flexShrink: 0, marginTop: 1 }}>
        <Icon size={18} color={col.icon} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: message ? 2 : 0 }}>
            {title}
          </div>
        )}
        {message && (
          <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>
            {message}
          </div>
        )}
      </div>

      {/* Close */}
      <button
        onClick={() => onRemove(id)}
        style={{
          flexShrink: 0,
          background: 'none',
          border: 'none',
          padding: 2,
          cursor: 'pointer',
          color: 'var(--text-3)',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          transition: 'color .15s',
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
      >
        <X size={14} />
      </button>

      {/* Progress bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0, left: 0,
          height: 3,
          background: col.bar,
          borderRadius: '0 0 0 4px',
          animation: `toastBar ${duration}ms linear both`,
          opacity: 0.7,
        }}
      />
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const counterRef = useRef(0)

  const remove = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = useCallback((type, title, message, duration = 4000) => {
    const id = ++counterRef.current
    setToasts(prev => [...prev, { id, type, title, message, duration }])
    setTimeout(() => remove(id), duration)
    return id
  }, [remove])

  const api = {
    success: (title, msg, dur) => toast('success', title, msg, dur),
    error:   (title, msg, dur) => toast('error',   title, msg, dur),
    warning: (title, msg, dur) => toast('warning', title, msg, dur),
    info:    (title, msg, dur) => toast('info',    title, msg, dur),
    remove,
  }

  return (
    <ToastContext.Provider value={api}>
      {children}

      {/* Portal */}
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          pointerEvents: 'none',
        }}
      >
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: 'auto' }}>
            <Toast {...t} onRemove={remove} />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(24px) scale(.95); }
          to   { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes toastBar {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
