import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { complaintService } from '../../services'
import { useAuth } from '../../hooks/useAuth'
import { StatusBadge } from '../../utils/statusColors'
import CommentSection from '../../components/complaints/CommentSection'
import WorkflowHistory from '../../components/complaints/WorkflowHistory'
import Loader from '../../components/common/Loader'
import { formatDateTime } from '../../utils/formatDate'
import { COMPLAINT_STATUSES } from '../../utils/constants'

export default function ComplaintDetails({ isAdmin }) {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const { user }  = useAuth()

  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading]     = useState(true)
  const [newStatus, setNewStatus] = useState('')
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  const canChangeStatus = user?.role === 'ADMIN' || user?.role === 'DEPT_RESPONSIBLE'

  useEffect(() => {
    complaintService.getById(id)
      .then(data => { setComplaint(data); setNewStatus(data.status) })
      .catch(() => navigate(-1))
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusChange = async () => {
    if (newStatus === complaint.status) return
    setSaving(true); setError('')
    try {
      const updated = await complaintService.updateStatus(id, newStatus)
      setComplaint(updated)
      setNewStatus(updated.status)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status.')
    } finally {
      setSaving(false)
    }
  }

  const handleAddComment = async (message) => {
    const comment = await complaintService.addComment(id, message)
    setComplaint(prev => ({
      ...prev,
      comments: [...prev.comments, comment]
    }))
  }

  if (loading) return <Loader />
  if (!complaint) return null

  const backPath = isAdmin ? '/admin/complaints' : '/my-complaints'

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost" onClick={() => navigate(backPath)}
          style={{ padding: '8px 10px' }}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text-3)', fontWeight: 600 }}>
              #{String(complaint.complaintId).padStart(3, '0')}
            </span>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)' }}>
              {complaint.title}
            </h1>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 2 }}>
            Submitted {formatDateTime(complaint.createdAt)}
          </p>
        </div>

        {/* Status change for admin */}
        {canChangeStatus && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select className="form-input" value={newStatus}
              onChange={e => setNewStatus(e.target.value)}
              style={{ width: 160 }}>
              {COMPLAINT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary" onClick={handleStatusChange}
              disabled={saving || newStatus === complaint.status}>
              <Save size={15} /> {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div style={{ background: '#FFEBEE', color: '#B71C1C',
          padding: '12px 16px', borderRadius: 8, fontSize: 14, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Main content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Complaint info */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Complaint Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4 }}>Status</div>
                <StatusBadge status={complaint.status} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4 }}>Asset</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{complaint.assetName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
                  SN: {complaint.assetSerialNumber}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4 }}>Author</div>
                <div style={{ fontSize: 14 }}>{complaint.employeeName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{complaint.employeeEmail}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4 }}>Department</div>
                <div style={{ fontSize: 14 }}>{complaint.departmentName}</div>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8 }}>Description</div>
              <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.7,
                background: 'var(--bg)', padding: '14px 16px', borderRadius: 8 }}>
                {complaint.description}
              </p>
            </div>
          </div>

          {/* Comments */}
          <div className="card">
            <CommentSection
              comments={complaint.comments}
              onAddComment={handleAddComment}
              currentUserId={user?.emplId}
            />
          </div>
        </div>

        {/* Right sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Workflow */}
          <div className="card">
            <WorkflowHistory
              workflows={complaint.workflows}
              currentStatus={complaint.status}
            />
          </div>

          {/* Employee info */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Employee Info</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: 'var(--teal)', color: '#fff',
                fontWeight: 700, fontSize: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {complaint.employeeName?.split(' ').map(n => n[0]).slice(0,2).join('')}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{complaint.employeeName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{complaint.employeeEmail}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge" style={{ color: 'var(--teal-dark)', background: 'var(--teal-bg)' }}>
                {complaint.departmentName}
              </span>
              <span className="badge" style={{ color: 'var(--text-2)', background: 'var(--bg)' }}>
                USER
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
