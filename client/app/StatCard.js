'use client'

export default function StatCard({ label, value, icon, sublabel }) {
  return (
    <div style={{
      background: '#1a1a1a',
      border: '1px solid #2a2a2a',
      borderRadius: 12,
      padding: 24,
      animation: 'fadeIn 0.3s ease forwards',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <p style={{ fontSize: 13, color: '#555', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </p>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <p style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1, marginBottom: 4 }}>
        {value}
      </p>
      {sublabel && (
        <p style={{ fontSize: 12, color: '#555' }}>{sublabel}</p>
      )}
    </div>
  )
}