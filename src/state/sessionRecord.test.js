import { describe, it, expect } from 'vitest'
import { buildSessionRecord } from './sessionRecord.js'

const STATE = {
  topicId: 'responsible-ai',
  topicTitle: 'Responsible AI',
  mode: 'quiz',
  engine: 'claude',
  length: 'full',
  startedAt: 1_000_000,
  score: { correct: 7, total: 9 },
  missLog: [{ stem: 'S?', chosen: 'B', correct: 'A' }],
  transcript: [
    { speaker: 'tutor', text: 'Welcome to class.', ts: 1_000_100 },
    { speaker: 'you', text: 'A: Fairness', ts: 1_000_200 },
  ],
  covered: ['fairness basics'],
}

describe('buildSessionRecord', () => {
  it('builds the full record from state', () => {
    const rec = buildSessionRecord(STATE, { completed: true, now: 1_600_000 })
    expect(rec).toEqual({
      id: 's_1600000',
      startedAt: new Date(1_000_000).toISOString(),
      endedAt: new Date(1_600_000).toISOString(),
      durationSec: 600,
      topicId: 'responsible-ai',
      topicTitle: 'Responsible AI',
      mode: 'quiz',
      engine: 'claude',
      length: 'full',
      score: { correct: 7, total: 9 },
      pct: 78,
      completed: true,
      missed: [{ stem: 'S?', chosen: 'B', correct: 'A' }],
      transcript: [
        { speaker: 'tutor', text: 'Welcome to class.' },
        { speaker: 'you', text: 'A: Fairness' },
      ],
      covered: ['fairness basics'],
    })
  })

  it('rounds pct and never goes negative on duration', () => {
    const rec = buildSessionRecord(
      { ...STATE, score: { correct: 1, total: 3 }, startedAt: 2_000_000 },
      { completed: false, now: 1_999_000 },
    )
    expect(rec.pct).toBe(33)
    expect(rec.durationSec).toBe(0)
    expect(rec.completed).toBe(false)
  })

  it('defaults transcript and covered to empty arrays for older state shapes', () => {
    const { transcript, covered, ...bare } = STATE
    const rec = buildSessionRecord(bare, { completed: true, now: 1_600_000 })
    expect(rec.transcript).toEqual([])
    expect(rec.covered).toEqual([])
  })
})
