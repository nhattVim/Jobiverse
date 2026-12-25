const INITIAL_STATUS = { ready: true, checking: false, offline: false }
const HEALTH_TIMEOUT_MS = 15000
const RETRY_DELAYS_MS = [3000, 10000, 30000]
const FAILED_CHECKS_BEFORE_OFFLINE = 2

const apiListeners = new Set()

export function reportApiSuccess() {
  apiListeners.forEach(listener => listener(true))
}

export function reportApiConnectionFailure() {
  apiListeners.forEach(listener => listener(false))
}

export function startServerHealthMonitor({ apiUrl, onStatus, browser = window, fetchRequest = fetch }) {
  if (!apiUrl) return () => {}

  const healthUrl = `${apiUrl.replace(/\/+$/, '')}/health-check`
  let status = INITIAL_STATUS
  let failures = 0
  let stopped = false
  let idleTask = null
  let retryTimer = null
  let activeCheck = null

  function publish(next) {
    const changed = next.ready !== status.ready || next.checking !== status.checking || next.offline !== status.offline
    status = next
    if (!stopped && changed) onStatus(status)
  }

  function cancelScheduled() {
    if (idleTask !== null) {
      if (idleTask.idle) browser.cancelIdleCallback(idleTask.id)
      else browser.clearTimeout(idleTask.id)
      idleTask = null
    }
    if (retryTimer !== null) {
      browser.clearTimeout(retryTimer)
      retryTimer = null
    }
  }

  function cancelCheck() {
    if (!activeCheck) return
    const check = activeCheck
    activeCheck = null
    browser.clearTimeout(check.timer)
    check.controller.abort()
  }

  function markReady() {
    cancelScheduled()
    cancelCheck()
    failures = 0
    publish({ ready: true, checking: false, offline: false })
  }

  function finishCheck(check, ok) {
    if (stopped || activeCheck !== check) return
    activeCheck = null
    browser.clearTimeout(check.timer)

    if (ok) {
      markReady()
      return
    }

    failures += 1
    const offline = status.offline || failures >= FAILED_CHECKS_BEFORE_OFFLINE
    publish({ ready: !offline, checking: false, offline })
    if (browser.navigator.onLine === false) return

    const delay = RETRY_DELAYS_MS[Math.min(failures - 1, RETRY_DELAYS_MS.length - 1)]
    retryTimer = browser.setTimeout(checkHealth, delay)
  }

  async function checkHealth() {
    cancelScheduled()
    if (stopped || activeCheck || browser.navigator.onLine === false) return

    // The timeout belongs to this request, not the idle delay before it starts.
    const check = { controller: new AbortController(), timer: null }
    activeCheck = check
    publish({ ...status, checking: true })
    check.timer = browser.setTimeout(() => {
      check.controller.abort()
      finishCheck(check, false)
    }, HEALTH_TIMEOUT_MS)

    try {
      const response = await fetchRequest(healthUrl, {
        signal: check.controller.signal,
        cache: 'no-store'
      })
      finishCheck(check, response.ok)
    } catch {
      finishCheck(check, false)
    }
  }

  function onApiResult(ok) {
    if (stopped) return
    // A successful real API call is stronger evidence than an old health probe.
    if (ok) markReady()
    else if (!activeCheck && retryTimer === null) checkHealth()
  }

  function onOffline() {
    cancelScheduled()
    cancelCheck()
    failures = 0
    publish({ ready: false, checking: false, offline: true })
  }

  function onOnline() {
    cancelCheck()
    failures = 0
    checkHealth()
  }

  function onVisibilityChange() {
    if (browser.document.visibilityState === 'visible' && (failures || status.offline) && !activeCheck) {
      checkHealth()
    }
  }

  apiListeners.add(onApiResult)
  browser.addEventListener('offline', onOffline)
  browser.addEventListener('online', onOnline)
  browser.document.addEventListener('visibilitychange', onVisibilityChange)

  if (browser.navigator.onLine === false) {
    onOffline()
  } else if ('requestIdleCallback' in browser && 'cancelIdleCallback' in browser) {
    idleTask = { idle: true, id: browser.requestIdleCallback(checkHealth, { timeout: 1500 }) }
  } else {
    idleTask = { idle: false, id: browser.setTimeout(checkHealth, 300) }
  }

  return () => {
    stopped = true
    cancelScheduled()
    cancelCheck()
    apiListeners.delete(onApiResult)
    browser.removeEventListener('offline', onOffline)
    browser.removeEventListener('online', onOnline)
    browser.document.removeEventListener('visibilitychange', onVisibilityChange)
  }
}
