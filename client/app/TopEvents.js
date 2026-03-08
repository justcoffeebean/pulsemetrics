'use client'

export default function TopEvents({ data }) {
  const max = Math.max(...data.map((d) => parseInt(d.count)))

  return (
    <div style={{
      background: '#1a1a1a',
      border: '1px solid #2a2a2a',
      borderRadius: 12,
      padding: 24,
    }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 24 }}>
        Top Events
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {data.map((event, i) => {
          const pct = Math.round((parseInt(event.count) / max) * 100)
          return (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: '#ccc' }}>{event.event_name}</span>
                <span style={{ fontSize: 13, color: '#fff', fontWeight: 600 }}>
                  {parseInt(event.count).toLocaleString()}
                </span>
              </div>
              <div style={{ height: 4, background: '#2a2a2a', borderRadius: 2 }}>
                <div style={{
                  height: '100%',
                  width: `${pct}%`,
                  background: '#4ade80',
                  borderRadius: 2,
                  transition: 'width 0.5s ease',
                }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}