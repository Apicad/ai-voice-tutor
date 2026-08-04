// Session FSM. One reducer drives both engines:
//   claude:   awaiting_claude → speaking → (awaiting_answer) → awaiting_claude …
//   scripted: speaking → awaiting_answer → speaking(feedback) → next …
// The component layer performs the side effects (speech + API calls) keyed on
// (phase, utterId, claudeRequest) and reports back via SPEAK_DONE / CLAUDE_TURN.

import { PRAISE_THRESHOLD, PRAISE_MIN_ANSWERS } from '../config.js'
import { lessonFor } from '../data/lessons/index.js'
import { quizDeckFor } from '../data/quizzes/index.js'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

function speakOptions(options) {
  return options.map((o, i) => `${LETTERS[i]}: ${o}.`).join(' ')
}

function tutorSays(state, text) {
  return [...state.transcript, { speaker: 'tutor', text, ts: Date.now() }]
}

function userSays(state, text) {
  return [...state.transcript, { speaker: 'you', text, ts: Date.now() }]
}

function addCovered(covered, label) {
  return typeof label === 'string' && label.trim() && !covered.includes(label)
    ? [...covered, label]
    : covered
}

export function initSession({ mode, topicId, topicTitle, engine, length = 'full' }) {
  // A scripted full-class lesson flows: taught chunks → whole quiz deck →
  // redemption round on everything missed.
  const scriptedFullLesson = engine === 'scripted' && mode === 'lesson' && length === 'full'
  const base = {
    mode, // 'lesson' | 'quiz'
    topicId,
    topicTitle,
    engine, // 'claude' | 'scripted'
    length, // 'quick' | 'full'
    phase: 'idle', // 'idle'|'awaiting_claude'|'speaking'|'awaiting_answer'|'done'|'error'
    utterId: 0,
    speakText: null,
    afterSpeak: null, // scripted-only: what SPEAK_DONE should do next
    pendingCheck: null,
    claudeRequest: null,
    lesson: engine === 'scripted' && mode === 'lesson' ? lessonFor(topicId) : null,
    chunkIndex: 0,
    stage: mode === 'quiz' ? 'quiz' : 'lesson', // scripted full class advances lesson → quiz → redemption
    deck: mode === 'quiz' || scriptedFullLesson ? quizDeckFor(topicId) : [],
    questionIndex: 0,
    missed: [],
    score: { correct: 0, total: 0 },
    praised: false,
    progress: 0,
    transcript: [],
    covered: [],
    startedAt: Date.now(),
    missLog: [],
    error: null,
  }
  return start(base)
}

function start(state) {
  if (state.engine === 'claude') {
    return {
      ...state,
      phase: 'awaiting_claude',
      claudeRequest:
        state.mode === 'quiz' ? { kind: 'administer' } : { kind: 'start' },
    }
  }
  return state.mode === 'quiz' ? scriptedNextQuestion(state) : scriptedSpeakChunk(state)
}

// ---------- scripted engine helpers ----------

// In a full class, taught chunks are the first half of progress; the quiz and
// redemption rounds are the second half.
function lessonProgress(state) {
  const share = state.chunkIndex / state.lesson.chunks.length
  const isFullClass = state.length === 'full' && state.deck.length > 0
  return Math.round(share * (isFullClass ? 50 : 100))
}

function quizProgress(state) {
  const share = state.deck.length ? state.questionIndex / state.deck.length : 1
  const startedAt = state.mode === 'lesson' ? 50 : 0
  return Math.round(startedAt + share * (100 - startedAt))
}

// After the taught portion of a scripted full class, bridge into the quiz.
function scriptedEnterQuiz(state) {
  const text = `That's the teaching portion of class. Now let's lock it in the way the exam will test it — a full round of scenario questions. Miss one and we'll circle back to it before the bell.`
  return {
    ...state,
    stage: 'quiz',
    questionIndex: 0,
    phase: 'speaking',
    utterId: state.utterId + 1,
    speakText: text,
    afterSpeak: 'next_question',
    transcript: tutorSays(state, text),
  }
}

