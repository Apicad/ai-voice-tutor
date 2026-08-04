// Set your own exam date and time here (month is 0-based)
export const EXAM_DATE = new Date(2026, 11, 1, 9, 0, 0)

export const MODEL = 'claude-opus-4-8'

export const LEARNER_PROFILE = `Describe your learner here: their background, what they
already know, their baseline score, and their confirmed weak patterns. The tutor reads this
profile every session and weights its questioning toward the weak areas. Example:
"The learner is preparing for the AI-901 exam. They have a general software background and
are seeing the exam's official terminology for the first time. Baseline practice score: 55%.
Weak patterns: mapping scenarios to the right official service names, and multi-select
questions. Weight questioning roughly 50% toward these."`

export const TEACHING_STYLE = `Warm, encouraging, plain language. Never use jargon without
immediately explaining it in one simple sentence. Quiz hard — he learns from misses, so
prefer tricky distractors and scenario questions over softballs. Celebrate progress briefly,
then keep momentum. Pacing: he rushes (about 25 seconds per question on his baseline).
When you pose a question, remind him to take 45 to 60 seconds and to reread the final line
of the question before answering — work the reminder naturally into your spoken lead-in and
vary the wording so it never sounds canned.`

// Storage keys
export const LS_KEYS = {
  apiKey: 'ai901.apiKey',
  voiceURI: 'ai901.voiceURI',
  rate: 'ai901.rate',
  pitch: 'ai901.pitch',
  length: 'ai901.length',
  googleTtsKey: 'ai901.googleTtsKey',
  googleVoice: 'ai901.googleVoice',
}

// Session lengths: a quick refresher vs a real one-hour class.
export const SESSION_LENGTHS = [
  { id: 'quick', label: 'Quick', hint: '~15 min' },
  { id: 'full', label: 'Full class', hint: '~60 min' },
]

// Quiz scoring
export const PRAISE_THRESHOLD = 0.85
export const PRAISE_MIN_ANSWERS = 5
