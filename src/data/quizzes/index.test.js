import { describe, it, expect } from 'vitest'
import { quizDeckFor, QUIZZES } from './index.js'

const tierRank = { hard: 0, medium: 1, easy: 2 }

describe('quizDeckFor', () => {
  it('orders a topic deck hard → medium → easy', () => {
    const deck = quizDeckFor('responsible-ai')
    expect(deck.length).toBe(QUIZZES['responsible-ai'].length)
    const ranks = deck.map((q) => tierRank[q.difficulty])
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
  })

  it('mixed review takes the two hardest available per topic', () => {
    const deck = quizDeckFor('mixed-review')
    expect(deck.length).toBe(Object.keys(QUIZZES).length * 2)
    for (const [topicId, questions] of Object.entries(QUIZZES)) {
      const picked = deck.filter((q) => q.topicId === topicId)
      expect(picked.length).toBe(2)
      const expected = [...questions]
        .sort((a, b) => tierRank[a.difficulty] - tierRank[b.difficulty])
        .slice(0, 2)
        .map((q) => q.difficulty)
        .sort()
      expect(picked.map((q) => q.difficulty).sort()).toEqual(expected)
    }
  })
})
