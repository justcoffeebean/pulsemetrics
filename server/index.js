const express = require('express')
const cors = require('cors')
require('dotenv').config()

const eventRoutes = require('./routes/events')
const analyticsRoutes = require('./routes/analytics')
const { testConnection } = require('./services/clickhouse')
const { startFlushing } = require('./services/eventBuffer')

const app = express()

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
}))

// Handle preflight requests

app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'PulseMetrics server is running' })
})

app.use('/api/events', eventRoutes)
app.use('/api/analytics', analyticsRoutes)

const PORT = process.env.PORT || 3003
app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`)
  await testConnection()
  startFlushing()
}) 