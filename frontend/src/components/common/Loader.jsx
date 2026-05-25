export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loading">
      <div className="spinner" />
      <span style={{ fontSize: 14, color: 'var(--text-3)' }}>{text}</span>
    </div>
  )
}
