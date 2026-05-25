export default function StatsCards({ stats }) {
  const cards = [
    { label: 'Total Complaints', value: stats.total ?? 0,      color: 'var(--teal)',             bg: 'var(--teal-bg)'  },
    { label: 'Open',             value: stats.open ?? 0,       color: 'var(--status-new)',       bg: 'var(--status-new-bg)' },
    { label: 'In Progress',      value: stats.inProgress ?? 0, color: 'var(--status-progress)',  bg: 'var(--status-progress-bg)' },
    { label: 'Resolved',         value: stats.resolved ?? 0,   color: 'var(--status-resolved)',  bg: 'var(--status-resolved-bg)' },
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
      {cards.map(({ label, value, color, bg }) => (
        <div key={label} className="card" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color, marginBottom: 4 }}>{value}</div>
          <div style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>{label}</div>
          <div style={{
            marginTop: 12, height: 4, borderRadius: 99,
            background: bg
          }}>
            <div style={{
              height: '100%', borderRadius: 99,
              background: color,
              width: stats.total ? `${(value / stats.total) * 100}%` : '0%',
              transition: 'width .4s ease'
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}
