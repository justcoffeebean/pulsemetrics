const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { bufferEvent } = require('../services/eventBuffer')

// POST /api/events — ingest a single event from the SDK
router.post('/', async (req, res) => {
  try {
    const {
      project_id,
      event_name,
      user_id,
      session_id,
      url,
      referrer,
      properties,
      device,
      browser,
    } = req.body

    if (!project_id || !event_name) {
      return res.status(400).json({ error: 'project_id and event_name are required' })
    }

    const event = {
      id: uuidv4(),
      project_id,
      event_name,
      user_id: user_id || 'anonymous',
      session_id: session_id || uuidv4(),
      url: url || '',
      referrer: referrer || '',
      properties: typeof properties === 'object'
        ? JSON.stringify(properties)
        : (properties || '{}'),
      country: '',
      device: device || 'unknown',
      browser: browser || 'unknown',
      timestamp: new Date().toISOString().replace('T', ' ').replace('Z', '').split('.')[0],
    }

    await bufferEvent(event)

    // Return minimal response — speed matters for tracking endpoints
    res.status(202).json({ ok: true })
  } catch (err) {
    console.error('Event ingestion error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// POST /api/events/batch — ingest multiple events at once
router.post('/batch', async (req, res) => {
  try {
    const { events } = req.body

    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({ error: 'events array is required' })
    }

    for (const event of events) {
      await bufferEvent({
        id: uuidv4(),
        project_id: event.project_id,
        event_name: event.event_name,
        user_id: event.user_id || 'anonymous',
        session_id: event.session_id || uuidv4(),
        url: event.url || '',
        referrer: event.referrer || '',
        properties: typeof event.properties === 'object'
          ? JSON.stringify(event.properties)
          : (event.properties || '{}'),
        country: '',
        device: event.device || 'unknown',
        browser: event.browser || 'unknown',
        timestamp: new Date().toISOString().replace('T', ' ').replace('Z', '').split('.')[0],
      })
    }

    res.status(202).json({ ok: true, queued: events.length })
  } catch (err) {
    console.error('Batch ingestion error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

module.exports = router