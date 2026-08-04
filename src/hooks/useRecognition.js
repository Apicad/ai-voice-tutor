import { useCallback, useRef, useState } from 'react'
import { listenOnce, isRecognitionSupported } from '../engine/recognition.js'

// Mic state machine for one-shot answers: idle → listening → (result | error).
export function useRecognition({ onFinal }) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [micError, setMicError] = useState(null)
  const stopRef = useRef(null)

  const start = useCallback(() => {
    if (!isRecognitionSupported || listening) return
    setMicError(null)
    setInterim('')
    setListening(true)
    stopRef.current = listenOnce({
      onInterim: setInterim,
      onFinal: (alternatives) => {
        setListening(false)
        setInterim('')
        onFinal(alternatives)
      },
      onError: (err) => {
        setListening(false)
        setInterim('')
        if (err === 'not-allowed') setMicError('Microphone access was denied.')
        else if (err === 'no-speech') setMicError("Didn't catch that — try again.")
        else if (err === 'network') setMicError('Speech service unreachable (Chrome needs internet).')
        else if (err) setMicError(`Mic error: ${err}`)
      },
    })
  }, [listening, onFinal])

  const stop = useCallback(() => {
    stopRef.current?.()
    setListening(false)
    setInterim('')
  }, [])

  return { supported: isRecognitionSupported, listening, interim, micError, start, stop }
}
