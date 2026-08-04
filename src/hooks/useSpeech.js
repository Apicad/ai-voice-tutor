import { useEffect, useState } from 'react'
import { speech } from '../engine/speech.js'

// Browsers bury their best voices behind a robotic default. Rank by quality
// signals so the picker leads with — and the app defaults to — the most
// natural voice available (Google neural voices in Chrome, Enhanced/Premium
// Siri-grade voices on macOS).
function voiceScore(v) {
  const name = v.name.toLowerCase()
  let score = 0
  if (/premium|enhanced|natural|neural/.test(name)) score += 10
  if (/siri|samantha|ava|allison|zoe|evan|nathan|aria|jenny/.test(name)) score += 4
  if (name.includes('google')) score += 6
  if (!v.localService) score += 2 // network voices usually sound better
  if (v.lang === 'en-US' || v.lang === 'en_US') score += 3
  else if (v.lang.startsWith('en')) score += 1
  // macOS novelty voices — never surface these above real speech voices.
  if (
    /compact|espeak|whisper|bells|bad news|albert|zarvox|bahh|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|wobble|junior|kathy|ralph|fred|grandma|grandpa|rocko|sandy|shelley|eddy|flo/.test(
      name,
    )
  )
    score -= 10
  return score
}

// Thin React binding to the SpeechEngine singleton: exposes live status and
// the quality-ranked voice list (resolved asynchronously per browser quirks).
export function useSpeech() {
  const [status, setStatus] = useState(speech.status)
  const [voices, setVoices] = useState([])

  useEffect(() => speech.subscribe(setStatus), [])

  useEffect(() => {
    let mounted = true
    speech.loadVoices().then((v) => {
      if (!mounted) return
      const english = v.filter((voice) => voice.lang.startsWith('en'))
      english.sort((a, b) => voiceScore(b) - voiceScore(a))
      setVoices(english)
    })
    return () => {
      mounted = false
    }
  }, [])

  return { status, voices, speech }
}
