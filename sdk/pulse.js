(function (window) {
  'use strict'

  // ─── Configuration ───────────────────────────────────────────────────────────
  const DEFAULT_SERVER = 'http://localhost:3003'
  const BATCH_SIZE = 10
  const FLUSH_INTERVAL = 3000

  // ─── State ───────────────────────────────────────────────────────────────────
  let projectId = null
  let serverUrl = DEFAULT_SERVER
  let queue = []
  let flushTimer = null
  let userId = null
  let sessionId = null

  // ─── Utilities ───────────────────────────────────────────────────────────────

  function generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0
      const v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })
  }

  function getOrCreateUserId() {
    try {
      let id = localStorage.getItem('_pulse_uid')
      if (!id) {
        id = generateId()
        localStorage.setItem('_pulse_uid', id)
      }
      return id
    } catch (e) {
      return generateId()
    }
  }

  function getOrCreateSessionId() {
    try {
      const now = Date.now()
      const lastActivity = parseInt(localStorage.getItem('_pulse_last') || '0')
      let sid = localStorage.getItem('_pulse_sid')

      if (!sid || now - lastActivity > 30 * 60 * 1000) {
        sid = generateId()
        localStorage.setItem('_pulse_sid', sid)
      }

      localStorage.setItem('_pulse_last', now.toString())
      return sid
    } catch (e) {
      return generateId()
    }
  }

  function detectBrowser() {
    const ua = navigator.userAgent
    if (ua.includes('Chrome') && !ua.includes('Edg')) return 'Chrome'
    if (ua.includes('Firefox')) return 'Firefox'
    if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari'
    if (ua.includes('Edg')) return 'Edge'
    return 'Unknown'
  }

  function detectDevice() {
    const ua = navigator.userAgent
    if (/Mobi|Android/i.test(ua)) return 'mobile'
    if (/Tablet|iPad/i.test(ua)) return 'tablet'
    return 'desktop'
  }

  // ─── Core ────────────────────────────────────────────────────────────────────

  function flush() {
    if (queue.length === 0) return

    const batch = queue.splice(0, BATCH_SIZE)

    fetch(`${serverUrl}/api/events/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: batch }),
      credentials: 'omit',
    }).catch(() => {})
  }

  function startFlushInterval() {
    if (flushTimer) clearInterval(flushTimer)
    flushTimer = setInterval(flush, FLUSH_INTERVAL)
  }

  function enqueue(eventName, properties) {
    if (!projectId) {
      console.warn('[PulseMetrics] Not initialized. Call Pulse.init() first.')
      return
    }

    const event = {
      project_id: projectId,
      event_name: eventName,
      user_id: userId,
      session_id: sessionId,
      url: window.location.href,
      referrer: document.referrer || '',
      properties: properties || {},
      browser: detectBrowser(),
      device: detectDevice(),
    }

    queue.push(event)

    if (queue.length >= BATCH_SIZE) flush()
  }

  // ─── Auto tracking ───────────────────────────────────────────────────────────

  function autoTrackPageView() {
    enqueue('page_view', {
      title: document.title,
      path: window.location.pathname,
    })
  }

  function autoTrackClicks() {
    document.addEventListener('click', function (e) {
      const target = e.target.closest('button, a, [data-track]')
      if (!target) return

      enqueue('click', {
        element: target.tagName.toLowerCase(),
        text: target.innerText?.slice(0, 50) || '',
        href: target.href || '',
        track_id: target.dataset.track || '',
      })
    })
  }

  // ─── Public API ──────────────────────────────────────────────────────────────

  const Pulse = {
    init: function (pid, options) {
      projectId = pid
      serverUrl = (options && options.server) || DEFAULT_SERVER

      userId = getOrCreateUserId()
      sessionId = getOrCreateSessionId()

      startFlushInterval()
      autoTrackPageView()
      autoTrackClicks()

      window.addEventListener('beforeunload', flush)

      console.log(`[PulseMetrics] Initialized for project: ${projectId}`)
    },

    track: function (eventName, properties) {
      enqueue(eventName, properties)
    },

    identify: function (id, traits) {
      userId = id
      if (traits) {
        enqueue('identify', traits)
      }
    },

    flush: flush,
  }

  window.Pulse = Pulse
})(window)