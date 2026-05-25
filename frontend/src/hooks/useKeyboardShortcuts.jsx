import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth'
import { Keyboard, X } from 'lucide-react'

/* ─── Hook: registers shortcuts and returns helpers ─── */
export function useKeyboardShortcuts() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [helpOpen, setHelpOpen] = useState(false)

  const handleKey = useCallback((e) => {
    const tag = document.activeElement?.tagName
    const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)

    // Always: ? = help modal
    if (e.key === '?' && !inInput) {
      setHelpOpen(v => !v)
      return
    }

    // Escape: close help
    if (e.key === 'Escape') {
      setHelpOpen(false)
      return
    }

    // Skip the rest if typing
    if (inInput || e.metaKey || e.ctrlKey || e.altKey) return

    switch (e.key) {
      case 'n':
        e.preventDefault()
        navigate('/complaints/new')
        break
      case 'd':
        e.preventDefault()
        navigate(user?.role === 'USER' ? '/' : '/admin')
        break
      case 'c':
        e.preventDefault()
        navigate(user?.role === 'USER' ? '/my-complaints' : '/admin/complaints')
        break
      case 'a':
        if (user?.role === 'USER') {
          e.preventDefault()
          navigate('/my-assets')
        }
        break
      case '/':
        e.preventDefault()
        // Focus first search input on page
        const searchInput = document.querySelector('input[placeholder*="earch"], input[type="search"]')
        searchInput?.focus()
        break
    }
  }, [navigate, user])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  return { helpOpen, setHelpOpen }
}

/* ─── Shortcut badge ─── */
function Key({ children }) {
  return (
    <kbd style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: 26, height: 22, padding: '0 6px',
      background: 'var(--surface-2)',
      border: '1px solid var(--border-2)',
      borderBottom: '2px solid var(--border-2)',
      borderRadius: 5,
      fontSize: 12, fontWeight: 700, fontFamily: 'var(--mono)',
      color: 'var(--text-2)',
    }}>
      {children}
    </kbd>
  )
}

const SHORTCUTS = [
  { keys: ['N'],   desc: 'New complaint'    },
  { keys: ['D'],   desc: 'Go to dashboard'  },
  { keys: ['C'],   desc: 'Go to complaints' },
  { keys: ['A'],   desc: 'Go to assets'     },
  { keys: ['/'],   desc: 'Focus search'     },
  { keys: ['?'],   desc: 'Toggle this help' },
  { keys: ['Esc'], desc: 'Close dialogs'    },
]

/* ─── Help modal component ─── */
export function KeyboardShortcutsModal({ open, onClose }) {
  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          animation: 'fadeIn .15s ease',
        }}
      />

      {/* Modal */}
      <div style={{
        position: 'fixed',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 1001,
        width: 380,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        padding: '24px',
        animation: 'modalIn .2s cubic-bezier(.34,1.56,.64,1) both',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'var(--teal-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Keyboard size={16} color="var(--teal)" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Keyboard Shortcuts</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Navigate faster with your keyboard</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost"
            style={{ padding: 6, borderRadius: 8 }}>
            <X size={16} />
          </button>
        </div>

        {/* Shortcuts list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {SHORTCUTS.map(({ keys, desc }) => (
            <div key={desc} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '9px 10px', borderRadius: 8,
              transition: 'background .1s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{desc}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {keys.map(k => <Key key={k}>{k}</Key>)}
              </div>
            </div>
          ))}
        </div>

        {/* Footer tip */}
        <div style={{
          marginTop: 16, padding: '10px 12px',
          background: 'var(--surface-2)', borderRadius: 8,
          fontSize: 12, color: 'var(--text-3)',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span>💡</span>
          <span>Shortcuts are disabled when typing in a field.</span>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalIn { from { opacity: 0; transform: translate(-50%, -48%) scale(.96); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
      `}</style>
    </>
  )
}
