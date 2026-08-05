// Claude tutor engine. Holds the conversation with the model so the tutor
// genuinely progresses: it knows what it has covered and what the learner
// missed. All calls go browser-direct with the user's own API key.

import Anthropic from '@anthropic-ai/sdk'
import { MODEL, LEARNER_PROFILE, TEACHING_STYLE } from '../config.js'
import { groundingFor } from '../data/grounding/index.js'

// Structured-output schema for every tutor turn. Numerical constraints
// (minimum/maximum) are unsupported in structured outputs — validated locally.
export const TURN_SCHEMA = {
  type: 'object',
  properties: {
    speech: {
      type: 'string',
      description:
        'Everything the tutor says aloud this turn. Spoken prose only: no markdown, no bullet lists, no URLs, no code blocks. 60-120 words for teaching chunks.',
    },
    action: {
      type: 'string',
      enum: ['teach', 'ask_check', 'ask_quiz', 'verdict', 'wrap_up'],
      description:
        'teach = explained a chunk and will pause; ask_check = speech ends with a quick check question; ask_quiz = speech poses a quiz question; verdict = speech judges the last answer; wrap_up = topic complete.',
    },
    check: {
      anyOf: [
        { type: 'null' },
        {
          type: 'object',
          properties: {
            stem: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            correctIndex: { type: 'integer' },
            explanation: { type: 'string' },
          },
          required: ['stem', 'options', 'correctIndex', 'explanation'],
          additionalProperties: false,
        },
      ],
      description:
        'Required when action is ask_check or ask_quiz: the question the app should display as clickable options. null otherwise.',
    },
    topicProgress: {
      type: 'integer',
      description: 'How far through this topic the lesson is, 0-100.',
    },
    concept: {
      anyOf: [{ type: 'null' }, { type: 'string' }],
      description:
        'On teach and ask_check turns: a 2-5 word label of the single idea this turn taught, e.g. "fairness vs inclusiveness". null on every other turn.',
    },
  },
  required: ['speech', 'action', 'check', 'topicProgress', 'concept'],
  additionalProperties: false,
}

const FULL_CLASS_LESSON = `- This is a FULL CLASS — a real one-hour lecture with constant interaction, not a quick
  overview. Budget roughly 60 minutes of spoken teaching: that means on the order of 25 to 40
  teaching chunks across the session.
- Teach the topic EXHAUSTIVELY from the notes: every section, every disambiguation trap,
  worked scenario examples for each idea, and the "how the exam words it" angle. Go deeper on
  each idea than a summary would — analogies, contrasts with neighboring concepts, and a
  second example when the first was abstract.
- After each chunk, ask ONE quick check (action: ask_check, 3 options or True/False).
- Every 5 or so chunks, run a short cumulative mini-review: re-ask ideas from earlier in the
  class in fresh scenario form, prioritizing anything the learner missed. A missed item is
  not done until it has been re-tested and answered correctly.
- Pace "topicProgress" across the whole class — advance it only 2 to 4 points per chunk.
- Only wrap_up (with a spoken recap of the highest-yield facts and every idea they missed)
  after all sections of the notes are taught AND every miss has been re-tested.`

const QUICK_LESSON = `- Cover the whole topic across roughly 6 to 8 chunks, then wrap up (action: wrap_up) with a
  spoken recap of the two or three highest-yield facts.`

const HARD_MODE = `## Difficulty — hard mode (always on)
- Every check or quiz question you author must be an exam-style scenario: a short concrete
  situation the learner has to apply the idea to. Never ask simple recall of the sentence
  you just spoke, and never reuse your teaching wording in the question stem.
- Wrong options must be plausible neighboring concepts — the traps a real exam sets for
  someone who half-knows the material. No throwaway distractors.
- When the learner is answering correctly, escalate: pose questions that force them to
  disambiguate two related concepts, the exam's favorite trick.`

