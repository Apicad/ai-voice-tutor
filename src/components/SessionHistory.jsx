import React, { useEffect, useState } from 'react'

// Past-session results from /api/sessions. The section always renders with
// empty or error states when there is no history or the endpoint is unavailable.
export default function SessionHistory() {
  const [sessions, setSessions] = useState([])
  const [openId, setOpenId] = useState(null)
  const [fetchState, setFetchState] = useState('loading')

  useEffect(() => {
    let stale = false
    fetch('/api/sessions')
      .then((res) => res.json())
      .then((json) => {
        if (stale) return
        setSessions(Array.isArray(json.sessions) ? json.sessions.slice(0, 10) : [])
        setFetchState('ok')
      })
      .catch(() => {
        if (!stale) setFetchState('error')
      })
    return () => {
      stale = true
    }
  }, [])

  return (
    <section className="history">
      <h3 className="history-title">Past sessions</h3>
      {fetchState === 'error' && (
        <p className="history-empty">
          History unavailable — the dev server isn't serving /api/sessions. Restart it with npm run dev.
        </p>
      )}
      {fetchState === 'ok' && sessions.length === 0 && (
        <p className="history-empty">No saved sessions yet — finish a session and it appears here.</p>
      )}
      {sessions.length > 0 && (
        <ul className="history-list">
          {sessions.map((s) => (
            <li key={s.id}>
              <button
                className="history-row"
                onClick={() => setOpenId(openId === s.id ? null : s.id)}
                aria-expanded={openId === s.id}
              >
                <span className="history-date">
                  {new Date(s.endedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <span className="history-topic">{s.topicTitle}</span>
                <span className="history-mode">
                  {s.mode}
                  {s.completed ? '' : ' · ended early'}
                </span>
                <span className={`history-score ${s.pct >= 70 ? 'score-good' : 'score-low'}`}>
                  {s.score.correct}/{s.score.total} · {s.pct}%
                </span>
              </button>
              {openId === s.id && (
                <ul className="history-misses">
                  {s.missed.length === 0 && <li className="miss-clean">No misses — clean run.</li>}
                  {s.missed.map((m, i) => (
                    <li key={i}>
                      <span className="miss-stem">{m.stem}</span>
                      <span className="miss-detail">
                        you said: {m.chosen} · right: {m.correct}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