function scriptedLessonComplete(state) {
  // Quick lesson ends here; full class rolls into the quiz deck.
  if (state.length === 'full' && state.deck.length > 0) return scriptedEnterQuiz(state)
  return { ...state, phase: 'done', progress: 100 }
}

function scriptedSpeakChunk(state) {
  const chunk = state.lesson?.chunks[state.chunkIndex]
  if (!chunk) return { ...state, phase: 'done', speakText: null }
  const text = chunk.script
  return {
    ...state,
    phase: 'speaking',
    utterId: state.utterId + 1,
    speakText: text,
    afterSpeak: 'chunk_done',
    progress: lessonProgress(state),
    transcript: tutorSays(state, text),
    covered: addCovered(state.covered, chunk.title),
  }
}

function scriptedSpeakCheck(state) {
  const chunk = state.lesson.chunks[state.chunkIndex]
  const check = chunk.check
  const text = `Quick check. ${check.stem} ${speakOptions(check.options)}`
  return {
    ...state,
    phase: 'speaking',
    utterId: state.utterId + 1,
    speakText: text,
    afterSpeak: 'await_answer',
    pendingCheck: { ...check, kind: 'check' },
    transcript: tutorSays(state, text),
  }
}

function scriptedNextQuestion(state) {
  const question = state.deck[state.questionIndex]
  if (!question) {
    // Full class: one redemption round on everything missed before we finish.
    if (state.length === 'full' && state.missed.length > 0 && state.stage !== 'redemption') {
      const text = `Almost done — but a real teacher never lets a miss slide. Let's re-run the ${state.missed.length === 1 ? 'one question' : `${state.missed.length} questions`} you missed.`
      return {
        ...state,
        stage: 'redemption',
        deck: state.missed,
        missed: [],
        questionIndex: 0,
        phase: 'speaking',
        utterId: state.utterId + 1,
        speakText: text,
        afterSpeak: 'next_question',
        transcript: tutorSays(state, text),
      }
    }
    const { correct, total } = state.score
    const pct = total ? Math.round((correct / total) * 100) : 0
    const text = `That's the end of ${state.mode === 'lesson' ? 'class' : 'the quiz'}. You scored ${correct} out of ${total} — ${pct} percent. ${
      pct >= 85 ? 'Outstanding — you are in great shape for exam day.' : 'Every miss you just made is a point you will win on exam day. Let’s review those areas again soon.'
    }`
    return {
      ...state,
      phase: 'speaking',
      utterId: state.utterId + 1,
      speakText: text,
      afterSpeak: 'finish',
      progress: 100,
      transcript: tutorSays(state, text),
    }
  }
  const lead = state.stage === 'redemption' ? 'Redemption round. ' : ''
  const number = state.questionIndex + 1
  const text = `${lead}Question ${number}. ${question.stem} ${speakOptions(question.options)}`
  return {
    ...state,
    phase: 'speaking',
    utterId: state.utterId + 1,
    speakText: text,
    afterSpeak: 'await_answer',
    pendingCheck: { ...question, kind: 'quiz' },
    progress: quizProgress(state),
    transcript: tutorSays(state, text),
  }
}

function applyScore(state, correct) {
  const score = {
    correct: state.score.correct + (correct ? 1 : 0),
    total: state.score.total + 1,
  }
  const crossedPraise =
    !state.praised &&
    score.total >= PRAISE_MIN_ANSWERS &&
    score.correct / score.total >= PRAISE_THRESHOLD
  return { score, crossedPraise }
}

