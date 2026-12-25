import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  startServerHealthMonitor,
  reportApiSuccess,
  reportApiConnectionFailure
} from '../src/services/serverHealth.js'

const flush = async () => {
  await Promise.resolve()
  await Promise.resolve()
}

function fakeBrowser() {
  const browser = new EventTarget()
  browser.document = new EventTarget()
  browser.document.visibilityState = 'visible'
  browser.navigator = { onLine: true }

  let now = 0
  let nextId = 1
  const timers = new Map()
  const idleCallbacks = new Map()

  browser.setTimeout = (fn, delay) => {
    const id = nextId++
    timers.set(id, { fn, due: now + delay })
    return id
  }
  browser.clearTimeout = id => timers.delete(id)
  browser.requestIdleCallback = fn => {
    const id = nextId++
    idleCallbacks.set(id, fn)
    return id
  }
  browser.cancelIdleCallback = id => idleCallbacks.delete(id)

  browser.runIdle = () => {
    for (const [id, fn] of [...idleCallbacks]) {
      idleCallbacks.delete(id)
      fn()
    }
  }

  browser.advance = async ms => {
    const end = now + ms
    while (true) {
      const next = [...timers].filter(([, timer]) => timer.due <= end)
        .sort((a, b) => a[1].due - b[1].due)[0]
      if (!next) break
      const [id, timer] = next
      now = timer.due
      timers.delete(id)
      timer.fn()
      await flush()
    }
    now = end
    await flush()
  }

  browser.pending = () => timers.size + idleCallbacks.size
  return browser
}

function harness() {
  const browser = fakeBrowser()
  const statuses = []
  const requests = []
  const stop = startServerHealthMonitor({
    browser,
    apiUrl: 'https://api.example.test/',
    onStatus: status => statuses.push(status),
    fetchRequest: (url, options) => new Promise((resolve, reject) => {
      requests.push({ url, options, resolve, reject })
    })
  })
  return { browser, requests, stop, last: () => statuses.at(-1), statuses }
}

test('idle delay does not eat into the request timeout; retry recovers a cold start', async t => {
  const h = harness()
  t.after(h.stop)

  await h.browser.advance(20000)
  assert.equal(h.requests.length, 0)
  h.browser.runIdle()
  assert.equal(h.requests[0].url, 'https://api.example.test/health-check')
  assert.equal(h.requests[0].options.cache, 'no-store')
  await h.browser.advance(14999)
  assert.equal(h.requests[0].options.signal.aborted, false)
  await h.browser.advance(1)
  assert.equal(h.requests[0].options.signal.aborted, true)
  assert.equal(h.last().offline, false, 'one timeout is not an offline verdict')

  await h.browser.advance(3000)
  assert.equal(h.requests.length, 2)
  h.requests[1].resolve({ ok: false })
  await flush()
  assert.equal(h.last().offline, true)

  await h.browser.advance(10000)
  assert.equal(h.requests.length, 3)
  h.requests[2].resolve({ ok: true })
  await flush()
  assert.deepEqual(h.last(), { ready: true, checking: false, offline: false })
  assert.equal(h.browser.pending(), 0)
})

test('a successful real API response clears warning and invalidates an older health probe', async t => {
  const h = harness()
  t.after(h.stop)
  h.browser.runIdle()
  h.requests[0].reject(new Error('Network failure'))
  await flush()
  await h.browser.advance(3000)
  h.requests[1].resolve({ ok: false })
  await flush()
  assert.equal(h.last().offline, true)

  await h.browser.advance(10000)
  assert.equal(h.requests.length, 3)
  reportApiSuccess()
  assert.equal(h.requests[2].options.signal.aborted, true)
  h.requests[2].resolve({ ok: false })
  await flush()
  assert.deepEqual(h.last(), { ready: true, checking: false, offline: false })
  assert.equal(h.browser.pending(), 0)
})

test('actual transport failure and reconnect recheck without overlapping probes', async t => {
  const h = harness()
  t.after(h.stop)
  h.browser.runIdle()
  h.requests[0].resolve({ ok: true })
  await flush()
  reportApiConnectionFailure()
  reportApiConnectionFailure()
  assert.equal(h.requests.length, 2)

  h.browser.navigator.onLine = false
  h.browser.dispatchEvent(new Event('offline'))
  assert.equal(h.last().offline, true)
  assert.equal(h.requests[1].options.signal.aborted, true)
  await h.browser.advance(60000)
  assert.equal(h.requests.length, 2)
  h.browser.navigator.onLine = true
  h.browser.dispatchEvent(new Event('online'))
  assert.equal(h.requests.length, 3)
  h.requests[2].resolve({ ok: true })
  await flush()
  assert.equal(h.last().offline, false)
})

test('cleanup cancels work and prevents late updates (StrictMode unmount)', async () => {
  const h = harness()
  h.browser.runIdle()
  const count = h.statuses.length
  h.stop()
  assert.equal(h.requests[0].options.signal.aborted, true)
  h.requests[0].resolve({ ok: false })
  reportApiConnectionFailure()
  reportApiSuccess()
  h.browser.dispatchEvent(new Event('online'))
  await h.browser.advance(60000)
  assert.equal(h.requests.length, 1)
  assert.equal(h.statuses.length, count)
  assert.equal(h.browser.pending(), 0)
})
