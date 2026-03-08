# 📊 PulseMetrics

A privacy-first, self-hostable product analytics platform with a lightweight JavaScript tracking SDK — similar to Mixpanel or Amplitude but fully under your control.

![PulseMetrics](https://img.shields.io/badge/Status-Live-4ade80?style=flat-square)
![Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20Node.js%20%7C%20ClickHouse%20%7C%20Redis-60a5fa?style=flat-square)

## 🎯 What It Does

Developers drop a single `<script>` tag into any website to start tracking user behavior. Events are buffered in Redis and batch-inserted into ClickHouse — a columnar database built for analytics at scale. A real-time dashboard visualizes event counts, unique users, top events, and trends over time.

## ✨ Features

- **JavaScript tracking SDK** — written from scratch, ~3KB, zero dependencies
- **Auto tracking** — page views, clicks, and sessions tracked automatically on init
- **User identity** — persistent user IDs and 30-minute session detection via localStorage
- **Write-optimized pipeline** — events buffered in Redis, batch-inserted into ClickHouse every 5 seconds
- **Real-time dashboard** — auto-refreshing analytics with stat cards and event breakdowns
- **Batch ingestion** — single endpoint accepts arrays of events for high-throughput scenarios
- **Self-hostable** — entire stack runs locally via Docker Compose

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 |
| Backend | Node.js, Express |
| Analytics DB | ClickHouse (columnar, write-optimized) |
| Event Buffer | Redis |
| Tracking SDK | Vanilla JavaScript |
| Infrastructure | Docker Compose |

## 🏗 Architecture
```
sdk/                     # JavaScript tracking library
├── pulse.js             # Core SDK (auto tracking, batching, identity)
└── test.html            # SDK integration test page

server/                  # Node.js backend
├── routes/              # Event ingestion + analytics query endpoints
└── services/            # ClickHouse client, Redis buffer, event flusher

client/                  # Next.js dashboard
└── app/
    ├── components/      # StatCard, EventsChart, TopEvents
    └── page.js          # Real-time analytics dashboard
```

## 🚀 Running Locally

**Prerequisites:** Node.js 18+, Docker Desktop

**1. Clone the repo**
```bash
git clone https://github.com/justcoffeebean/pulsemetrics.git
cd pulsemetrics
```

**2. Start ClickHouse and Redis**
```bash
docker-compose up -d
```

**3. Create the events table**
```bash
docker exec -it pulsemetrics-clickhouse clickhouse-client --query "
CREATE DATABASE IF NOT EXISTS pulsemetrics;

CREATE TABLE IF NOT EXISTS pulsemetrics.events (
  id UUID DEFAULT generateUUIDv4(),
  project_id String,
  event_name String,
  user_id String,
  session_id String,
  url String,
  referrer String,
  properties String,
  country String,
  device String,
  browser String,
  timestamp DateTime DEFAULT now()
) ENGINE = MergeTree()
ORDER BY (project_id, timestamp)
PARTITION BY toYYYYMM(timestamp);
"
```

**4. Set up and start the server**
```bash
cd server
npm install
```

Create `server/.env`:
```
PORT=3003
CLICKHOUSE_HOST=http://localhost:8123
CLICKHOUSE_DB=pulsemetrics
REDIS_URL=redis://localhost:6379
```
```bash
npm run dev
```

**5. Set up and start the dashboard**
```bash
cd ../client
npm install
npm run dev
```

Visit `http://localhost:3000`

**6. Test the SDK**
```bash
cd ../sdk
npx serve .
```

Open `http://localhost:3000/test.html` and click the buttons to send test events.

## 📦 SDK Usage

Drop this into any HTML page to start tracking:
```html
<script src="https://your-domain.com/pulse.js"></script>
<script>
  Pulse.init('your-project-id', {
    server: 'https://your-api-domain.com'
  })

  // Track custom events
  Pulse.track('button_click', { button: 'sign_up' })

  // Identify users
  Pulse.identify('user-123', { name: 'Neil', plan: 'pro' })
</script>
```

## 🧠 Technical Highlights

### Write-Optimized Ingestion Pipeline
Rather than writing events directly to ClickHouse one at a time, events are first pushed to Redis — an in-memory store that handles writes in microseconds. A background job runs every 5 seconds and batch-inserts all buffered events into ClickHouse in a single operation. This mirrors how Segment and Amplitude handle high-volume ingestion at scale.

### ClickHouse vs PostgreSQL
ClickHouse is a columnar database — it stores data by column rather than by row. This makes analytical queries like "how many events happened this week?" orders of magnitude faster than PostgreSQL at scale. The `MergeTree` storage engine with `ORDER BY (project_id, timestamp)` ensures time-range queries are extremely efficient.

### Custom JavaScript SDK
The tracking SDK is written in vanilla JavaScript with zero dependencies using the IIFE pattern to avoid polluting the global scope. It implements:
- **Persistent identity** — user IDs stored in localStorage survive page refreshes
- **Session detection** — sessions reset after 30 minutes of inactivity
- **Automatic batching** — events queue up and flush every 3 seconds or when batch size hits 10
- **Auto tracking** — page views and clicks tracked automatically without any configuration