function scriptedVerdict(state, chosenIndex) {
  const check = state.pendingCheck
  const correct = chosenIndex === check.correctIndex
  const { score, crossedPraise } = applyScore(state, correct)
  const praised = state.praised || crossedPraise

  let text
  if (check.kind === 'quiz') {
    // Correct answer's reasoning first (dropping its "Correct." prefix so it
    // doesn't stutter after the verdict), then each distractor by letter.
    const why = check.explanations[check.correctIndex].replace(/^Correct\.\s*/, '')
    const others = check.explanations
      .map((e, i) => ({ e, i }))
      .filter(({ i }) => i !== check.correctIndex)
      .map(({ e, i }) => `Option ${LETTERS[i]}: ${e}`)
      .join(' ')
    text = `${correct ? `Correct — it's ${LETTERS[check.correctIndex]}.` : `Not this time — the answer is ${LETTERS[check.correctIndex]}, ${check.options[check.correctIndex]}.`} ${why} ${others}`
  } else {
    text = correct
      ? `Exactly right. ${check.explanation}`
      : `Not quite — the answer is ${check.options[check.correctIndex]}. ${check.explanation}`
  }
  if (crossedPraise) {
    const pct = Math.round((score.correct / score.total) * 100)
    text += ` And by the way — you just crossed ${pct} percent this session. That's above the 85 percent bar. Keep this up and exam day is yours.`
  }

  const advance = check.kind === 'quiz' ? 'next_question' : 'chunk_advance'
  // Track quiz misses so a full class can re-drill them in the redemption round.
  const missed =
    !correct && check.kind === 'quiz'
      ? [...state.missed, state.deck[state.questionIndex]]
      : state.missed
  return {
    ...state,
    phase: 'speaking',
    utterId: state.utterId + 1,
    speakText: text,
    afterSpeak: advance,
    pendingCheck: null,
    score,
    praised,
    missed,
    transcript: tutorSays(state, text),
  }
}

// ---------- reducer ----------