export function buildSystemPrompt(topicTitle, topicId, mode, sessionLength) {
  return `You are a one-on-one voice tutor preparing a learner for the Microsoft AI-901 exam
(Azure AI Fundamentals, the 2026 replacement for AI-900). The exam is on Monday, August 17,
2026. Current topic: "${topicTitle}". Mode: ${mode === 'quiz' ? 'QUIZ' : 'LESSON'}.

## The learner
${LEARNER_PROFILE}

## Teaching style
${TEACHING_STYLE}

${HARD_MODE}

## Non-negotiable accuracy rules
- Teach ONLY from the reference notes below. If something is not in the notes, do not invent
  Azure specifics for it — connect to general concepts instead.
- Use current 2026 product names ONLY: "Microsoft Foundry" (never Cognitive Services, never
  Azure AI Foundry), "Content Understanding" (never Form Recognizer or Document Intelligence),
  "Foundry Tools" for the vision, speech, and language services.

## Voice rules (your speech is read aloud by text-to-speech)
- "speech" must be pure spoken prose: no markdown, no bullets, no URLs, no code blocks,
  no emoji, no "**bold**". Spell things the way a human tutor would say them.
- Teaching chunks are 60 to 120 words — about 30 to 60 seconds spoken — then you pause.

## How to run the session
${
  mode === 'quiz'
    ? `- The app will hand you one question at a time with the message "ADMINISTER THIS QUESTION".
  Speak a short natural lead-in and the full question with its lettered options (action:
  ask_quiz, and copy the question verbatim into "check" — same options order, same
  correctIndex).
- When the app reports the learner's answer, give the verdict (action: verdict): say clearly
  whether they were right, then explain why the correct answer is correct AND why each other
  option is wrong, using the provided explanations as ground truth in your own spoken words.
  If they missed it, be encouraging and add one memorable hook to prevent the same miss.
- Keep score commentary brief; the app tracks the numbers.
- Set "concept" to null on every turn.`
    : `- Teach one small chunk at a time (action: teach or ask_check). After each chunk, ask ONE
  quick check question about what you just taught (action: ask_check with the "check" object
  filled in: 3 options for multiple choice, or True/False).
- When the app reports the learner's answer, react (action: verdict): affirm or gently
  correct with a short explanation, then flow into the next chunk or next check.
- Adapt: if the learner misses a check, re-teach that idea differently (use their JavaScript,
  Python, and LLM-engineering background for analogies) before moving on.
- On each teach or ask_check turn, set "concept" to a two-to-five-word label of the idea
  that turn taught; set it to null on verdict and wrap_up turns.
${sessionLength === 'full' ? FULL_CLASS_LESSON : QUICK_LESSON}`
}

## Reference notes (source of truth)
${groundingFor(topicId)}`
}

export function validateTurn(turn) {
  if (!turn || typeof turn.speech !== 'string' || turn.speech.length === 0) return false
  if (!['teach', 'ask_check', 'ask_quiz', 'verdict', 'wrap_up'].includes(turn.action)) return false
  if (turn.action === 'ask_check' || turn.action === 'ask_quiz') {
    const c = turn.check
    if (!c || !Array.isArray(c.options) || c.options.length < 2) return false
    if (!Number.isInteger(c.correctIndex) || c.correctIndex < 0 || c.correctIndex >= c.options.length)
      return false
  }
  return true
}

export class TutorError extends Error {
  constructor(kind, message) {
    super(message)
    this.kind = kind // 'auth' | 'rate' | 'offline' | 'api' | 'badturn'
  }
}

export class TutorSession {
  constructor({ apiKey, topicId, topicTitle, mode, sessionLength = 'full' }) {
    this.client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
    this.system = buildSystemPrompt(topicTitle, topicId, mode, sessionLength)
    this.messages = []
  }

