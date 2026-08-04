import React, { useCallback, useState } from 'react'
import { useRecognition } from '../hooks/useRecognition.js'
import { matchAnswer } from '../engine/answerMatch.js'

export default function MicButton({ options, disabled, onMatch }) {
  const [noMatch, setNoMatch] = useState(false)

  const handleFinal = useCallback(
    (alternatives) => {
      const index = matchAnswer(alternatives, options)
      if (index === null) {
        setNoMatch(true)
      } else {
        setNoMatch(false)
        onMatch(index)
      }
    },
    [options, onMatch],
  )

  const { supported, listening, interim, micError, start, stop } = useRecognition({
    onFinal: handleFinal,
  })

  if (!supported) return null

  return (
    <div className="mic-row">
      <button
        className={`btn btn-mic ${listening ? 'btn-mic-live' : ''}`}
        disabled={disabled}
        title={disabled ? 'Wait for the tutor to finish speaking' : 'Answer by voice'}
        onClick={listening ? stop : () => { setNoMatch(false); start() }}
      >
        {listening ? '◉ Listening…' : '🎤 Answer by voice'}
      </button>
      {interim && <span className="mic-interim">“{interim}”</span>}
      {noMatch && <span className="mic-hint">Say A, B, C, or D — or tap an option.</span>}
      {micError && <span className="mic-hint">{micError}</span>}
    </div>
  )
}