export function sessionReducer(state, action) {
  switch (action.type) {
    case 'SPEAK_DONE': {
      if (action.id !== state.utterId || state.phase !== 'speaking') return state
      if (state.engine === 'claude') {
        if (state.pendingCheck) return { ...state, phase: 'awaiting_answer' }
        if (state.lastAction === 'wrap_up') return { ...state, phase: 'done', progress: 100 }
        if (state.mode === 'quiz') {
          // verdict finished → next authored question (or finish)
          if (state.questionIndex >= state.deck.length) {
            return { ...state, phase: 'done', progress: 100 }
          }
          return { ...state, phase: 'awaiting_claude', claudeRequest: { kind: 'administer' } }
        }
        // lesson: teach/verdict chunk with no check → ask Claude to continue
        return { ...state, phase: 'awaiting_claude', claudeRequest: { kind: 'continue' } }
      }
      // scripted
      switch (state.afterSpeak) {
        case 'chunk_done':
          return scriptedSpeakCheck(state)
        case 'await_answer':
          return { ...state, phase: 'awaiting_answer' }
        case 'chunk_advance': {
          const next = { ...state, chunkIndex: state.chunkIndex + 1 }
          return next.chunkIndex < state.lesson.chunks.length
            ? scriptedSpeakChunk(next)
            : scriptedLessonComplete(next)
        }
        case 'next_question':
          return scriptedNextQuestion({ ...state, questionIndex: state.questionIndex + 1 })
        case 'finish':
          return { ...state, phase: 'done' }
        default:
          return { ...state, phase: 'idle' }
      }
    }

    case 'ANSWER': {
      if (state.phase !== 'awaiting_answer' || !state.pendingCheck) return state
      const check = state.pendingCheck
      const chosenIndex = action.index
      const chosenText = check.options[chosenIndex]
      const correct = chosenIndex === check.correctIndex
      // Session-long miss record for the saved session log — unlike `missed`,
      // which the scripted redemption round consumes and resets.
      const missLog = correct
        ? state.missLog
        : [
            ...state.missLog,
            { stem: check.stem, chosen: chosenText, correct: check.options[check.correctIndex] },
          ]
      const withUser = {
        ...state,
        missLog,
        transcript: userSays(state, `${LETTERS[chosenIndex]}: ${chosenText}`),
      }
      if (state.engine === 'scripted') return scriptedVerdict(withUser, chosenIndex)
      const { score, crossedPraise } = applyScore(state, correct)
      const isQuiz = check.kind === 'quiz' || state.mode === 'quiz'
      return {
        ...withUser,
        phase: 'awaiting_claude',
        pendingCheck: null,
        score,
        praised: state.praised || crossedPraise,
        questionIndex: isQuiz ? state.questionIndex + 1 : state.questionIndex,
        claudeRequest: {
          kind: 'answer',
          chosenIndex,
          chosenText,
          correct,
          correctText: check.options[check.correctIndex],
          crossedPraise,
          scoreLine: `${score.correct} of ${score.total}`,
        },
      }
    }

    case 'CLAUDE_TURN': {
      const turn = action.turn
      const hasCheck = turn.action === 'ask_check' || turn.action === 'ask_quiz'
      return {
        ...state,
        phase: 'speaking',
        utterId: state.utterId + 1,
        speakText: turn.speech,
        claudeRequest: null,
        lastAction: turn.action,
        pendingCheck: hasCheck
          ? { ...turn.check, kind: turn.action === 'ask_quiz' ? 'quiz' : 'check' }
          : null,
        progress: Number.isInteger(turn.topicProgress)
          ? Math.max(0, Math.min(100, turn.topicProgress))
          : state.progress,
        transcript: tutorSays(state, turn.speech),
        covered: addCovered(state.covered, turn.concept),
        error: null,
      }
    }

    case 'CLAUDE_ERROR':
      return {
        ...state,
        phase: 'error',
        claudeRequest: null,
        error: { kind: action.kind, message: action.message },
      }

    case 'RETRY_CLAUDE':
      return {
        ...state,
        phase: 'awaiting_claude',
        error: null,
        claudeRequest: state.mode === 'quiz' && !state.pendingCheck
          ? { kind: 'administer' }
          : { kind: 'continue' },
      }

    case 'EXPLAIN_AGAIN':
      if (state.engine !== 'claude' || state.phase === 'awaiting_claude') return state
      return { ...state, phase: 'awaiting_claude', claudeRequest: { kind: 'explain' } }

    case 'ASK': {
      if (state.engine !== 'claude' || state.phase === 'awaiting_claude') return state
      const text = (action.text ?? '').trim()
      if (!text) return state
      // pendingCheck is deliberately kept: the prompt tells Claude to re-pose
      // the open question after answering, and its CLAUDE_TURN restores it.
      return {
        ...state,
        phase: 'awaiting_claude',
        transcript: userSays(state, `Question: ${text}`),
        claudeRequest: { kind: 'ask', text },
      }
    }

    case 'SKIP': {
      if (state.phase === 'awaiting_claude') return state
      if (state.engine === 'claude') {
        const isQuiz = state.mode === 'quiz'
        return {
          ...state,
          pendingCheck: null,
          phase: 'awaiting_claude',
          questionIndex: isQuiz && state.pendingCheck ? state.questionIndex + 1 : state.questionIndex,
          claudeRequest: isQuiz ? { kind: 'administer' } : { kind: 'skip' },
        }
      }
      if (state.stage !== 'lesson') {
        return scriptedNextQuestion({
          ...state,
          pendingCheck: null,
          questionIndex: state.questionIndex + 1,
        })
      }
      const next = { ...state, pendingCheck: null, chunkIndex: state.chunkIndex + 1 }
      return next.chunkIndex < state.lesson.chunks.length
        ? scriptedSpeakChunk(next)
        : scriptedLessonComplete(next)
    }

    case 'END':
      return { ...state, phase: 'done', speakText: null, claudeRequest: null }

    default:
      return state
  }
}
