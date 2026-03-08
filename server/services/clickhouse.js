const { createClient } = require('@clickhouse/client')

const client = createClient({
  url: process.env.CLICKHOUSE_HOST || 'http://localhost:8123',
  database: process.env.CLICKHOUSE_DB || 'pulsemetrics',
  username: 'default',
  password: '',
})

// Test the connection
async function testConnection() {
  try {
    const result = await client.query({
      query: 'SELECT 1',
      format: 'JSONEachRow',
    })
    console.log('ClickHouse connected successfully')
    return true
  } catch (err) {
    console.error('ClickHouse connection failed:', err.message)
    return false
  }
}

module.exports = { client, testConnection }