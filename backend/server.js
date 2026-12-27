import http from 'http'
import { pathToFileURL } from 'node:url'
import express from 'express'
import cors from 'cors'
import { registerCardGame } from './projects/cardgame.js'
import { registerTrack } from './projects/track.js'
import { createCalorieNoteClient, registerCalorieNote } from './projects/calorienote.js'

export function createBackendServer({ logDir, backupClient }) {
  const app = express()
  app.use(cors())
  app.get('/health', (_req, res) => {
    res.json({ ok: true })
  })
  registerTrack(app, { logDir })
  registerCalorieNote(app, { client: backupClient })

  const server = http.createServer(app)
  registerCardGame({ app, server })
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3001
  const server = createBackendServer({
    logDir: process.env.TRACK_LOG_DIR || '/var/log/nginx/track',
    backupClient: createCalorieNoteClient(process.env),
  })
  server.listen(port, () => {
    console.log(`Backend listening on http://localhost:${port}`)
  })
}
