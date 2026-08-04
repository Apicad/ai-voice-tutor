import responsibleAi from './responsible-ai.js'
import mlVocab from './ml-vocab.js'
import workloads from './workloads.js'
import genaiConcepts from './genai-concepts.js'
import foundryPortal from './foundry-portal.js'
import foundryAgents from './foundry-agents.js'
import foundrySdk from './foundry-sdk.js'
import foundryTools from './foundry-tools.js'

export const GROUNDING = {
  'responsible-ai': responsibleAi,
  'ml-vocab': mlVocab,
  workloads,
  'genai-concepts': genaiConcepts,
  'foundry-portal': foundryPortal,
  'foundry-agents': foundryAgents,
  'foundry-sdk': foundrySdk,
  'foundry-tools': foundryTools,
}

// Mixed review gets a condensed union: every topic's traps section matters,
// but the full concatenation would bloat the prompt. Send everything — the
// system prompt is cached, so the cost is paid once per session.
export function groundingFor(topicId) {
  if (topicId === 'mixed-review') {
    return Object.values(GROUNDING).join('\n\n---\n\n')
  }
  return GROUNDING[topicId] ?? ''
}
