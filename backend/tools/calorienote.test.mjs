import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { setImmediate } from 'node:timers/promises'
import express from 'express'
import { WebSocket } from 'ws'

import { createCalorieNoteClient, registerCalorieNote } from '../projects/calorienote.js'
import { createBackendServer } from '../server.js'

const path = '/api/calorienote/v1/backups'
const headers = { 'Content-Type': 'application/json' }
const empty = {
  type: 'calorie-note.backup', version: 3, createdAt: 1798272330123,
  entries: [], templates: [], weights: [], details: [], rules: [], preferences: {},
}
const body = JSON.stringify(empty)
const original = Buffer.from(` ${JSON.stringify({ preferences: {}, ...empty, entries: ['虚构记录'] }, null, 2)}\n`)
const receipt = { res: { status: 200 }, url: 'https://private.invalid/receipt' }

async function listen(t, server) {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => {
    server.close(resolve)
    server.closeAllConnections()
  }))
  return `http://127.0.0.1:${server.address().port}`
}

async function start(t, options = {}) {
  const app = express()
  const calls = []
  const put = async (...args) => { calls.push(args); return receipt }
  registerCalorieNote(app, { client: { put }, ...options })
  const server = http.createServer(app)
  const origin = await listen(t, server)
  const post = (data = body, extra = {}, target = path) => fetch(origin + target, {
    method: 'POST', headers: { ...headers, ...extra }, body: data,
  })
  return { origin, post, calls, server }
}

