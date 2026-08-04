import responsibleAi from './responsible-ai.js'
import mlVocab from './ml-vocab.js'
import workloads from './workloads.js'
import genaiConcepts from './genai-concepts.js'
import foundryPortal from './foundry-portal.js'
import foundryAgents from './foundry-agents.js'
import foundrySdk from './foundry-sdk.js'
import foundryTools from './foundry-tools.js'

export const QUIZZES = {
  'responsible-ai': responsibleAi,
  'ml-vocab': mlVocab,
  workloads,
  'genai-concepts': genaiConcepts,
  'foundry-portal': foundryPortal,
  'foundry-agents': foundryAgents,
  'foundry-sdk': foundrySdk,
  'foundry-tools': foundryTools,
}

function shuffle(array) {
  const a = [...array]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const TIER_ORDER = ['hard', 'medium', 'easy']

// Hard mode is always on: every deck drains the hard tier first, then medium;
// easy questions only surface once the harder tiers are exhausted.
function byTier(questions) {
  const tiers = TIER_ORDER.map((t) => shuffle(questions.filter((q) => q.difficulty === t)))
  const untagged = shuffle(questions.filter((q) => !TIER_ORDER.includes(q.difficulty)))
  return [...tiers.flat(), ...untagged]
}

// Mixed review: the two hardest per topic, shuffled across topics, so a
// session mirrors the real exam's domain spread at exam-level difficulty.
export function quizDeckFor(topicId) {
  if (topicId === 'mixed-review') {
    const perTopic = Object.values(QUIZZES).map((qs) => byTier(qs).slice(0, 2))
    return shuffle(perTopic.flat())
  }
  return byTier(QUIZZES[topicId] ?? [])
}
