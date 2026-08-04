import React, { useEffect, useState } from 'react'
import { weakSpots, topicAccuracy } from '../state/historyStats.js'

// Full-screen history: every saved session (Sessions tab) and cross-session
// aggregates (Weak spots tab). All data from one /api/sessions fetch.
export default function HistoryPage({ onBack }) {
  const [sessions, setSessions] = useState(null) // null = loading
  const [failed, setFailed] = useState(false)
  const [tab, setTab] = useState('sessions')
  const [openId, setOpenId] = useState(null)
  const [transcriptId, setTranscriptId] = useState(null)

  useEffect(() => {
    let stale = false
    fetch('/api/sessions')
      .then((res) => res.json())
      .then((json) => {
        if (!stale) setSessions(Array.isArray(json.sessions) ? json.sessions : [])
      })
      .catch(() => {
        if (!stale) setFailed(true)
      })
    return () => {
      stale = true
    }
  }, [])

  const spots = sessions ? weakSpots(sessions) : []
  const topics = sessions ? topicAccuracy(sessions) : []

  return (
    <main className="history-page">
      <div className="history-head">
        <h1>History</h1>
        <div className="row-gap">
          <div className="mode-switch" role="radiogroup" aria-label="History tab">
            <button
              role="radio"
              aria-checked={tab === 'sessions'}
              className={tab === 'sessions' ? 'mode-on' : ''}
              onClick={() => setTab('sessions')}
            >
              Sessions
            </button>
            <button
              role="radio"
              aria-checked={tab === 'weak'}
              className={tab === 'weak' ? 'mode-on' : ''}
              onClick={() => setTab('weak')}
            >
              Weak spots
            </button>
          </div>
          <button className="btn btn-quiet" onClick={onBack}>
            ← Back
          </button>
        </div>
      </div>

      {failed && (
        <div className="notice notice-error">
          <p>History unavailable — the dev server isn't serving /api/sessions. Restart it with npm run dev.</p>
        </div>
      )}
      {sessions === null && !failed && <p className="history-empty">Loading…</p>}
      {sessions?.length === 0 && (
        <p className="history-empty">No saved sessions yet — finish a session and it appears here.</p>
      )}

      {tab === 'sessions' && sessions?.length > 0 && (
        <ul className="history-list">
          {sessions.map((s) => (
            <li key={s.id}>
              <button
                className="history-row"
                onClick={() => setOpenId(openId === s.id ? null : s.id)}
                aria-expanded={openId === s.id}
              >
                <span className="history-date">
                  {new Date(s.endedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{' '}
                  {new Date(s.endedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                </span>
                <span className="history-topic">{s.topicTitle}</span>
                <span className="history-mode">
                  {s.mode} · {s.engine}
                  {s.completed ? '' : ' · ended early'}
                </span>
                <span className={`history-score ${s.pct >= 70 ? 'score-good' : 'score-low'}`}>
                  {s.score.correct}/{s.score.total} · {s.pct}%
                </span>
              </button>
              {openId === s.id && (
                <div className="history-detail">
                  {(s.covered ?? []).length > 0 && (
                    <div className="covered-chips">
                      {s.covered.map((c) => (
                        <span key={c} className="chip">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                  <ul className="history-misses">
                    {(s.missed ?? []).length === 0 && <li className="miss-clean">No misses — clean run.</li>}
                    {(s.missed ?? []).map((m, i) => (
                      <li key={i}>
                        <span className="miss-stem">{m.stem}</span>
                        <span className="miss-detail">
                          you said: {m.chosen} · right: {m.correct}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {(s.transcript ?? []).length > 0 && (
                    <button
                      className="btn btn-quiet"
                      onClick={() => setTranscriptId(transcriptId === s.id ? null : s.id)}
                    >
                      {transcriptId === s.id ? 'Hide transcript' : 'Read transcript'}
                    </button>
                  )}
                  {transcriptId === s.id && (
                    <div className="transcript-read">
                      {s.transcript.map((line, i) => (
                        <p key={i} className={line.speaker === 'tutor' ? 'line-tutor' : 'line-you'}>
                          <strong>{line.speaker === 'tutor' ? 'Tutor' : 'You'}:</strong> {line.text}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {tab === 'weak' && sessions?.length > 0 && (
        <div className="weak-spots">
          <h3 className="history-title">Most-missed questions</h3>
          <ul className="history-misses weak-list">
            {spots.length === 0 && <li className="miss-clean">Nothing missed yet — keep it up.</li>}
            {spots.map((w) => (
              <li key={w.stem}>
                <span className="miss-stem">{w.stem}</span>
                <span className="miss-detail">
                  missed {w.count}× · last{' '}
                  {new Date(w.lastMissedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ·
                  right: {w.correct}
                </span>
              </li>
            ))}
          </ul>
          <h3 className="history-title">Accuracy by topic</h3>
          <table className="topic-table">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Sessions</th>
                <th>Avg score</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t) => (
                <tr key={t.topicTitle}>
                  <td>{t.topicTitle}</td>
                  <td>{t.sessions}</td>
                  <td className={t.avgPct >= 70 ? 'score-good' : 'score-low'}>{t.avgPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
