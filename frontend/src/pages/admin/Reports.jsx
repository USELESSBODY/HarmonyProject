import { useState, useEffect } from 'react'
import { FileText, Download, BarChart3 } from 'lucide-react'
import { reportService, departmentService, complaintService } from '../../services'
import ComplaintChart from '../../components/dashboard/ComplaintChart'
import StatsCards from '../../components/dashboard/StatsCards'
import Loader from '../../components/common/Loader'
import { COMPLAINT_STATUSES } from '../../utils/constants'

export default function Reports() {
  const [departments, setDepartments] = useState([])
  const [complaints, setComplaints]   = useState([])
  const [loading, setLoading]         = useState(true)
  const [generating, setGenerating]   = useState(false)
  const [filters, setFilters] = useState({ status: '', deptId: '' })

  useEffect(() => {
    Promise.all([departmentService.getAll(), complaintService.getAll()])
      .then(([d, c]) => { setDepartments(d); setComplaints(c) })
      .finally(() => setLoading(false))
  }, [])

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const blob = await reportService.generate({
        status: filters.status || undefined,
        deptId: filters.deptId || undefined
      })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `complaints_report_${new Date().toISOString().slice(0,10)}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Failed to generate report. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const stats = {
    total:      complaints.length,
    open:       complaints.filter(c => c.status === 'NEW').length,
    inProgress: complaints.filter(c => ['IN_REVIEW','IN_PROGRESS'].includes(c.status)).length,
    resolved:   complaints.filter(c => c.status === 'RESOLVED').length,
  }

  if (loading) return <Loader />

  // Preset report types
  const presets = [
    { label: 'All Complaints',    icon: '📋', status: '',          deptId: '' },
    { label: 'Open (NEW)',        icon: '🔵', status: 'NEW',       deptId: '' },
    { label: 'In Progress',       icon: '🟣', status: 'IN_PROGRESS', deptId: '' },
    { label: 'Resolved',          icon: '🟢', status: 'RESOLVED',  deptId: '' },
    { label: 'Rejected',          icon: '🔴', status: 'REJECTED',  deptId: '' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Generate and download PDF reports</p>
        </div>
      </div>

      <StatsCards stats={stats} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28 }}>
        <ComplaintChart complaints={complaints} />

        {/* Custom report generator */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={18} color="var(--teal)" />
            Custom Report
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
            <div className="form-group">
              <label className="form-label">Filter by Status</label>
              <select className="form-input" value={filters.status}
                onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
                <option value="">All Statuses</option>
                {COMPLAINT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Filter by Department</label>
              <select className="form-input" value={filters.deptId}
                onChange={e => setFilters(f => ({ ...f, deptId: e.target.value }))}>
                <option value="">All Departments</option>
                {departments.map(d => <option key={d.deptId} value={d.deptId}>{d.name}</option>)}
              </select>
            </div>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
            onClick={handleGenerate} disabled={generating}>
            <Download size={16} />
            {generating ? 'Generating PDF...' : 'Generate & Download PDF'}
          </button>
        </div>
      </div>

      {/* Quick presets */}
      <div>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Reports</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 12 }}>
          {presets.map(preset => (
            <button key={preset.label} className="card"
              style={{ padding: '20px', textAlign: 'left', cursor: 'pointer', border: '1.5px solid var(--border)',
                transition: 'all .15s', background: 'var(--surface)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--teal)'; e.currentTarget.style.background = 'var(--teal-bg)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)' }}
              onClick={async () => {
                setGenerating(true)
                try {
                  const blob = await reportService.generate({
                    status: preset.status || undefined,
                    deptId: preset.deptId || undefined
                  })
                  const url = URL.createObjectURL(blob)
                  const a   = document.createElement('a')
                  a.href    = url
                  a.download = `${preset.label.replace(/ /g,'_').toLowerCase()}_${Date.now()}.pdf`
                  a.click()
                  URL.revokeObjectURL(url)
                } catch { alert('Failed.') }
                finally { setGenerating(false) }
              }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{preset.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{preset.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
                Download PDF →
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
