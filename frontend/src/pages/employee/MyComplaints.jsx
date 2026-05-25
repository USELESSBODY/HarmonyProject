import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusCircle, Search } from 'lucide-react'
import { complaintService } from '../../services'
import ComplaintTable from '../../components/complaints/ComplaintTable'
import { TableSkeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useLang } from '../../context/LangContext'
import { COMPLAINT_STATUSES } from '../../utils/constants'

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([])
  const [filtered, setFiltered]     = useState([])
  const [status, setStatus]         = useState('')
  const [search, setSearch]         = useState('')
  const [loading, setLoading]       = useState(true)
  const navigate = useNavigate()
  const toast    = useToast()
  const { t }    = useLang()

  useEffect(() => {
    complaintService.getMine().then(data => {
      setComplaints(data)
      setFiltered(data)
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let out = complaints
    if (status) out = out.filter(c => c.status === status)
    if (search)  out = out.filter(c =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.assetName.toLowerCase().includes(search.toLowerCase())
    )
    setFiltered(out)
  }, [status, search, complaints])

  const handleDelete = async (id) => {
    if (!confirm('Delete this complaint?')) return
    try {
      await complaintService.delete(id)
      setComplaints(prev => prev.filter(c => c.complaintId !== id))
      toast.success('Complaint deleted', 'The complaint was removed successfully.')
    } catch {
      toast.error('Delete failed', 'Could not delete this complaint. Please try again.')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('complaints.myComplaints')}</h1>
          <p className="page-subtitle">{complaints.length} total · {filtered.length} shown</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/complaints/new')}>
          <PlusCircle size={16} /> {t('complaints.newComplaint')}
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="form-input" value={status}
            onChange={e => setStatus(e.target.value)} style={{ width: 180 }}>
            <option value="">All Statuses</option>
            {COMPLAINT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{
              position: 'absolute', left: 12, top: '50%',
              transform: 'translateY(-50%)', color: 'var(--text-3)',
            }} />
            <input className="form-input" placeholder={t('common.search') + '…'}
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 36, width: '100%' }}
            />
          </div>

          {(status || search) && (
            <button className="btn btn-ghost" style={{ fontSize: 13 }}
              onClick={() => { setStatus(''); setSearch('') }}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading
          ? <TableSkeleton rows={6} />
          : <ComplaintTable complaints={filtered} isAdmin={false} onDelete={handleDelete} />
        }
      </div>
    </div>
  )
}
