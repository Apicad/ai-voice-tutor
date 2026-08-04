// Session persistence for the AI-901 voice tutor. One file, three layers:
//   formatLogLine  — pure log-line formatter (~/drills/log.txt format)
//   file helpers   — sessions.json + log.txt I/O (atomic, corruption-safe)
//   sessionLogPlugin — Vite dev/preview middleware exposing /api/sessions
// Zero dependencies beyond Node builtins.

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

const pad = (n) => String(n).padStart(2, '0')

function stamp(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function shortStem(stem) {
  return stem.length > 60 ? stem.slice(0, 59) + '…' : stem
}

export function formatLogLine(record, date = new Date(record.endedAt)) {
  const { topicTitle, mode, engine, length, score, pct, missed, completed } = record
  const missPart =
    missed.length === 0
      ? 'none'
      : missed.slice(0, 3).map((m) => shortStem(m.stem)).join('; ') +
        (missed.length > 3 ? ` +${missed.length - 3} more` : '')
  return (
    `[${stamp(date)}] AI-901 tutor — topic: ${topicTitle}, mode: ${mode} (${engine}, ${length}), ` +
    `score: ${score.correct}/${score.total} (${pct}%), missed: ${missPart}` +
    (completed ? '' : ', ended early')
  )
}

export function readSessions(dataFile) {
  if (!fs.existsSync(dataFile)) return []
  try {
    const parsed = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
    return Array.isArray(parsed.sessions) ? parsed.sessions : []
  } catch {
    // Unreadable → set aside so nothing is silently lost, then start fresh.
    fs.renameSync(dataFile, dataFile.replace(/\.json$/, `.corrupt-${Date.now()}.json`))
    return []
  }
}

export function appendSession(record, dataFile) {
  const sessions = [...readSessions(dataFile), record]
  fs.writeFileSync(dataFile + '.tmp', JSON.stringify({ sessions }, null, 2))
  fs.renameSync(dataFile + '.tmp', dataFile)
}

export function appendLogLine(record, logFile) {
  fs.mkdirSync(path.dirname(logFile), { recursive: true })
  fs.appendFileSync(logFile, formatLogLine(record) + '\n')
}

function makeHandler(dataFile, logFile) {
  return (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    if (req.method === 'GET') {
      res.end(JSON.stringify({ sessions: [...readSessions(dataFile)].reverse() }))
      return
    }
    if (req.method === 'POST') {
      let body = ''
      req.on('data', (chunk) => (body += chunk))
      req.on('end', () => {
        let record
        try {
          record = JSON.parse(body)
        } catch {
          res.statusCode = 400
          res.end(JSON.stringify({ ok: false, error: 'invalid JSON' }))
          return
        }
        // Each write reported independently — one can succeed while the other fails.
        const errors = []
        try {
          appendSession(record, dataFile)
        } catch (err) {
          errors.push(`sessions.json: ${err.message}`)
        }
        try {
          appendLogLine(record, logFile)
        } catch (err) {
          errors.push(`log.txt: ${err.message}`)
        }
        res.end(
          errors.length ? JSON.stringify({ ok: false, error: errors.join('; ') }) : JSON.stringify({ ok: true }),
        )
      })
      return
    }
    res.statusCode = 405
    res.end(JSON.stringify({ ok: false, error: 'method not allowed' }))
  }
}

export function sessionLogPlugin(opts = {}) {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const dataFile = opts.dataFile ?? path.join(here, 'sessions.json')
  const logFile = opts.logFile ?? path.join(os.homedir(), 'drills', 'log.txt')
  const handler = makeHandler(dataFile, logFile)
  return {
    name: 'ai901-session-log',
    configureServer(server) {
      server.middlewares.use('/api/sessions', handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/sessions', handler)
    },
  }
}
