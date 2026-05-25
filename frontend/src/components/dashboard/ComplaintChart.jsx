import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { STATUS_CONFIG } from '../../utils/statusColors'

export default function ComplaintChart({ complaints }) {
  const counts = {}
  complaints.forEach(c => { counts[c.status] = (counts[c.status] || 0) + 1 })

  const data = Object.entries(counts).map(([status, count]) => ({
    name: status,
    value: count,
    color: STATUS_CONFIG[status]?.color || '#999'
  }))

  if (!data.length) return null

  return (
    <div className="card">
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: 'var(--text)' }}>
        Complaints by Status
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" outerRadius={90}
            dataKey="value" labelLine={false}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [value, name]}
            contentStyle={{
              borderRadius: 8, border: '1px solid var(--border)',
              fontSize: 13, fontFamily: 'var(--font)'
            }}
          />
          <Legend
            formatter={(value) => (
              <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
