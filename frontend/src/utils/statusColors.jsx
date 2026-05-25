export const STATUS_CONFIG = {
  NEW:         { label: 'New',         color: 'var(--status-new)',      bg: 'var(--status-new-bg)'      },
  IN_REVIEW:   { label: 'In Review',   color: 'var(--status-review)',   bg: 'var(--status-review-bg)'   },
  IN_PROGRESS: { label: 'In Progress', color: 'var(--status-progress)', bg: 'var(--status-progress-bg)' },
  RESOLVED:    { label: 'Resolved',    color: 'var(--status-resolved)', bg: 'var(--status-resolved-bg)' },
  CLOSED:      { label: 'Closed',      color: 'var(--status-closed)',   bg: 'var(--status-closed-bg)'   },
  REJECTED:    { label: 'Rejected',    color: 'var(--status-rejected)', bg: 'var(--status-rejected-bg)' },
}

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { label: status, color: '#555', bg: '#eee' }
  return (
    <span className="badge" style={{ color: cfg.color, background: cfg.bg }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        background: cfg.color, flexShrink: 0,
      }} />
      {cfg.label}
    </span>
  )
}

/* ── Priority ── */
export const PRIORITY_CONFIG = {
  LOW:      { label: 'Low',      color: '#2E7D32', bg: 'var(--status-resolved-bg)', dot: '#66BB6A', order: 1 },
  MEDIUM:   { label: 'Medium',   color: '#E65100', bg: 'var(--status-review-bg)',   dot: '#FFA726', order: 2 },
  HIGH:     { label: 'High',     color: '#AD1457', bg: 'var(--priority-high-bg)',   dot: '#F06292', order: 3 },
  CRITICAL: { label: 'Critical', color: '#B71C1C', bg: 'var(--status-rejected-bg)', dot: '#EF5350', order: 4 },
}

export const PRIORITY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

export function PriorityBadge({ priority }) {
  if (!priority) return null
  const cfg = PRIORITY_CONFIG[priority] || { label: priority, color: '#555', bg: '#eee', dot: '#555' }
  const isCritical = priority === 'CRITICAL'

  return (
    <span
      className="badge"
      style={{
        color: cfg.color,
        background: cfg.bg,
        animation: isCritical ? 'priorityPulse 2s ease-in-out infinite' : 'none',
      }}
    >
      {isCritical
        ? <span style={{ fontSize: 10 }}>🔴</span>
        : <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: cfg.dot, flexShrink: 0,
          }} />
      }
      {cfg.label}
      <style>{`
        @keyframes priorityPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: .7; }
        }
      `}</style>
    </span>
  )
}

/* ── Priority select (for forms) ── */
export function PrioritySelect({ value, onChange, style = {} }) {
  return (
    <select
      className="form-input"
      value={value}
      onChange={e => onChange(e.target.value)}
      style={style}
    >
      <option value="">Select priority…</option>
      {PRIORITY_LEVELS.map(p => (
        <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
      ))}
    </select>
  )
}
