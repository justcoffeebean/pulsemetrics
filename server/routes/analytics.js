const express = require('express')
const router = express.Router()
const { client } = require('../services/clickhouse')

// Helper to run a ClickHouse query and return rows
async function query(sql) {
  const result = await client.query({
    query: sql,
    format: 'JSONEachRow',
  })
  return result.json()
}

// GET /api/analytics/:projectId/overview
router.get('/:projectId/overview', async (req, res) => {
  try {
    const { projectId } = req.params
    const { days = 7 } = req.query

    const [totalEvents, uniqueUsers, topEvents, eventsOverTime] = await Promise.all([
      // Total events
      query(`
        SELECT count() as total
        FROM events
        WHERE project_id = '${projectId}'
        AND timestamp >= now() - INTERVAL ${days} DAY
      `),

      // Unique users
      query(`
        SELECT uniqExact(user_id) as unique_users
        FROM events
        WHERE project_id = '${projectId}'
        AND timestamp >= now() - INTERVAL ${days} DAY
      `),

      // Top events
      query(`
        SELECT event_name, count() as count
        FROM events
        WHERE project_id = '${projectId}'
        AND timestamp >= now() - INTERVAL ${days} DAY
        GROUP BY event_name
        ORDER BY count DESC
        LIMIT 10
      `),

      // Events over time
      query(`
        SELECT
          toDate(timestamp) as date,
          count() as count
        FROM events
        WHERE project_id = '${projectId}'
        AND timestamp >= now() - INTERVAL ${days} DAY
        GROUP BY date
        ORDER BY date ASC
      `),
    ])

    res.json({
      totalEvents: totalEvents[0]?.total || 0,
      uniqueUsers: uniqueUsers[0]?.unique_users || 0,
      topEvents,
      eventsOverTime,
    })
  } catch (err) {
    console.error('Analytics error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

module.exports = router