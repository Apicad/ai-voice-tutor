import responsibleAi from './responsible-ai.js'
import mlVocab from './ml-vocab.js'
import workloads from './workloads.js'
import genaiConcepts from './genai-concepts.js'
import foundryPortal from './foundry-portal.js'
import foundryAgents from './foundry-agents.js'
import foundrySdk from './foundry-sdk.js'
import foundryTools from './foundry-tools.js'

export const LESSONS = {
  'responsible-ai': responsibleAi,
  'ml-vocab': mlVocab,
  workloads,
  'genai-concepts': genaiConcepts,
  'foundry-portal': foundryPortal,
  'foundry-agents': foundryAgents,
  'foundry-sdk': foundrySdk,
  'foundry-tools': foundryTools,
}

export function lessonFor(topicId) {
  return LESSONS[topicId] ?? null
}
