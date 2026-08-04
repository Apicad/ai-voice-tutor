import React, { useEffect, useRef } from 'react'
import { speech } from '../engine/speech.js'

export default function TutorPanel({ transcript, speechStatus, thinking }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [transcript, thinking])

  return (
    <div className="tutor-panel">
      <div className="transcript" ref={scrollRef}>
        {transcript.length === 0 && !thinking && (
          <p className="transcript-empty">Your tutor will start talking in a moment…</p>
        )}
        {transcript.map((entry, i) => (
          <div key={i} className={`bubble bubble-${entry.speaker === 'you' ? 'you' : 'tutor'}`}>
            <span className="bubble-who">{entry.speaker === 'you' ? 'You' : 'Tutor'}</span>
            <p>{entry.text}</p>
          </div>
        ))}
        {thinking && (
          <div className="bubble bubble-tutor bubble-thinking">
            <span className="bubble-who">Tutor</span>
            <p className="thinking-dots">
              <span>·</span>
              <span>·</span>
              <span>·</span>
            </p>
          </div>
        )}
      </div>
      <div className="speech-controls">
        {speechStatus === 'speaking' ? (
          <button className="btn" onClick={() => speech.pause()}>
            ❚❚ Pause
          </button>
        ) : speechStatus === 'paused' ? (
          <button className="btn" onClick={() => speech.resume()}>
            ▶ Resume
          </button>
        ) : (
          <button className="btn btn-quiet" onClick={() => speech.replayLast()}>
            ↻ Replay
          </button>
        )}
      </div>
    </div>
  )
}
