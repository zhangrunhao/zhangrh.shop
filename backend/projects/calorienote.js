import { randomUUID } from 'node:crypto'
import express from 'express'
import OSS from 'ali-oss'

const BACKUP_PATH = '/api/calorienote/v1/backups'
const MAX_BYTES = 5 * 1024 * 1024
const WRITE_TIMEOUT_MS = 30_000
const JSON_TYPE = /^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i
const COLLECTIONS = ['entries', 'templates', 'weights', 'details', 'rules']
const TIMEOUT_NAMES = new Set(['ResponseTimeoutError', 'ConnectionTimeoutError', 'SocketAssignTimeoutError'])

export function createCalorieNoteClient(env, Client = OSS) {
  const {
    CALORIENOTE_OSS_BUCKET: bucket,
    CALORIENOTE_OSS_REGION: region,
    CALORIENOTE_OSS_ENDPOINT: endpoint,
    CALORIENOTE_OSS_ACCESS_KEY_ID: accessKeyId,
    CALORIENOTE_OSS_ACCESS_KEY_SECRET: accessKeySecret,
  } = env
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket ?? '') ||
      !/^oss-[a-z]{2}(?:-[a-z0-9]+)+$/.test(region) || region.split('-').includes('internal') ||
      endpoint !== `https://${region}.aliyuncs.com` || !accessKeyId?.trim() || !accessKeySecret?.trim()) {
    return null
  }
  try {
    return new Client({
      bucket, region, endpoint, accessKeyId, accessKeySecret,
      secure: true, authorizationV4: true, retryMax: 0, timeout: WRITE_TIMEOUT_MS,
    })
  } catch {
    console.error('CalorieNote storage initialization unavailable')
    return null
  }
}

function readBackup(req, timeoutMs) {
  return new Promise((resolve) => {
    const chunks = []
    let size = 0
    const timer = setTimeout(() => finish(408), timeoutMs)
    function finish(status) {
      clearTimeout(timer)
      req.off('data', onData)
      req.off('end', onEnd)
      req.off('error', onClose)
      req.off('close', onClose)
      resolve(status ? { status } : { bytes: Buffer.concat(chunks, size) })
    }
    function onData(chunk) {
      size += chunk.length
      if (size > MAX_BYTES) return finish(413)
      chunks.push(chunk)
    }
    const onClose = () => finish(400)
    const onEnd = () => finish(req.complete ? 0 : 400)
    req.once('error', onClose)
    req.once('close', onClose)
    req.once('end', onEnd)
    req.on('data', onData)
  })
}

function backupKey(bytes) {
  let data
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    return null
  }
  if (data?.type !== 'calorie-note.backup' || data.version !== 3 || Object.keys(data).length !== 9 ||
      !COLLECTIONS.every((field) => Array.isArray(data[field])) ||
      !data.preferences || typeof data.preferences !== 'object' || Array.isArray(data.preferences) ||
      !Number.isSafeInteger(data.createdAt)) return null

  const snapshot = new Date(data.createdAt)
  const year = snapshot.getUTCFullYear()
  if (!(year >= 0 && year <= 9999)) return null
  const timestamp = snapshot.toISOString().slice(0, -1).replace('T', '_').replaceAll(':', '').replace('.', '_')
  return `backups/${timestamp}_${randomUUID()}.json`
}

async function putBackup(client, key, bytes, timeoutMs) {
  let timer
  try {
    // A deadline ends our wait, not the PUT. A missing receipt never permits a retry.
    const deadline = new Promise((resolve) => { timer = setTimeout(resolve, timeoutMs, 504) })
    const put = client.put(key, bytes, {
      headers: { 'x-oss-forbid-overwrite': 'true' }, timeout: timeoutMs,
    })
    const result = await Promise.race([put, deadline])
    if (result === 504) return 504
    return result?.res?.status === 200 ? 204 : 502
  } catch (error) {
    // ali-oss may retain only the timeout name, not the transport error code.
    if (TIMEOUT_NAMES.has(error?.name) || error?.status === -2 ||
        error?.code === 'ETIMEDOUT' || error?.code === 'RequestTimeout') return 504
    return 502
  } finally {
    clearTimeout(timer)
  }
}

export function registerCalorieNote(app, { client, readTimeoutMs = 30_000, writeTimeoutMs = WRITE_TIMEOUT_MS }) {
  const router = express.Router({ caseSensitive: true, strict: true })
  router.post(BACKUP_PATH, async (req, res) => {
    function finish(status) {
      if (res.destroyed || res.writableEnded) return
      if (!req.complete) res.set('Connection', 'close')
      res.status(status).end()
    }
    if (req.originalUrl !== BACKUP_PATH) return finish(400)
    if (!JSON_TYPE.test(req.headers['content-type']) ||
        (req.headers['content-encoding'] ?? 'identity').toLowerCase() !== 'identity') return finish(415)
    const { status, bytes } = await readBackup(req, readTimeoutMs)
    if (status) return finish(status)
    const key = backupKey(bytes)
    if (!key) return finish(400)
    if (!client) return finish(503)
    const outcome = await putBackup(client, key, bytes, writeTimeoutMs)
    if (res.destroyed) console.error('CalorieNote write disconnected')
    else if (outcome !== 204) console.error('CalorieNote write unconfirmed', outcome)
    finish(outcome)
  })
  app.use(router)
}
