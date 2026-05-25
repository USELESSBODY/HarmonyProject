import { useState } from 'react'
import { Send } from 'lucide-react'
import { formatDateTime } from '../../utils/formatDate'

const ROLE_COLORS = {
  ADMIN:            { color: '#B71C1C', bg: '#FFEBEE', label: 'ADMIN' },
  DEPT_RESPONSIBLE: { color: '#E65100', bg: '#FFF3E0', label: 'DEPT_RESPONSIBLE' },
  USER:             { color: '#1565C0', bg: '#E3F2FD', label: 'USER' },
}

export default function CommentSection({ comments = [], onAddComment, currentUserId }) {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim()) return
    setLoading(true)
    try {
      await onAddComment(message.trim())
      setMessage('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--text)' }}>
        Comments ({comments.length})
      </h3>

      {/* Comment list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {comments.length === 0 && (
          <p style={{ fontSize: 14, color: 'var(--text-3)', fontStyle: 'italic' }}>
            No comments yet.
          </p>
        )}
        {comments.map(c => {
          const roleCfg = ROLE_COLORS[c.employeeRole] || ROLE_COLORS.USER
          const isMe = c.emplId === currentUserId
          return (
            <div key={c.commentId} style={{
              display: 'flex', gap: 12,
              flexDirection: isMe ? 'row-reverse' : 'row'
            }}>
              {/* Avatar */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: roleCfg.bg, color: roleCfg.color,
                fontSize: 13, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {c.employeeName?.split(' ').map(n => n[0]).slice(0, 2).join('')}
              </div>

              {/* Bubble */}
              <div style={{
                maxWidth: '75%',
                background: isMe ? 'var(--teal-bg)' : 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: isMe ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                padding: '12px 16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
                    {c.employeeName}
                  </span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
                    color: roleCfg.color, background: roleCfg.bg
                  }}>
                    {roleCfg.label}
                  </span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5 }}>{c.message}</p>
                <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 6 }}>
                  {formatDateTime(c.createdAt)}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add comment */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <textarea
            className="form-input"
            rows={2}
            placeholder="Write a comment..."
            value={message}
            onChange={e => setMessage(e.target.value)}
            style={{ minHeight: 'unset', resize: 'none' }}
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={loading || !message.trim()}
          style={{ padding: '10px 16px', flexShrink: 0 }}>
          <Send size={16} />
          {loading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  )
}
