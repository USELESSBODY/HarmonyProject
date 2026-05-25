import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import ITHelperChat from './ITHelperChat'
import { useKeyboardShortcuts, KeyboardShortcutsModal } from '../../hooks/useKeyboardShortcuts'

function LayoutInner({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { user } = useAuth()
  const { helpOpen, setHelpOpen } = useKeyboardShortcuts()
  const showChatbot = user?.role === 'USER'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar open={sidebarOpen} role={user?.role} />
      <div style={{
        flex: 1,
        marginLeft: sidebarOpen ? 256 : 0,
        transition: 'margin .25s',
        display: 'flex', flexDirection: 'column',
        minWidth: 0,
      }}>
        <Navbar onToggleSidebar={() => setSidebarOpen(o => !o)} onHelpOpen={() => setHelpOpen(true)} />
        <main style={{ flex: 1, padding: '28px 32px', maxWidth: 1400 }}>
          {children}
        </main>
      </div>
      {showChatbot && <ITHelperChat />}
      <KeyboardShortcutsModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  )
}

export default function Layout({ children }) {
  return <LayoutInner>{children}</LayoutInner>
}