test('CalorieNote writes each original once under its UTC snapshot time and waits for its own receipt', { timeout: 5000 }, async (t) => {
  const writes = [body, original, original].map(() => Promise.withResolvers())
  const started = writes.map(() => Promise.withResolvers())
  const calls = []
  const { post } = await start(t, { client: { put(...args) {
    const index = calls.push(args) - 1
    started[index].resolve()
    return writes[index].promise
  } } })
  const pending = []
  const completed = []
  for (const data of [body, original, original]) {
    const i = pending.length
    pending.push(post(data, {
      'Content-Type': 'Application/JSON; charset="UTF-8"', 'x-oss-object-acl': 'public-read',
      'Content-Disposition': 'attachment; filename="other.json"',
    }).then((response) => { completed.push(i); return response }))
    await started[i].promise
    const [key, bytes, options] = calls[i]
    assert.match(key, /^backups\/2026-12-26_080530_123_[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\.json$/)
    assert.deepEqual(bytes, Buffer.from(data))
    assert.equal(options.headers['x-oss-forbid-overwrite'], 'true')
    assert.equal(options.headers['x-oss-object-acl'], undefined)
  }
  assert.equal(new Set(calls.map(([key]) => key)).size, 3)
  assert.deepEqual(completed, [])
  for (const i of [2, 1, 0]) {
    writes[i].resolve(receipt)
    const response = await pending[i]
    assert.equal(response.status, 204)
    assert.equal(await response.text(), '')
    assert.deepEqual(completed, [2, 1, 0].slice(0, 3 - i))
  }
  assert.equal(calls.length, 3)
})

test('CalorieNote only accepts exact POST without query or compression', async (t) => {
  const { origin, post, calls } = await start(t)
  for (const target of ['/v1/backups', path + '/', path.toUpperCase(), path + '/item']) {
    assert.equal((await post(body, {}, target)).status, 404)
  }
  for (const method of ['GET', 'HEAD', 'DELETE', 'PUT', 'PATCH']) {
    assert.equal((await fetch(origin + path, { method, headers, body: ['GET', 'HEAD'].includes(method) ? undefined : body })).status, 404)
  }
  assert.equal((await post(body, {}, path + '?key=other')).status, 400)
  for (const type of ['text/json', 'multipart/form-data', 'application/json; charset=latin1', 'application/json; extra=true']) {
    assert.equal((await post(body, { 'Content-Type': type })).status, 415)
  }
  assert.equal((await post(body, { 'Content-Encoding': 'gzip' })).status, 415)
  assert.equal(calls.length, 0)
})

test('CalorieNote rejects malformed UTF-8, JSON, wrong v3 structure and invalid snapshot times before storage', async (t) => {
  const { post, calls } = await start(t)
  const invalid = Buffer.from(original)
  invalid[invalid.indexOf('虚')] = 0xff
  for (const data of ['', invalid, '{', 'null', '[]', '42', '"text"']) {
    assert.equal((await post(data)).status, 400)
  }
  for (const patch of [
    ...Object.keys(empty).map((key) => ({ [key]: undefined })),
    ...['entries', 'templates', 'weights', 'details', 'rules'].map((key) => ({ [key]: {} })),
    { type: 'other' }, { version: '3' }, { version: 2 }, { filename: 'other' },
    { entries: undefined, extra: [] }, { preferences: null }, { preferences: [] }, { preferences: 'x' },
    ...['123', null, 1.1, 2 ** 53, 8640000000000001, -62167219200001, 253402300800000].map((createdAt) => ({ createdAt })),
  ]) {
    assert.equal((await post(JSON.stringify({ ...empty, ...patch }))).status, 400)
  }
  assert.equal(calls.length, 0)
})

test('CalorieNote counts actual bytes through 5 MiB with Content-Length and chunked transfer', async (t) => {
  const { origin, post, calls } = await start(t)
  const full = Buffer.alloc(5 * 1024 * 1024, ' ')
  original.copy(full)
  for (const chunked of [false, true]) {
    for (const extra of [0, 1]) {
      const data = extra ? Buffer.concat([full, Buffer.from(' ')]) : full
      const response = chunked
        ? await fetch(origin + path, {
          method: 'POST', headers, duplex: 'half',
          body: (async function* () { yield full; if (extra) yield Buffer.from(' ') })(),
        })
        : await post(data)
      assert.equal(response.status, extra ? 413 : 204)
    }
  }
  assert.equal(calls.length, 2)
  for (const [, bytes] of calls) assert.deepEqual(bytes, full)
})

test('CalorieNote never writes a partial upload, including a valid JSON prefix followed by timeout or abort', { timeout: 5000 }, async (t) => {
  const { origin, calls, server } = await start(t, { readTimeoutMs: 80 })
  for (const abort of [true, false]) {
    const received = Promise.withResolvers()
    server.once('request', (req) => req.once('data', received.resolve))
    const request = http.request(origin + path, { method: 'POST', headers: { ...headers, 'Content-Length': body.length + 1 } })
    request.on('error', () => {})
    request.write(body)
    await received.promise
    if (abort) request.destroy()
    else {
      const [response] = await once(request, 'response')
      assert.equal(response.statusCode, 408)
      response.resume()
      await once(response, 'end')
    }
  }
  assert.equal(calls.length, 0)
})

const config = {
  CALORIENOTE_OSS_REGION: 'oss-cn-hangzhou', CALORIENOTE_OSS_BUCKET: 'fictional-backups',
  CALORIENOTE_OSS_ENDPOINT: 'https://oss-cn-hangzhou.aliyuncs.com',
  CALORIENOTE_OSS_ACCESS_KEY_ID: 'fictional-id', CALORIENOTE_OSS_ACCESS_KEY_SECRET: 'fictional-secret',
}

test('CalorieNote initializes only a dedicated matching public HTTPS OSS client with V4 and no retry', () => {
  const constructed = []
  class FakeOSS { constructor(options) { constructed.push(options) } }
  for (const patch of [
    ...Object.keys(config).map((key) => ({ [key]: ' ' })),
    { CALORIENOTE_OSS_ACCESS_KEY_ID: undefined, OSS_ACCESS_KEY_ID: 'static' },
    { CALORIENOTE_OSS_BUCKET: 'foo/bar' },
    ...['http://oss-cn-hangzhou.aliyuncs.com', 'https://oss-cn-beijing.aliyuncs.com',
      'https://oss-cn-hangzhou-internal.aliyuncs.com', 'https://oss-cn-hangzhou.aliyuncs.com.invalid',
    ].map((endpoint) => ({ CALORIENOTE_OSS_ENDPOINT: endpoint })),
    { CALORIENOTE_OSS_REGION: 'oss-cn-hangzhou-internal', CALORIENOTE_OSS_ENDPOINT: 'https://oss-cn-hangzhou-internal.aliyuncs.com' },
  ]) assert.equal(createCalorieNoteClient({ ...config, ...patch }, FakeOSS), null)
  assert.equal(constructed.length, 0)
  assert.ok(createCalorieNoteClient(config, FakeOSS) instanceof FakeOSS)
  const [options] = constructed
  assert.equal(options.region, config.CALORIENOTE_OSS_REGION)
  assert.equal(options.endpoint, config.CALORIENOTE_OSS_ENDPOINT)
  assert.equal(options.bucket, config.CALORIENOTE_OSS_BUCKET)
  assert.equal(options.accessKeyId, config.CALORIENOTE_OSS_ACCESS_KEY_ID)
  assert.equal(options.accessKeySecret, config.CALORIENOTE_OSS_ACCESS_KEY_SECRET)
  assert.equal(options.secure, true)
  assert.equal(options.authorizationV4, true)
  assert.equal(options.retryMax, 0)
  assert.ok(Number.isFinite(options.timeout) && options.timeout > 0)
  const region = 'oss-cn-example-zone-1'
  assert.ok(createCalorieNoteClient({ ...config, CALORIENOTE_OSS_REGION: region,
    CALORIENOTE_OSS_ENDPOINT: `https://${region}.aliyuncs.com`,
  }, FakeOSS) instanceof FakeOSS)
})

test('the shared server keeps health, Cardgame, Track and CORS available during a backup', { timeout: 5000 }, async (t) => {
  const logDir = await mkdtemp(join(tmpdir(), 'calorienote-track-'))
  t.after(() => rm(logDir, { recursive: true, force: true }))
  await writeFile(join(logDir, 'events.jsonl'), '')
  const upload = (origin) => fetch(origin + path, { method: 'POST', headers, body })
  const disabled = await listen(t, createBackendServer({ logDir, backupClient: null }))
  assert.equal((await upload(disabled)).status, 503)
  assert.equal((await fetch(disabled + '/health')).status, 200)

  const started = Promise.withResolvers()
  const write = Promise.withResolvers()
  const backupClient = { put() { started.resolve(); return write.promise } }
  const origin = await listen(t, createBackendServer({ logDir, backupClient }))
  const pending = upload(origin)
  await started.promise
  try {
    for (const target of [
      '/health', '/api/cardgame/health', '/api/cardgame/rooms',
      '/api/track/trend?project=hub&event=home_page_load&days=1', '/api/track/shotmarker?days=1',
    ]) {
      const response = await fetch(origin + target)
      assert.equal(response.status, 200, target)
      assert.equal(response.headers.get('access-control-allow-origin'), '*')
      await response.json()
    }
    const preflight = await fetch(origin + path, { method: 'OPTIONS', headers: {
      Origin: 'https://example.invalid', 'Access-Control-Request-Method': 'POST',
    } })
    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('access-control-allow-origin'), '*')
    const socket = new WebSocket(origin.replace('http:', 'ws:') + '/api/cardgame/ws')
    t.after(() => socket.terminate())
    await once(socket, 'open')
    socket.close()
    await once(socket, 'close')
  } finally {
    write.reject(new Error('storage denied'))
  }
  assert.equal((await pending).status, 502)
  assert.equal((await fetch(origin + '/health')).status, 200)
})

