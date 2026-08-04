// The 9 picker entries, matching the course study calendar. `id` is the key
// into data/grounding, data/lessons, and data/quizzes. Mixed review has no
// authored content of its own — it samples across the other eight at runtime.

export const TOPICS = [
  {
    id: 'responsible-ai',
    title: 'Responsible AI principles',
    blurb: 'The six principles and the Azure features supporting each',
    domain: 1,
  },
  {
    id: 'ml-vocab',
    title: 'ML vocabulary',
    blurb: 'Supervised vs unsupervised, classification, regression, clustering, training vs validation',
    domain: 1,
  },
  {
    id: 'workloads',
    title: 'Workload identification',
    blurb: 'Recognizing generative AI, agentic AI, text analysis, speech, vision, information extraction',
    domain: 1,
  },
  {
    id: 'genai-concepts',
    title: 'Generative AI concepts',
    blurb: 'LLMs, tokens, prompts, temperature',
    domain: 1,
  },
  {
    id: 'foundry-portal',
    title: 'Foundry portal and deployment',
    blurb: 'Deploying and testing models in the Microsoft Foundry portal, system prompts',
    domain: 2,
  },
  {
    id: 'foundry-agents',
    title: 'Foundry agents',
    blurb: 'Building and testing agents in Microsoft Foundry',
    domain: 2,
  },
  {
    id: 'foundry-sdk',
    title: 'SDK and Python snippets',
    blurb: 'Reading Foundry SDK Python code',
    domain: 2,
  },
  {
    id: 'foundry-tools',
    title: 'Foundry Tools and Content Understanding',
    blurb: 'Vision, speech, language, and Content Understanding services',
    domain: 2,
  },
  {
    id: 'mixed-review',
    title: 'Mixed review',
    blurb: 'Everything, shuffled — like the real exam',
    domain: 0,
  },
]

export function getTopic(id) {
  return TOPICS.find((t) => t.id === id)
}
