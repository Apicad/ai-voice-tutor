import { useEffect, useState } from 'react'
import { listGoogleVoices } from '../engine/googleTts.js'

// Fetches (and quality-ranks) the Google Cloud TTS voice list when a key is
// present. An invalid key or disabled API surfaces as `error`.
export function useGoogleVoices(key) {
  const [voices, setVoices] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!key) {
      setVoices([])
      setError(null)
      return
    }
    let stale = false
    listGoogleVoices(key)
      .then((list) => {
        if (!stale) {
          setVoices(list)
          setError(null)
        }
      })
      .catch((err) => {
        if (!stale) {
          setVoices([])
          setError(err.message)
        }
      })
    return () => {
      stale = true
    }
  }, [key])

  return { voices, error }
}
