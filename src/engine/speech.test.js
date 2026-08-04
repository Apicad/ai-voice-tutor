import { describe, it, expect } from 'vitest'
import { segmentText, sanitizeForSpeech } from './speech.js'

describe('sanitizeForSpeech', () => {
  it('strips markdown emphasis, backticks, and headings', () => {
    expect(sanitizeForSpeech('**Fairness** means `equal` outcomes. # Heading')).not.toMatch(
      /[*`#]/,
    )
  })
  it('replaces URLs and unwraps links', () => {
    const out = sanitizeForSpeech('See [the docs](https://example.com) or https://a.b/c now')
    expect(out).toContain('the docs')
    expect(out).not.toContain('https://')
  })
})

describe('segmentText — one utterance per sentence, with pauses', () => {
  it('splits sentences and assigns a 300ms pause between them', () => {
    const segments = segmentText('First idea here. Second idea here. Third one ends.')
    expect(segments.length).toBe(3)
    expect(segments[0].pause).toBe(300)
    expect(segments[1].pause).toBe(300)
  })
  it('pauses 600ms after questions', () => {
    const segments = segmentText('Do you remember the six principles? Good.')
    expect(segments[0].pause).toBe(600)
  })
  it('pauses 600ms at paragraph ends', () => {
    const segments = segmentText('Paragraph one ends now.\n\nParagraph two starts.')
    expect(segments[0].pause).toBe(600)
  })
  it('splits an over-long sentence with brief continuation pauses', () => {
    const long =
      'This is a very long sentence that keeps going with clause after clause, ' +
      'adding more and more detail about Microsoft Foundry deployments, model catalogs, ' +
      'system prompts, playgrounds, endpoints, and keys, well past the segment limit for a single utterance.'
    const segments = segmentText(long)
    expect(segments.length).toBeGreaterThan(1)
    expect(segments[0].pause).toBe(120)
    expect(segments[segments.length - 1].pause).toBe(600)
  })
})
