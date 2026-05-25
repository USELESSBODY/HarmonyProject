/* ── Shimmer animation injected once ── */
const shimmerStyle = `
  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  .skeleton-pulse {
    background: linear-gradient(
      90deg,
      var(--border) 25%,
      var(--surface-2) 50%,
      var(--border) 75%
    );
    background-size: 600px 100%;
    animation: shimmer 1.4s ease-in-out infinite;
    border-radius: 6px;
  }
`

function injectStyles() {
  if (typeof document === 'undefined') return
  if (document.getElementById('skeleton-styles')) return
  const s = document.createElement('style')
  s.id = 'skeleton-styles'
  s.textContent = shimmerStyle
  document.head.appendChild(s)
}
injectStyles()

/* ── Primitive ── */
export function SkeletonBox({ width = '100%', height = 16, radius = 6, style = {} }) {
  return (
    <div
      className="skeleton-pulse"
      style={{ width, height, borderRadius: radius, flexShrink: 0, ...style }}
    />
  )
}

/* ── Stat card skeleton (matches StatsCards layout) ── */
export function StatsCardsSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="card" style={{ padding: '20px 24px' }}>
          <SkeletonBox width={56} height={32} style={{ marginBottom: 8 }} />
          <SkeletonBox width="60%" height={14} style={{ marginBottom: 14 }} />
          <SkeletonBox width="100%" height={4} radius={99} />
        </div>
      ))}
    </div>
  )
}

/* ── Complaint card skeleton ── */
export function ComplaintCardSkeleton() {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <SkeletonBox width={40} height={14} />
        <SkeletonBox width={72} height={22} radius={99} />
      </div>
      <SkeletonBox width="80%" height={18} style={{ marginBottom: 8 }} />
      <SkeletonBox width="100%" height={13} style={{ marginBottom: 4 }} />
      <SkeletonBox width="65%" height={13} style={{ marginBottom: 16 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <SkeletonBox width={100} height={13} />
          <SkeletonBox width={70} height={11} />
        </div>
        <SkeletonBox width={64} height={13} />
      </div>
    </div>
  )
}

/* ── Grid of complaint card skeletons ── */
export function ComplaintCardGridSkeleton({ count = 3 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <ComplaintCardSkeleton key={i} />
      ))}
    </div>
  )
}

/* ── Table row skeleton ── */
function TableRowSkeleton({ cols }) {
  return (
    <tr>
      {cols.map((w, i) => (
        <td key={i} style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <SkeletonBox width={w} height={14} />
        </td>
      ))}
    </tr>
  )
}

/* ── Full table skeleton ── */
export function TableSkeleton({ rows = 5, columns }) {
  const defaultCols = columns || ['40px', '45%', '20%', '15%', '80px', '80px']
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="table">
        <thead>
          <tr>
            {defaultCols.map((_, i) => (
              <th key={i} style={{ padding: '12px 16px' }}>
                <SkeletonBox width="60%" height={12} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <TableRowSkeleton key={i} cols={defaultCols} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── Page-level skeleton (header + stats + table) ── */
export function DashboardSkeleton() {
  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <SkeletonBox width={220} height={28} />
          <SkeletonBox width={160} height={14} />
        </div>
        <SkeletonBox width={140} height={38} radius={10} />
      </div>

      <StatsCardsSkeleton />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28 }}>
        <div className="card" style={{ height: 220 }}>
          <SkeletonBox width="40%" height={18} style={{ marginBottom: 20 }} />
          <SkeletonBox width="100%" height={160} />
        </div>
        <div className="card" style={{ height: 220 }}>
          <SkeletonBox width="30%" height={18} style={{ marginBottom: 20 }} />
          {[1,2,3].map(i => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <SkeletonBox width={120} height={14} />
                <SkeletonBox width={80} height={11} />
              </div>
              <SkeletonBox width={56} height={22} radius={99} />
            </div>
          ))}
        </div>
      </div>

      <SkeletonBox width={160} height={20} style={{ marginBottom: 16 }} />
      <ComplaintCardGridSkeleton count={3} />
    </div>
  )
}
