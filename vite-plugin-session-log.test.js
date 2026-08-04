import { describe, it, expect } from 'vitest'
import { mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { formatLogLine, readSessions, appendSession, appendLogLine } from './vite-plugin-session-log.js'

function record(over = {}) {
  return {
    id: 's_1',
    startedAt: '2026-07-28T20:45:00.000Z',
    endedAt: '2026-07-28T21:05:00.000Z',
    durationSec: 1200,
    topicId: 'responsible-ai',
    topicTitle: 'Responsible AI',
    mode: 'quiz',
    engine: 'claude',
    length: 'full',
    score: { correct: 7, total: 9 },
    pct: 78,
    completed: true,
    missed: [],
    ...over,
  }
}

// Pass an explicit date so tests don't depend on the machine's timezone.
const AT = new Date(2026, 6, 28, 21, 5) // July 28 2026, 21:05 local

describe('formatLogLine', () => {
  it('formats a clean completed session', () => {
    expect(formatLogLine(record(), AT)).toBe(
      '[2026-07-28 21:05] AI-901 tutor — topic: Responsible AI, mode: quiz (claude, full), score: 7/9 (78%), missed: none',
    )
  })

  it('lists up to three misses and counts the rest', () => {
    const missed = ['one?', 'two?', 'three?', 'four?'].map((stem) => ({
      stem,
      chosen: 'x',
      correct: 'y',
    }))
    expect(formatLogLine(record({ missed }), AT)).toContain(
      'missed: one?; two?; three? +1 more',
    )
  })

  it('truncates long stems to 60 chars with an ellipsis', () => {
    const stem = 'q'.repeat(80)
    const line = formatLogLine(record({ missed: [{ stem, chosen: 'x', correct: 'y' }] }), AT)
    expect(line).toContain('q'.repeat(59) + '…')
    expect(line).not.toContain('q'.repeat(61))
  })

  it('marks early exits', () => {
    expect(formatLogLine(record({ completed: false }), AT)).toMatch(/, ended early$/)
  })
})

function tmp() {
  return mkdtempSync(join(tmpdir(), 'ai901-'))
}

describe('appendSession / readSessions', () => {
  it('creates the file on first append and round-trips records', () => {
    const dataFile = join(tmp(), 'sessions.json')
    appendSession(record({ id: 's_1' }), dataFile)
    appendSession(record({ id: 's_2' }), dataFile)
    expect(readSessions(dataFile).map((r) => r.id)).toEqual(['s_1', 's_2'])
    // Atomic write leaves no temp file behind.
    expect(existsSync(dataFile + '.tmp')).toBe(false)
  })

  it('returns [] for a missing file', () => {
    expect(readSessions(join(tmp(), 'sessions.json'))).toEqual([])
  })

  it('moves a corrupt file aside and starts fresh', () => {
    const dir = tmp()
    const dataFile = join(dir, 'sessions.json')
    writeFileSync(dataFile, 'not json{{{')
    expect(readSessions(dataFile)).toEqual([])
    expect(readdirSync(dir).some((f) => f.startsWith('sessions.corrupt-'))).toBe(true)
    appendSession(record({ id: 's_3' }), dataFile)
    expect(readSessions(dataFile).map((r) => r.id)).toEqual(['s_3'])
  })
})

describe('appendLogLine', () => {
  it('creates the drills directory and appends formatted lines', () => {
    const logFile = join(tmp(), 'drills', 'log.txt')
    appendLogLine(record(), logFile)
    appendLogLine(record({ completed: false }), logFile)
    const lines = readFileSync(logFile, 'utf8').trim().split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toContain('AI-901 tutor — topic: Responsible AI')
    expect(lines[1]).toMatch(/ended early$/)
  })
})
