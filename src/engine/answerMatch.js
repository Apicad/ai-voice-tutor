// Pure functions mapping a speech transcript to a multiple-choice option index.
// Priority: letter/ordinal/number → true-false → keyword overlap. Returns null
// when nothing matches unambiguously, so the UI can re-prompt.

const LETTER_WORDS = {
  a: 0, ay: 0, eh: 0,
  b: 1, be: 1, bee: 1,
  c: 2, see: 2, sea: 2, si: 2,
  d: 3, de: 3, dee: 3,
}

const ORDINALS = { first: 0, second: 1, third: 2, fourth: 3 }
const NUMBERS = { one: 0, 1: 0, two: 1, 2: 1, three: 2, 3: 2, four: 3, 4: 3 }

const TRUE_WORDS = new Set(['true', 'yes', 'correct', 'right', 'yeah', 'yep'])
const FALSE_WORDS = new Set(['false', 'no', 'incorrect', 'wrong', 'nope'])

const STOPWORDS = new Set([
  'the', 'a', 'an', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'it',
  'its', "it's", 'that', 'this', 'with', 'as', 'at', 'by', 'be', 'i', 'think',
  'answer', 'option', 'choose', 'pick', 'my', 'would', 'say', 'go', 'am',
  'guess', 'probably', 'maybe', 'letter', 'number', 'azure', 'ai', 'microsoft',
])

export function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokens(text) {
  return normalize(text).split(' ').filter(Boolean)
}

function significantTokens(text) {
  return tokens(text).filter((t) => !STOPWORDS.has(t))
}

// Tiered: letters beat ordinals beat number-words. Number-words are
// pronoun-prone ("the second ONE", "the azure ONE"), so they only count when
// the phrase is short or explicitly qualified ("number three").
function matchLetter(words, optionCount) {
  const QUALIFIERS = ['option', 'letter', 'answer', 'number']
  const qualified = (i) => QUALIFIERS.includes(words[i - 1])
  const short = words.length <= 2

  const collect = (dict, guard) => {
    const found = new Set()
    for (let i = 0; i < words.length; i++) {
      const idx = dict[words[i]]
      if (idx === undefined || idx >= optionCount) continue
      if (guard && !guard(i)) continue
      found.add(idx)
    }
    return found.size === 1 ? [...found][0] : null
  }

  // "a" and its homophones also spell the article — require qualification
  // ("option a") or a bare one-word answer.
  const byLetter = collect(LETTER_WORDS, (i) => {
    const w = words[i]
    if (w === 'a' || w === 'ay' || w === 'eh') return short || qualified(i)
    return true
  })
  if (byLetter !== null) return byLetter

  const byOrdinal = collect(ORDINALS)
  if (byOrdinal !== null) return byOrdinal

  return collect(NUMBERS, (i) => short || qualified(i))
}

function matchTrueFalse(words, options) {
  if (options.length !== 2) return null
  const optionNorms = options.map((o) => normalize(o))
  const trueIdx = optionNorms.indexOf('true')
  const falseIdx = optionNorms.indexOf('false')
  if (trueIdx === -1 || falseIdx === -1) return null
  const saidTrue = words.some((w) => TRUE_WORDS.has(w))
  const saidFalse = words.some((w) => FALSE_WORDS.has(w))
  if (saidTrue && !saidFalse) return trueIdx
  if (saidFalse && !saidTrue) return falseIdx
  return null
}

function matchKeywords(transcript, options) {
  const spoken = new Set(significantTokens(transcript))
  if (spoken.size === 0) return null
  const scores = options.map((option) => {
    const optTokens = significantTokens(option)
    if (optTokens.length === 0) return 0
    const hits = optTokens.filter((t) => spoken.has(t)).length
    return hits / optTokens.length
  })
  const best = Math.max(...scores)
  if (best < 0.5) return null
  const winners = scores.filter((s) => s === best)
  if (winners.length > 1) return null
  return scores.indexOf(best)
}

// alternatives: string[] of recognition alternatives (best first).
// options: the displayed answer options.
export function matchAnswer(alternatives, options) {
  for (const transcript of alternatives) {
    const words = tokens(transcript)
    const byLetter = matchLetter(words, options.length)
    if (byLetter !== null) return byLetter
    const byTF = matchTrueFalse(words, options)
    if (byTF !== null) return byTF
  }
  for (const transcript of alternatives) {
    const byKeywords = matchKeywords(transcript, options)
    if (byKeywords !== null) return byKeywords
  }
  return null
}
