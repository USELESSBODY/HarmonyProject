import { useNavigate } from 'react-router-dom'
import { Eye, Trash2 } from 'lucide-react'
import { StatusBadge, PriorityBadge } from '../../utils/statusColors'
import { formatDate } from '../../utils/formatDate'

export default function ComplaintTable({ complaints, isAdmin, onDelete }) {
  const navigate = useNavigate()

  if (!complaints.length) return (
    <div className="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
      </svg>
      <h3>No complaints found</h3>
      <p>No complaints match your current filters.</p>
    </div>
  )

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            {isAdmin && <th>Employee</th>}
            {isAdmin && <th>Department</th>}
            <th>Asset</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {complaints.map(c => (
            <tr key={c.complaintId} style={{ transition: 'background .1s' }}>
              <td>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-2)', fontWeight: 600 }}>
                  #{String(c.complaintId).padStart(3, '0')}
                </span>
              </td>
              <td>
                <span style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>{c.title}</span>
              </td>
              {isAdmin && (
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'var(--teal)', color: '#fff',
                      fontSize: 11, fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {c.employeeName?.split(' ').map(n => n[0]).slice(0,2).join('')}
                    </div>
                    <span style={{ fontSize: 13 }}>{c.employeeName}</span>
                  </div>
                </td>
              )}
              {isAdmin && <td style={{ fontSize: 13, color: 'var(--text-2)' }}>{c.departmentName}</td>}
              <td>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{c.assetName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
                  {c.assetSerialNumber}
                </div>
              </td>
              <td>
                {c.priority
                  ? <PriorityBadge priority={c.priority} />
                  : <span style={{ color: 'var(--text-3)', fontSize: 12 }}>—</span>
                }
              </td>
              <td><StatusBadge status={c.status} /></td>
              <td style={{ fontSize: 13, color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                {formatDate(c.createdAt)}
              </td>
              <td>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="btn btn-outline"
                    style={{ padding: '5px 10px', fontSize: 12, gap: 4 }}
                    onClick={() => navigate(isAdmin
                      ? `/admin/complaints/${c.complaintId}`
                      : `/complaints/${c.complaintId}`
                    )}>
                    <Eye size={13} /> View
                  </button>
                  {onDelete && (
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '5px 8px', color: 'var(--status-rejected)' }}
                      title="Delete"
                      onClick={() => onDelete(c.complaintId)}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
