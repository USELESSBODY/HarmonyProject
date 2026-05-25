import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { complaintService, assetService } from '../../services'
import { useToast } from '../../context/ToastContext'
import { useLang } from '../../context/LangContext'
import { PrioritySelect } from '../../utils/statusColors'

export default function CreateComplaint() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const toast     = useToast()
  const { t }     = useLang()
  const [assets, setAssets]   = useState([])
  const [form, setForm]       = useState({
    title:       location.state?.prefillTitle || '',
    description: location.state?.prefillDesc  || '',
    assetId:     location.state?.assetId?.toString() || '',
    priority:    'MEDIUM',
  })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { assetService.getMine().then(setAssets) }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.assetId) { setError('Please select an asset.'); return }
    setLoading(true)
    try {
      const created = await complaintService.create({
        ...form, assetId: parseInt(form.assetId),
      })
      toast.success('Complaint submitted!', 'Your complaint was created successfully.')
      navigate(`/complaints/${created.complaintId}`)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to create complaint.'
      setError(msg)
      toast.error('Submission failed', msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 680 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ padding: '8px 10px' }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="page-title">{t('complaints.newComplaint')}</h1>
          <p className="page-subtitle">Report a problem with one of your assets</p>
        </div>
      </div>

      <div className="card">
        {error && (
          <div style={{
            background: 'var(--status-rejected-bg)', color: 'var(--status-rejected)',
            border: '1px solid var(--status-rejected)',
            padding: '12px 16px', borderRadius: 8, fontSize: 14, marginBottom: 20,
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="form-group">
            <label className="form-label">{t('complaints.asset')} *</label>
            <select className="form-input" required
              value={form.assetId}
              onChange={e => setForm(f => ({ ...f, assetId: e.target.value }))}>
              <option value="">Select your asset...</option>
              {assets.map(a => (
                <option key={a.assetId} value={a.assetId}>
                  {a.name} — SN: {a.serialNumber}
                  {a.hasActiveComplaint ? ' ⚠ (has active complaint)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Priority + Title row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">{t('complaints.priority')} *</label>
              <PrioritySelect value={form.priority} onChange={v => setForm(f => ({ ...f, priority: v }))} />
            </div>
            <div className="form-group">
              <label className="form-label">{t('complaints.subject')} *</label>
              <input className="form-input" type="text" required
                placeholder="Brief description of the problem"
                value={form.title} maxLength={200}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              />
            </div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', textAlign: 'right', marginTop: -14 }}>
            {form.title.length}/200
          </div>

          <div className="form-group">
            <label className="form-label">{t('complaints.description')} *</label>
            <textarea className="form-input" required rows={5}
              placeholder="Describe the problem in detail. Include when it started, what you tried, etc."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Send size={15} />
              {loading ? t('complaints.submitting') : t('complaints.submitComplaint')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
