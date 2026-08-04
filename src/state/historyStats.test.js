import { describe, it, expect } from 'vitest'
import { weakSpots, topicAccuracy } from './historyStats.js'

const session = (over) => ({
  endedAt: '2026-08-01T10:00:00.000Z',
  topicTitle: 'Responsible AI',
  score: { correct: 3, total: 4 },
  pct: 75,
  missed: [],
  ...over,
})

describe('weakSpots', () => {
  it('groups misses by stem, counts them, and tracks the latest miss', () => {
    const sessions = [
      session({
        endedAt: '2026-08-01T10:00:00.000Z',
        missed: [{ stem: 'Which principle?', chosen: 'B', correct: 'A' }],
      }),
      session({
        endedAt: '2026-08-02T10:00:00.000Z',
        missed: [
          { stem: 'Which principle?', chosen: 'C', correct: 'A' },
          { stem: 'Which tool?', chosen: 'A', correct: 'D' },
        ],
      }),
    ]
    expect(weakSpots(sessions)).toEqual([
      {
        stem: 'Which principle?',
        correct: 'A',
        count: 2,
        lastMissedAt: '2026-08-02T10:00:00.000Z',
      },
      { stem: 'Which tool?', correct: 'D', count: 1, lastMissedAt: '2026-08-02T10:00:00.000Z' },
    ])
  })

  it('handles records without a missed array', () => {
    expect(weakSpots([session({ missed: undefined })])).toEqual([])
  })

  it('updates correct answer when same stem is missed with different correct values, using most recent endedAt', () => {
    const sessions = [
      session({
        endedAt: '2026-08-02T10:00:00.000Z',
        missed: [{ stem: 'Which model?', chosen: 'B', correct: 'C' }],
      }),
      session({
        endedAt: '2026-08-01T10:00:00.000Z',
        missed: [{ stem: 'Which model?', chosen: 'A', correct: 'A' }],
      }),
    ]
    expect(weakSpots(sessions)).toEqual([
      {
        stem: 'Which model?',
        correct: 'C',
        count: 2,
        lastMissedAt: '2026-08-02T10:00:00.000Z',
      },
    ])
  })
})

describe('topicAccuracy', () => {
  it('averages pct per topic, worst topic first, skipping zero-answer sessions', () => {
    const sessions = [
      session({ topicTitle: 'Responsible AI', pct: 80 }),
      session({ topicTitle: 'Responsible AI', pct: 60 }),
      session({ topicTitle: 'ML Vocabulary', pct: 90 }),
      session({ topicTitle: 'Empty', pct: 0, score: { correct: 0, total: 0 } }),
    ]
    expect(topicAccuracy(sessions)).toEqual([
      { topicTitle: 'Responsible AI', sessions: 2, avgPct: 70 },
      { topicTitle: 'ML Vocabulary', sessions: 1, avgPct: 90 },
    ])
  })
})
