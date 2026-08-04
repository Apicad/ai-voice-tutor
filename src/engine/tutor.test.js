import { describe, it, expect } from 'vitest'
import { buildSystemPrompt, TURN_SCHEMA, validateTurn } from './tutor.js'

describe('buildSystemPrompt — hard mode', () => {
  it.each(['lesson', 'quiz'])('includes the hard-mode block in %s mode', (mode) => {
    const prompt = buildSystemPrompt('Responsible AI', 'responsible-ai', mode, 'full')
    expect(prompt).toContain('Difficulty — hard mode')
    expect(prompt).toContain('exam-style scenario')
    expect(prompt).toContain('plausible neighboring concepts')
  })
})

describe('TURN_SCHEMA — concept field', () => {
  it('declares concept as a required nullable string', () => {
    expect(TURN_SCHEMA.required).toContain('concept')
    expect(TURN_SCHEMA.properties.concept.anyOf).toEqual([
      { type: 'null' },
      expect.objectContaining({ type: 'string' }),
    ])
  })

  it('instructs the model about concept in both modes', () => {
    for (const mode of ['lesson', 'quiz']) {
      expect(buildSystemPrompt('Responsible AI', 'responsible-ai', mode, 'full')).toContain('"concept"')
    }
  })
})

describe('validateTurn — concept optionality', () => {
  const base = { speech: 'Hi.', action: 'teach', check: null, topicProgress: 5 }
  it('accepts turns with and without concept', () => {
    expect(validateTurn(base)).toBe(true)
    expect(validateTurn({ ...base, concept: null })).toBe(true)
    expect(validateTurn({ ...base, concept: 'fairness basics' })).toBe(true)
  })
})
