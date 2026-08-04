import { describe, it, expect } from 'vitest'
import { sessionReducer, initSession } from './sessionReducer.js'

const QUIZ_Q = {
  stem: 'Which capability converts text to audio?',
  options: ['Speech synthesis', 'Speech recognition'],
  correctIndex: 0,
  explanations: ['Correct. Text to audio.', 'That is audio to text.'],
}

// Minimal hand-built state: the reducer is pure, so tests construct exactly
// the phase they need instead of driving the whole FSM.
function answeringState(over = {}) {
  return {
    mode: 'quiz',
    topicId: 'foundry-tools',
    topicTitle: 'Foundry Tools',
    engine: 'scripted',
    length: 'quick',
    phase: 'awaiting_answer',
    utterId: 1,
    speakText: null,
    afterSpeak: null,
    pendingCheck: { ...QUIZ_Q, kind: 'quiz' },
    claudeRequest: null,
    lesson: null,
    chunkIndex: 0,
    stage: 'quiz',
    deck: [QUIZ_Q],
    questionIndex: 0,
    missed: [],
    missLog: [],
    score: { correct: 0, total: 0 },
    praised: false,
    progress: 0,
    transcript: [],
    covered: [],
    startedAt: 1000,
    error: null,
    ...over,
  }
}

function claudeLesson() {
  return initSession({
    mode: 'lesson',
    topicId: 'responsible-ai',
    topicTitle: 'Responsible AI',
    engine: 'claude',
    length: 'full',
  })
}

const teachTurn = (concept) => ({
  type: 'CLAUDE_TURN',
  turn: { speech: 'Chunk.', action: 'teach', check: null, topicProgress: 10, concept },
})

describe('initSession — session bookkeeping fields', () => {
  it('stamps startedAt and an empty missLog', () => {
    const s = initSession({
      mode: 'quiz',
      topicId: 'responsible-ai',
      topicTitle: 'Responsible AI',
      engine: 'scripted',
    })
    expect(typeof s.startedAt).toBe('number')
    expect(s.startedAt).toBeGreaterThan(0)
    expect(s.missLog).toEqual([])
  })
})

describe('missLog — scripted engine', () => {
  it('appends a wrong quiz answer with chosen and correct text', () => {
    const next = sessionReducer(answeringState(), { type: 'ANSWER', index: 1 })
    expect(next.missLog).toEqual([
      {
        stem: 'Which capability converts text to audio?',
        chosen: 'Speech recognition',
        correct: 'Speech synthesis',
      },
    ])
  })

  it('does not append a correct answer', () => {
    const next = sessionReducer(answeringState(), { type: 'ANSWER', index: 0 })
    expect(next.missLog).toEqual([])
  })

  it('accumulates across answers — a redemption re-miss appears twice', () => {
    const once = sessionReducer(answeringState(), { type: 'ANSWER', index: 1 })
    // Simulate the redemption round re-asking the same question.
    const again = sessionReducer(
      answeringState({ missLog: once.missLog, stage: 'redemption' }),
      { type: 'ANSWER', index: 1 },
    )
    expect(again.missLog).toHaveLength(2)
    expect(again.missLog[0]).toEqual(again.missLog[1])
  })
})

describe('missLog — claude engine', () => {
  it('appends a wrong check answer', () => {
    const state = answeringState({
      engine: 'claude',
      mode: 'lesson',
      stage: 'lesson',
      deck: [],
      pendingCheck: {
        kind: 'check',
        stem: 'True or false: temperature raises randomness.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'Higher temperature flattens the token distribution.',
      },
    })
    const next = sessionReducer(state, { type: 'ANSWER', index: 1 })
    expect(next.missLog).toEqual([
      {
        stem: 'True or false: temperature raises randomness.',
        chosen: 'False',
        correct: 'True',
      },
    ])
    expect(next.phase).toBe('awaiting_claude')
  })
})

describe('covered concept labels', () => {
  it('accumulates unique concepts from Claude turns, skipping null and duplicates', () => {
    let s = claudeLesson()
    expect(s.covered).toEqual([])
    s = sessionReducer(s, teachTurn('fairness basics'))
    s = sessionReducer(s, teachTurn('fairness basics'))
    s = sessionReducer(s, teachTurn(null))
    s = sessionReducer(s, teachTurn('transparency vs accountability'))
    expect(s.covered).toEqual(['fairness basics', 'transparency vs accountability'])
  })

  it('collects scripted chunk titles as the class advances', () => {
    let s = initSession({
      mode: 'lesson',
      topicId: 'responsible-ai',
      topicTitle: 'Responsible AI',
      engine: 'scripted',
      length: 'quick',
    })
    expect(s.covered).toEqual(['The big picture'])
    s = sessionReducer(s, { type: 'SKIP' })
    expect(s.covered).toEqual(['The big picture', 'Fairness'])
  })
})

describe('ASK', () => {
  it('sends an ask request, logs the question, and keeps the pending check', () => {
    let s = claudeLesson()
    s = sessionReducer(s, {
      type: 'CLAUDE_TURN',
      turn: {
        speech: 'Quick check.',
        action: 'ask_check',
        check: { stem: 'S?', options: ['a', 'b'], correctIndex: 0, explanation: 'e' },
        topicProgress: 10,
        concept: null,
      },
    })
    s = sessionReducer(s, { type: 'SPEAK_DONE', id: s.utterId })
    expect(s.phase).toBe('awaiting_answer')
    const asked = sessionReducer(s, { type: 'ASK', text: 'What is grounding?' })
    expect(asked.phase).toBe('awaiting_claude')
    expect(asked.claudeRequest).toEqual({ kind: 'ask', text: 'What is grounding?' })
    expect(asked.pendingCheck).toEqual(s.pendingCheck)
    expect(asked.transcript.at(-1)).toMatchObject({
      speaker: 'you',
      text: 'Question: What is grounding?',
    })
  })

  it('ignores ASK while awaiting Claude, on the scripted engine, and with blank text', () => {
    const waiting = claudeLesson() // phase is awaiting_claude straight after init
    expect(sessionReducer(waiting, { type: 'ASK', text: 'hi' })).toBe(waiting)

    const scripted = initSession({
      mode: 'lesson',
      topicId: 'responsible-ai',
      topicTitle: 'Responsible AI',
      engine: 'scripted',
      length: 'quick',
    })
    expect(sessionReducer(scripted, { type: 'ASK', text: 'hi' })).toBe(scripted)

    const speaking = sessionReducer(claudeLesson(), teachTurn(null))
    expect(sessionReducer(speaking, { type: 'ASK', text: '   ' })).toBe(speaking)
  })
})