test('CalorieNote fails closed on missing storage, conflict, denial, missing receipt and SDK timeout without disclosing details', async (t) => {
  const logs = []
  for (const method of ['log', 'error', 'warn', 'info']) t.mock.method(console, method, (...args) => logs.push(args))
  const marker = 'fictional-secret'
  const client = createCalorieNoteClient(config, class { constructor() { throw Error(marker) } })
  assert.equal(client, null)
  assert.equal((await (await start(t, { client })).post()).status, 503)
  const stored = new Map()
  const outcomes = [409, 403, null, { res: { status: 500 } }, 'ETIMEDOUT', 'lost',
    { name: 'ResponseTimeoutError' }, { name: 'ConnectionTimeoutError' }, { status: -2 }, { name: 'SocketAssignTimeoutError' },
  ]
  let count = 0
  const { post } = await start(t, { client: { put(key, bytes, { headers }) {
    const outcome = outcomes[count++]
    if (outcome === 409) {
      stored.set(key, 'prior')
      if (headers['x-oss-forbid-overwrite'] !== 'true') stored.set(key, bytes)
    }
    if (outcome === 'lost') stored.set(key, bytes)
    if (!outcome || outcome.res) return outcome
    const fields = typeof outcome === 'object' ? outcome : { status: outcome, code: outcome }
    throw Object.assign(Error(`${marker} ${key} ${receipt.url}`), fields)
  } } })
  for (const status of [502, 502, 502, 502, 504, 502, 504, 504, 504, 504]) {
    const response = await post(original)
    assert.equal(response.status, status)
    assert.equal(await response.text(), '')
  }
  assert.equal(count, outcomes.length)
  assert.deepEqual([...stored.values()], ['prior', original])
  assert.doesNotMatch(JSON.stringify(logs), /fictional|虚构记录|backups\/|private\.invalid/)
})

test('CalorieNote does not retry or respond twice after write timeout or client disconnect', { timeout: 5000 }, async (t) => {
  for (const disconnect of [false, true]) {
    const write = Promise.withResolvers()
    const submitted = Promise.withResolvers()
    const put = t.mock.fn(() => { submitted.resolve(); return write.promise })
    const { origin } = await start(t, { client: { put }, writeTimeoutMs: 50 })
    const request = http.request(origin + path, { method: 'POST', headers })
    request.on('error', () => {})
    const responses = []
    request.on('response', (response) => { responses.push(response.statusCode); response.resume() })
    const closed = new Promise((resolve) => request.once('close', resolve))
    request.end(body)
    await submitted.promise
    if (disconnect) request.destroy()
    await closed
    if (disconnect) write.reject(Error('lost receipt'))
    else write.resolve(receipt)
    await setImmediate()
    assert.deepEqual(responses, disconnect ? [] : [504])
    assert.equal(put.mock.callCount(), 1)
  }
})
