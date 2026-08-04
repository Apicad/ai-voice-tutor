// SpeechRecognition wrapper. Chrome/Edge/Safari expose webkitSpeechRecognition;
// Firefox has neither, so callers must check isRecognitionSupported before
// rendering any mic UI.

const SR =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null

export const isRecognitionSupported = Boolean(SR)

// Creates a one-shot recognizer. Must be called from a user gesture (mic
// button click) the first time, so the permission prompt is allowed.
export function listenOnce({ onInterim, onFinal, onError }) {
  if (!SR) {
    onError?.('unsupported')
    return () => {}
  }
  const recognition = new SR()
  recognition.lang = 'en-US'
  recognition.interimResults = true
  recognition.continuous = false
  recognition.maxAlternatives = 3

  recognition.onresult = (event) => {
    const result = event.results[event.results.length - 1]
    if (result.isFinal) {
      const alternatives = Array.from(result).map((alt) => alt.transcript)
      onFinal?.(alternatives)
    } else {
      onInterim?.(result[0].transcript)
    }
  }
  recognition.onerror = (event) => {
    // not-allowed → mic denied; no-speech → silence; network → Chrome's
    // speech service unreachable (recognition needs internet in Chrome).
    onError?.(event.error)
  }
  recognition.onend = () => {
    onError?.(null) // signals "listening ended" even without a final result
  }

  recognition.start()
  return () => {
    recognition.onresult = null
    recognition.onerror = null
    recognition.onend = null
    recognition.abort()
  }
}
