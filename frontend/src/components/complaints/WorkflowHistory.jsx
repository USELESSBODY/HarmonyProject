import { formatDateTime } from '../../utils/formatDate'
import { STATUS_CONFIG } from '../../utils/statusColors'

const ALL_STATUSES = ['NEW', 'IN_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']

export default function WorkflowHistory({ workflows = [], currentStatus }) {
  const reached = new Set()
  workflows.forEach(w => reached.add(w.currentStatus))

  return (
    <div>
      <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text)' }}>
        Workflow
      </h3>

      {/* Visual progress */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 20 }}>
        {ALL_STATUSES.map((status, i) => {
          const isDone    = reached.has(status)
          const isCurrent = currentStatus === status
          const cfg       = STATUS_CONFIG[status] || {}

          return (
            <div key={status} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              {/* Dot + line */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 20 }}>
                <div style={{
                  width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                  background: isCurrent ? cfg.color : isDone ? cfg.color : 'var(--border)',
                  border: isCurrent ? `3px solid ${cfg.color}` : 'none',
                  outline: isCurrent ? `3px solid ${cfg.bg}` : 'none',
                  transition: 'all .2s'
                }} />
                {i < ALL_STATUSES.length - 1 && (
                  <div style={{
                    width: 2, flex: 1, minHeight: 24,
                    background: isDone ? cfg.color : 'var(--border)',
                    margin: '2px 0'
                  }} />
                )}
              </div>

              {/* Label */}
              <div style={{ paddingBottom: i < ALL_STATUSES.length - 1 ? 12 : 0 }}>
                <div style={{
                  fontSize: 13, fontWeight: isCurrent ? 700 : 500,
                  color: isCurrent ? cfg.color : isDone ? 'var(--text)' : 'var(--text-3)',
                  fontFamily: 'var(--mono)'
                }}>
                  {status}
                </div>
                {isDone && (() => {
                  const entry = workflows.find(w => w.currentStatus === status)
                  return entry ? (
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                      {entry.changedBy} · {formatDateTime(entry.changedAt)}
                    </div>
                  ) : null
                })()}
                {!isDone && (
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>Pending</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
