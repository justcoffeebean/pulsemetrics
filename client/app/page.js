'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

const PROJECT_ID = 'test-project'
const API = 'http://localhost:3003'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [days, setDays] = useState(7)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API}/api/analytics/${PROJECT_ID}/overview?days=${days}`)
      setData(res.data)
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (err) {
      console.error('Failed to fetch analytics:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [days])

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f' }}>

      {/* Navbar */}
      <nav style={{
        height: 60,
        background: 'rgba(15,15,15,0.9)',
        borderBottom: '1px solid #2a2a2a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <span style={{ fontSize: 16, fontWeight: 700 }}>📊 PulseMetrics</span>
        <div style={{ display: 'flex', gap: 4 }}>
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              style={{
                padding: '6px 12px',
                background: days === d ? '#4ade80' : '#1a1a1a',
                color: days === d ? '#000' : '#555',
                border: '1px solid #2a2a2a',
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {d}d
            </button>
          ))}
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        {isLoading ? (
          <p style={{ color: '#555', textAlign: 'center', paddingTop: 80 }}>Loading analytics...</p>
        ) : data ? (
          <>
            {/* Stat cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
              marginBottom: 24,
            }}>
              {[
                { label: 'Total Events', value: parseInt(data.totalEvents).toLocaleString(), icon: '⚡' },
                { label: 'Unique Users', value: parseInt(data.uniqueUsers).toLocaleString(), icon: '👤' },
                { label: 'Event Types', value: data.topEvents.length, icon: '📋' },
                { label: 'Avg Per Day', value: Math.round(parseInt(data.totalEvents) / days).toLocaleString(), icon: '📈' },
              ].map((card) => (
                <div key={card.label} style={{
                  background: '#1a1a1a',
                  border: '1px solid #2a2a2a',
                  borderRadius: 12,
                  padding: 24,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <p style={{ fontSize: 13, color: '#555', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {card.label}
                    </p>
                    <span style={{ fontSize: 20 }}>{card.icon}</span>
                  </div>
                  <p style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1 }}>{card.value}</p>
                </div>
              ))}
            </div>

            {/* Top events */}
            {data.topEvents.length > 0 && (
              <div style={{
                background: '#1a1a1a',
                border: '1px solid #2a2a2a',
                borderRadius: 12,
                padding: 24,
                marginBottom: 16,
              }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 24 }}>
                  Top Events
                </h3>
                {data.topEvents.map((event, i) => {
                  const max = Math.max(...data.topEvents.map((e) => parseInt(e.count)))
                  const pct = Math.round((parseInt(event.count) / max) * 100)
                  return (
                    <div key={i} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, color: '#ccc' }}>{event.event_name}</span>
                        <span style={{ fontSize: 13, color: '#fff', fontWeight: 600 }}>{parseInt(event.count).toLocaleString()}</span>
                      </div>
                      <div style={{ height: 4, background: '#2a2a2a', borderRadius: 2 }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: '#4ade80', borderRadius: 2 }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Events over time */}
            {data.eventsOverTime.length > 0 && (
              <div style={{
                background: '#1a1a1a',
                border: '1px solid #2a2a2a',
                borderRadius: 12,
                padding: 24,
              }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 24 }}>
                  Events Over Time
                </h3>
                {data.eventsOverTime.map((d, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #2a2a2a', fontSize: 13 }}>
                    <span style={{ color: '#555' }}>{new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <span style={{ color: '#4ade80', fontWeight: 600 }}>{parseInt(d.count).toLocaleString()} events</span>
                  </div>
                ))}
              </div>
            )}

            {lastUpdated && (
              <p style={{ fontSize: 12, color: '#555', textAlign: 'center', marginTop: 16 }}>
                Last updated: {lastUpdated}
              </p>
            )}
          </>
        ) : (
          <p style={{ color: '#555', textAlign: 'center', paddingTop: 80 }}>
            No data yet. Start tracking events with the SDK.
          </p>
        )}
      </div>
    </div>
  )
}