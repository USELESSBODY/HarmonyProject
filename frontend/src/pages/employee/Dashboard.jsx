import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import { complaintService, assetService } from '../../services'
import { useAuth } from '../../hooks/useAuth'
import { useLang } from '../../context/LangContext'
import StatsCards from '../../components/dashboard/StatsCards'
import ComplaintChart from '../../components/dashboard/ComplaintChart'
import ComplaintCard from '../../components/complaints/ComplaintCard'
import { DashboardSkeleton } from '../../components/common/Skeleton'

export default function Dashboard() {
  const { user }    = useAuth()
  const { t }       = useLang()
  const navigate    = useNavigate()
  const [complaints, setComplaints] = useState([])
  const [assets, setAssets]         = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    Promise.all([
      complaintService.getMine(),
      assetService.getMine(),
    ]).then(([c, a]) => {
      setComplaints(c)
      setAssets(a)
    }).finally(() => setLoading(false))
  }, [])

  const stats = {
    total:      complaints.length,
    open:       complaints.filter(c => c.status === 'NEW').length,
    inProgress: complaints.filter(c => ['IN_REVIEW','IN_PROGRESS'].includes(c.status)).length,
    resolved:   complaints.filter(c => c.status === 'RESOLVED').length,
  }

  const recent = complaints.slice(0, 3)
  const firstName = user?.name?.split(' ')[0]

  if (loading) return <DashboardSkeleton />

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('dashboard.welcome')}, {firstName} 👋</h1>
          <p className="page-subtitle">Here's an overview of your complaints and assets.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/complaints/new')}>
          <PlusCircle size={16} /> {t('nav.newComplaint')}
        </button>
      </div>

      <StatsCards stats={stats} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28 }}>
        <ComplaintChart complaints={complaints} />

        {/* Assets summary */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{t('assets.myAssets')}</h3>
          {assets.length === 0
            ? <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No assets assigned.</p>
            : assets.slice(0, 5).map(a => (
              <div key={a.assetId} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: '1px solid var(--border)',
              }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
                    SN: {a.serialNumber}
                  </div>
                </div>
                {a.hasActiveComplaint
                  ? <span className="badge" style={{ color: 'var(--status-review)', background: 'var(--status-review-bg)' }}>● Active</span>
                  : <span className="badge" style={{ color: 'var(--status-resolved)', background: 'var(--status-resolved-bg)' }}>✓ OK</span>
                }
              </div>
            ))
          }
          {assets.length > 5 && (
            <button className="btn btn-ghost" style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
              onClick={() => navigate('/my-assets')}>
              View all {assets.length} assets
            </button>
          )}
        </div>
      </div>

      {recent.length > 0 && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>{t('dashboard.recentActivity')}</h3>
            <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => navigate('/my-complaints')}>
              View all →
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 16 }}>
            {recent.map(c => <ComplaintCard key={c.complaintId} complaint={c} />)}
          </div>
        </div>
      )}
    </div>
  )
}
