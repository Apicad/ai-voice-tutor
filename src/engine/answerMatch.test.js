import { describe, it, expect } from 'vitest'
import { matchAnswer } from './answerMatch.js'

const OPTIONS = [
  'Azure AI Content Safety',
  'The Responsible AI dashboard',
  'Role-based access control',
  'Model cards in the Foundry catalog',
]

describe('matchAnswer — letters and homophones', () => {
  it('matches a bare letter', () => {
    expect(matchAnswer(['b'], OPTIONS)).toBe(1)
  })
  it('matches homophones the recognizer produces', () => {
    expect(matchAnswer(['bee'], OPTIONS)).toBe(1)
    expect(matchAnswer(['see'], OPTIONS)).toBe(2)
    expect(matchAnswer(['dee'], OPTIONS)).toBe(3)
  })
  it('matches "option a" but not the article "a"', () => {
    expect(matchAnswer(['option a'], OPTIONS)).toBe(0)
    expect(matchAnswer(['a'], OPTIONS)).toBe(0) // alone, "a" is a pick
    expect(matchAnswer(['i think a model card'], OPTIONS)).not.toBe(0)
  })
  it('matches ordinals and numbers', () => {
    expect(matchAnswer(['the second one'], OPTIONS)).toBe(1)
    expect(matchAnswer(['number three'], OPTIONS)).toBe(2)
    expect(matchAnswer(['4'], OPTIONS)).toBe(3)
  })
  it('rejects a letter beyond the option count', () => {
    expect(matchAnswer(['d'], OPTIONS.slice(0, 3))).toBe(null)
  })
})

describe('matchAnswer — true/false', () => {
  const TF = ['True', 'False']
  it('maps yes-words to True and no-words to False', () => {
    expect(matchAnswer(['yes'], TF)).toBe(0)
    expect(matchAnswer(['nope'], TF)).toBe(1)
    expect(matchAnswer(['false'], TF)).toBe(1)
  })
  it('returns null when both polarities appear', () => {
    expect(matchAnswer(['no wait yes'], TF)).toBe(null)
  })
})

describe('matchAnswer — keyword overlap', () => {
  it('matches by distinctive option keywords', () => {
    expect(matchAnswer(['content safety'], OPTIONS)).toBe(0)
    expect(matchAnswer(['the responsible dashboard one'], OPTIONS)).toBe(1)
    expect(matchAnswer(['role based access control'], OPTIONS)).toBe(2)
  })
  it('uses later recognition alternatives when the first fails', () => {
    expect(matchAnswer(['mumble mumble', 'model cards'], OPTIONS)).toBe(3)
  })
  it('returns null on ambiguous or unrelated input', () => {
    expect(matchAnswer(['the azure one'], OPTIONS)).toBe(null)
    expect(matchAnswer(['tell me a joke'], OPTIONS)).toBe(null)
  })
})
