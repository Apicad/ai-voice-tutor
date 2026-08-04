import React, { useEffect, useRef, useState } from 'react'
import { useRecognition } from '../hooks/useRecognition.js'

// Free-form question input: mic-first (auto-starts on open — the opening
// click is the user gesture), typed fallback always available.
export default function AskPanel({ onSubmit, onCancel, disabled = false }) {
  const [text, setText] = useState('')
  const inputRef = useRef(null)
  const { supported, listening, interim, micError, start, stop } = useRecognition({
    onFinal: (alternatives) => setText(alternatives[0] ?? ''),
  })

  useEffect(() => {
    if (supported) start()
    else inputRef.current?.focus()
    return stop
    // mount-only: start listening once when the panel opens
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    if (disabled) return
    const q = text.trim()
    if (q) onSubmit(q)
  }

  return (
    <div className="ask-panel">
      <div className="ask-row">
        <input
          ref={inputRef}
          className="ask-input"
          placeholder={listening ? 'Listening — ask your question…' : 'Type your question…'}
          value={listening && interim ? interim : text}
          onChange={(e) => {
            setText(e.target.value)
            if (listening) stop()
          }}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        {supported && (
          <button className="btn btn-quiet" onClick={listening ? stop : start}>
            {listening ? '◉ Stop mic' : '🎤 Mic'}
          </button>
        )}
      </div>
      {micError && <p className="ask-mic-error">{micError}</p>}
      <div className="row-gap">
        <button className="btn" disabled={!text.trim() || disabled} onClick={submit}>
          {disabled ? 'Tutor is thinking…' : 'Ask the tutor'}
        </button>
        <button className="btn btn-quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}
