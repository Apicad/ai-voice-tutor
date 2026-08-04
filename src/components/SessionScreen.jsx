import React, { useEffect, useReducer, useRef, useState } from 'react'
import { sessionReducer, initSession } from '../state/sessionReducer.js'
import { TutorSession } from '../engine/tutor.js'
import { speech } from '../engine/speech.js'
import { useSpeech } from '../hooks/useSpeech.js'
import { buildSessionRecord, postSession } from '../state/sessionRecord.js'
import TutorPanel from './TutorPanel.jsx'
import QuizCard from './QuizCard.jsx'
import ScoreTracker from './ScoreTracker.jsx'
import VoiceBars from './VoiceBars.jsx'
import AskPanel from './AskPanel.jsx'

export default function SessionScreen({ config, apiKey, onExit, onFallback }) {
  const [state, dispatch] = useReducer(sessionReducer, config, initSession)
  const tutorRef = useRef(null)
  const handledRequest = useRef(null)
  const { status: speechStatus } = useSpeech()

  // Save-once guard + status for the done screen. stateRef lets the End
  // button read fresh state without re-binding its handler.
  const savedRef = useRef(false)
  const stateRef = useRef(state)
  stateRef.current = state
  const [saveStatus, setSaveStatus] = useState(null) // null | 'saved' | error string
  const [asking, setAsking] = useState(false)

  const saveSession = async (completed) => {
    const s = stateRef.current
    if (savedRef.current || s.score.total === 0) return { ok: true }
    savedRef.current = true
    const result = await postSession(buildSessionRecord(s, { completed }))
    setSaveStatus(result.ok ? 'saved' : `couldn't save session: ${result.error}`)
    return result
  }

  // Natural completion (wrap_up, quiz deck exhausted, scripted finish).
  useEffect(() => {
    if (state.phase === 'done') saveSession(true)
  }, [state.phase])

  if (config.engine === 'claude' && !tutorRef.current) {
    tutorRef.current = new TutorSession({
      apiKey,
      topicId: config.topicId,
      topicTitle: config.topicTitle,
      mode: config.mode,
      sessionLength: config.length,
    })
  }

  // Speak side effect — one place, keyed on utterId so replays and duplicate
  // renders can't double-drive the FSM.
  useEffect(() => {
    if (state.phase !== 'speaking' || !state.speakText) return
    speech.speak(state.speakText, {
      id: state.utterId,
      onDone: (id) => dispatch({ type: 'SPEAK_DONE', id }),
    })
  }, [state.phase, state.utterId, state.speakText])

  // Claude side effect — issues exactly one API call per claudeRequest object.
  useEffect(() => {
    const req = state.claudeRequest
    if (!req || state.phase !== 'awaiting_claude') return
    if (handledRequest.current === req) return
    handledRequest.current = req

    let stale = false
    const tutor = tutorRef.current
    const run = async () => {
      try {
        let turn
        switch (req.kind) {
          case 'start':
            turn = await tutor.startLesson()
            break
          case 'administer': {
            const question = state.deck[state.questionIndex]
            turn = await tutor.administerQuestion(question)
            break
          }
          case 'answer':
            turn = await tutor.reportAnswer(req)
            break
          case 'explain':
            turn = await tutor.explainDifferently()
            break
          case 'ask':
            turn = await tutor.askQuestion(req.text)
            break
          case 'skip':
            turn = await tutor.skip()
            break
          default:
            turn = await tutor.send('Continue the session from where we left off.')
        }
        if (!stale) dispatch({ type: 'CLAUDE_TURN', turn })
      } catch (err) {
        if (!stale)
          dispatch({
            type: 'CLAUDE_ERROR',
            kind: err.kind ?? 'api',
            message: err.message ?? 'Something went wrong talking to Claude.',
          })
      }
    }
    run()
    return () => {
      stale = true
    }
  }, [state.claudeRequest, state.phase, state.deck, state.questionIndex])

  // Stop speech when leaving the session.
  useEffect(() => () => speech.cancel(), [])

  const thinking = state.phase === 'awaiting_claude'
  const barsState =
    speechStatus === 'speaking' ? 'speaking' : thinking ? 'thinking' : 'idle'

  const end = async () => {
    speech.cancel()
    const save = saveSession(false)
    dispatch({ type: 'END' })
    const result = await Promise.race([
      save,
      new Promise((resolve) =>
        setTimeout(
          () => resolve({ ok: false, error: 'save not confirmed — is the dev server still running?' }),
          2000,
        ),
      ),
    ])
    onExit(result)
  }

  const fallback = async () => {
    const save = saveSession(false)
    await Promise.race([save, new Promise((resolve) => setTimeout(resolve, 1200))])
    onFallback()
  }

  return (
    <div className="session">
      <div className="session-head">
        <div className="session-title">
          <VoiceBars state={barsState} />
          <div>
            <h2>{config.topicTitle}</h2>
            <span className="session-sub">
              {config.mode === 'quiz' ? 'Quiz' : 'Lesson'} ·{' '}
              {config.engine === 'claude' ? 'Claude tutor' : 'Scripted tutor'}
              {thinking && ' · thinking…'}
            </span>
          </div>
        </div>
        <div className="session-meta">
          {(config.mode === 'quiz' || state.score.total > 0) && (
            <ScoreTracker score={state.score} />
          )}
          {config.mode === 'lesson' && (
            <div className="progress" title={`${state.progress}% through the class`}>
              <div className="progress-fill" style={{ width: `${state.progress}%` }} />
            </div>
          )}
        </div>
      </div>

      <TutorPanel transcript={state.transcript} speechStatus={speechStatus} thinking={thinking} />

      {state.phase === 'awaiting_answer' && state.pendingCheck && (
        <QuizCard
          check={state.pendingCheck}
          speechStatus={speechStatus}
          onAnswer={(index, via) => dispatch({ type: 'ANSWER', index, via })}
        />
      )}

      {state.phase === 'error' && (
        <div className="notice notice-error">
          <p>{state.error.message}</p>
          <div className="row-gap">
            <button className="btn" onClick={() => dispatch({ type: 'RETRY_CLAUDE' })}>
              Try again
            </button>
            <button className="btn btn-quiet" onClick={fallback}>
              Continue with scripted tutor
            </button>
          </div>
        </div>
      )}

      {state.phase === 'done' && (
        <div className="notice notice-done">
          <p>
            Session complete.
            {state.score.total > 0 &&
              ` Score: ${state.score.correct} of ${state.score.total} (${Math.round(
                (state.score.correct / state.score.total) * 100,
              )}%).`}
          </p>
          {saveStatus && (
            <p className="save-status">
              {saveStatus === 'saved' ? 'session saved ✓' : saveStatus}
            </p>
          )}
          <button className="btn" onClick={() => onExit()}>
            Back to topics
          </button>
        </div>
      )}

      {asking && state.phase !== 'done' && (
        <AskPanel
          disabled={thinking}
          onSubmit={(text) => {
            if (thinking) return
            speech.cancel()
            setAsking(false)
            dispatch({ type: 'ASK', text })
          }}
          onCancel={() => setAsking(false)}
        />
      )}

      <div className="session-actions">
        <button className="btn btn-quiet" onClick={() => speech.replayLast()}>
          Repeat
        </button>
        {config.engine === 'claude' && state.phase !== 'done' && (
          <button
            className="btn btn-quiet"
            disabled={thinking}
            onClick={() => dispatch({ type: 'EXPLAIN_AGAIN' })}
          >
            Explain differently
          </button>
        )}
        {config.engine === 'claude' && state.phase !== 'done' && (
          <button
            className="btn btn-quiet"
            disabled={thinking || asking}
            onClick={() => setAsking(true)}
          >
            Ask
          </button>
        )}
        {state.phase !== 'done' && (
          <button className="btn btn-quiet" disabled={thinking} onClick={() => dispatch({ type: 'SKIP' })}>
            Skip
          </button>
        )}
        <button className="btn btn-quiet btn-end" onClick={end}>
          End session
        </button>
      </div>
    </div>
  )
}
