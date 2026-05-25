import { useNavigate } from 'react-router-dom'
import { StatusBadge, PriorityBadge } from '../../utils/statusColors'
import { formatDate } from '../../utils/formatDate'

export default function ComplaintCard({ complaint, isAdmin }) {
  const navigate = useNavigate()
  const path = isAdmin
    ? `/admin/complaints/${complaint.complaintId}`
    : `/complaints/${complaint.complaintId}`

  return (
    <div
      className="card"
      style={{ padding: 20, cursor: 'pointer', transition: 'box-shadow .15s, transform .15s' }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
      onClick={() => navigate(path)}
    >
      {/* Top row: ID + badges */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>
          #{String(complaint.complaintId).padStart(3, '0')}
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {complaint.priority && <PriorityBadge priority={complaint.priority} />}
          <StatusBadge status={complaint.status} />
        </div>
      </div>

      {/* Title */}
      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 6, lineHeight: 1.4 }}>
        {complaint.title}
      </h4>

      {/* Description excerpt */}
      <p style={{
        fontSize: 13, color: 'var(--text-2)', marginBottom: 14,
        display: '-webkit-box', WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5,
      }}>
        {complaint.description}
      </p>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>{complaint.assetName}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
            SN: {complaint.assetSerialNumber}
          </div>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{formatDate(complaint.createdAt)}</div>
      </div>
    </div>
  )
}