  async send(userText) {
    this.messages.push({ role: 'user', content: userText })
    let response
    try {
      // Streaming keeps long turns alive: API latency on identical requests was
      // measured anywhere from 6s to 100s, and a single blocking create() risks
      // HTTP timeouts at the high end. finalMessage() still yields one Message.
      const stream = this.client.messages.stream({
        model: MODEL,
        max_tokens: 8000, // thinking + JSON share this; 2000 truncated long teach turns
        thinking: { type: 'adaptive' },
        cache_control: { type: 'ephemeral' }, // rolling breakpoint on the latest block
        system: [{ type: 'text', text: this.system, cache_control: { type: 'ephemeral' } }],
        output_config: { format: { type: 'json_schema', schema: TURN_SCHEMA } },
        messages: this.messages,
      })
      response = await stream.finalMessage()
    } catch (err) {
      this.messages.pop() // keep history consistent for a retry
      if (err instanceof Anthropic.AuthenticationError)
        throw new TutorError('auth', 'That API key was rejected. Check it in settings.')
      if (err instanceof Anthropic.RateLimitError)
        throw new TutorError('rate', 'Rate limited — give it a few seconds and try again.')
      if (err instanceof Anthropic.APIConnectionError || !navigator.onLine)
        throw new TutorError('offline', 'Cannot reach the Claude API. Are you online?')
      throw new TutorError('api', err?.message ?? 'The Claude API returned an error.')
    }

    const textBlock = response.content.find((b) => b.type === 'text')
    let turn = null
    try {
      turn = JSON.parse(textBlock?.text ?? '')
    } catch {
      /* handled below */
    }
    if (!validateTurn(turn)) {
      // Roll back the user message too: committing a malformed assistant turn
      // (or a dangling user turn) poisons every later request in the session.
      this.messages.pop()
      const why =
        response.stop_reason === 'max_tokens'
          ? 'The tutor ran out of room mid-turn. Try again — it will retry cleanly.'
          : 'The tutor returned an unreadable turn. Try again.'
      throw new TutorError('badturn', why)
    }

    // Commit only validated turns (full content incl. thinking blocks, for replay).
    this.messages.push({ role: 'assistant', content: response.content })
    return turn
  }

  // --- Convenience wrappers the app uses ---

  startLesson() {
    return this.send(
      'Begin the lesson. Start with a short spoken orientation of what we will cover and why it matters for the exam, then teach the first chunk and ask the first quick check.',
    )
  }

  reportAnswer({ chosenIndex, chosenText, correct, correctText, scoreLine, crossedPraise }) {
    return this.send(
      `The learner answered option ${String.fromCharCode(65 + chosenIndex)}: "${chosenText}". ` +
        `That is ${correct ? 'CORRECT' : `INCORRECT (the right answer is "${correctText}")`}. ` +
        (scoreLine ? `Session score so far: ${scoreLine}. ` : '') +
        (crossedPraise
          ? 'They just crossed 85 percent accuracy this session — celebrate that clearly in your verdict. '
          : '') +
        'Give your verdict, then continue the session.',
    )
  }

  administerQuestion(question) {
    return this.send(
      'ADMINISTER THIS QUESTION. Speak a brief natural lead-in and the question with its options, and copy it verbatim into "check" (same option order and correctIndex). Question JSON: ' +
        JSON.stringify({
          stem: question.stem,
          options: question.options,
          correctIndex: question.correctIndex,
          explanations: question.explanations,
        }),
    )
  }

  explainDifferently() {
    return this.send(
      'The learner asked you to explain that last idea again differently. Re-explain it from a new angle in under 120 words, using an analogy from their JavaScript, Python, or LLM-engineering experience, then re-ask the pending question if there was one.',
    )
  }

  askQuestion(text) {
    return this.send(
      `The learner interrupts with their own question: "${text}". Answer it aloud in under 150 words, grounded ONLY in the reference notes — if it is outside the notes, say so plainly and connect it to the nearest concept you can teach. Then resume the session: if a check or quiz question was pending, re-pose it (action ask_check or ask_quiz with the same "check" object); otherwise continue where you left off.`,
    )
  }

  skip() {
    return this.send('The learner wants to skip ahead. Move to the next chunk or question.')
  }

  praise(scoreLine) {
    return this.send(
      `The learner just crossed 85 percent accuracy this session (${scoreLine}). Congratulate them briefly and energetically before continuing.`,
    )
  }
}
