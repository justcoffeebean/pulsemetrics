const redis = require('./redis')
const { client } = require('./clickhouse')

const BUFFER_KEY = 'events:buffer'
const BATCH_SIZE = 100
const FLUSH_INTERVAL = 5000 // flush every 5 seconds

// Add an event to the Redis buffer
async function bufferEvent(event) {
  await redis.rpush(BUFFER_KEY, JSON.stringify(event))
}

// Flush buffered events to ClickHouse in one batch insert
async function flushEvents() {
  const count = await redis.llen(BUFFER_KEY)

  if (count === 0) return

  const size = Math.min(count, BATCH_SIZE)
  const rawEvents = await redis.lrange(BUFFER_KEY, 0, size - 1)

  if (rawEvents.length === 0) return

  const events = rawEvents.map((e) => JSON.parse(e))

  try {
    await client.insert({
      table: 'events',
      values: events,
      format: 'JSONEachRow',
    })

    // Remove successfully inserted events from buffer
    await redis.ltrim(BUFFER_KEY, size, -1)

    console.log(`Flushed ${events.length} events to ClickHouse`)
  } catch (err) {
    console.error('Failed to flush events:', err.message)
  }
}

// Start the background flush interval
function startFlushing() {
  setInterval(flushEvents, FLUSH_INTERVAL)
  console.log(`Event buffer flushing every ${FLUSH_INTERVAL / 1000}s`)
}

module.exports = { bufferEvent, flushEvents, startFlushing }