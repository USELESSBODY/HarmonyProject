import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Package, PlusCircle, AlertCircle, CheckCircle } from 'lucide-react'
import { assetService } from '../../services'
import Loader from '../../components/common/Loader'

export default function MyAssets() {
  const [assets, setAssets]   = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    assetService.getMine().then(setAssets).finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  const ICONS = {
    Laptop:    '💻', Monitor: '🖥️', iPhone: '📱',
    Tastatura: '⌨️', Mouse: '🖱️', Casti: '🎧',
    Webcam:    '📷', default: '📦'
  }
  const getIcon = (name) => {
    for (const [key, icon] of Object.entries(ICONS)) {
      if (name?.toLowerCase().includes(key.toLowerCase())) return icon
    }
    return ICONS.default
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Assets</h1>
          <p className="page-subtitle">{assets.length} asset{assets.length !== 1 ? 's' : ''} assigned to you</p>
        </div>
      </div>

      {assets.length === 0 ? (
        <div className="empty-state">
          <Package size={48} />
          <h3>No assets assigned</h3>
          <p>Contact your administrator to assign assets to your account.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {assets.map(asset => (
            <div key={asset.assetId} className="card" style={{ padding: '24px' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>{getIcon(asset.name)}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{asset.name}</h3>
              <p style={{ fontSize: 12, color: 'var(--text-3)', fontFamily: 'var(--mono)', marginBottom: 16 }}>
                SN: {asset.serialNumber}
              </p>

              {asset.hasActiveComplaint ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16,
                  color: 'var(--status-review)', fontSize: 13, fontWeight: 600 }}>
                  <AlertCircle size={14} />
                  Active complaint
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16,
                  color: 'var(--status-resolved)', fontSize: 13, fontWeight: 500 }}>
                  <CheckCircle size={14} />
                  No active issues
                </div>
              )}

              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => navigate('/complaints/new', { state: { assetId: asset.assetId } })}>
                <PlusCircle size={15} /> Report Problem
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
