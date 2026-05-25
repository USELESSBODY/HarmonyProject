import { useEffect, useState } from 'react'
import { Search, Download } from 'lucide-react'
import { complaintService, departmentService, reportService } from '../../services'
import ComplaintTable from '../../components/complaints/ComplaintTable'
import { TableSkeleton } from '../../components/common/Skeleton'
import { useToast } from '../../context/ToastContext'
import { COMPLAINT_STATUSES } from '../../utils/constants'

export default function AllComplaints() {
  const [complaints, setComplaints]   = useState([])
  const [filtered, setFiltered]       = useState([])
  const [departments, setDepartments] = useState([])
  const [filters, setFilters] = useState({ status: '', dept: '', search: '' })
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    Promise.all([complaintService.getAll(), departmentService.getAll()])
      .then(([c, d]) => { setComplaints(c); setFiltered(c); setDepartments(d) })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let out = complaints
    if (filters.status) out = out.filter(c => c.status === filters.status)
    if (filters.dept)   out = out.filter(c => c.departmentName === filters.dept)
    if (filters.search) out = out.filter(c =>
      c.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      c.employeeName.toLowerCase().includes(filters.search.toLowerCase()) ||
      c.assetName.toLowerCase().includes(filters.search.toLowerCase())
    )
    setFiltered(out)
  }, [filters, complaints])

  const setFilter = (key) => (e) => setFilters(f => ({ ...f, [key]: e.target.value }))

  const handleExportPDF = async () => {
    setExporting(true)
    try {
      const blob = await reportService.generate({
        status: filters.status || undefined,
        deptId: filters.dept
          ? departments.find(d => d.name === filters.dept)?.deptId
          : undefined
      })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `complaints_report_${Date.now()}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert('Failed to generate report.')
    } finally {
      setExporting(false)
    }
  }

  

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">All Complaints</h1>
          <p className="page-subtitle">{complaints.length} total · {filtered.length} shown</p>
        </div>
        <button className="btn btn-outline" onClick={handleExportPDF} disabled={exporting}>
          <Download size={15} /> {exporting ? 'Exporting...' : 'Export PDF'}
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <select className="form-input" value={filters.status}
            onChange={setFilter('status')} style={{ width: 180 }}>
            <option value="">All Statuses</option>
            {COMPLAINT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <select className="form-input" value={filters.dept}
            onChange={setFilter('dept')} style={{ width: 200 }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.deptId} value={d.name}>{d.name}</option>)}
          </select>

          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%',
              transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
            <input className="form-input" placeholder="Search by title, employee, asset..."
              value={filters.search} onChange={setFilter('search')}
              style={{ paddingLeft: 36, width: '100%' }} />
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <TableSkeleton rows={7} /> : <ComplaintTable complaints={filtered} isAdmin />}
      </div>
    </div>
  )
}
