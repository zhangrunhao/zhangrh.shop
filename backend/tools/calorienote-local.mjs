import { once } from 'node:events'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import express from 'express'

// CB05 only: use fictional simulator data. Keep the originals for offline import.
const localKey = /^backups\/([\w-]+\.json)$/

async function start() {
  const { registerCalorieNote } = await import('../projects/calorienote.js')
  const directory = await mkdtemp(join(tmpdir(), 'calorienote-'))
  const client = {
    async put(key, buffer) {
      const match = localKey.exec(key)
      if (!match || !Buffer.isBuffer(buffer)) throw new Error('Invalid local backup')
      await writeFile(join(directory, match[1]), buffer, { flag: 'wx', mode: 0o600 })
      return { res: { status: 200 } }
    },
  }

  const app = express()
  registerCalorieNote(app, { client })
  app.use((_req, res) => res.status(404).end())
  app.use((_error, _req, res, _next) => res.status(500).end())

  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  console.log(`port=${server.address().port}\ndirectory=${directory}`)
}

start().catch(() => {
  process.exitCode = 1
})
