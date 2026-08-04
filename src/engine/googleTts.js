// Google Cloud Text-to-Speech backend — real neural voices (Chirp3-HD,
// Studio, Neural2) far beyond anything the browser ships. Needs an API key
// from a project with the Cloud Text-to-Speech API enabled.

const API = 'https://texttospeech.googleapis.com/v1'

// Quality ranking for the voice picker: newest/most natural families first.
function voiceRank(name) {
  if (name.includes('Chirp3-HD')) return 100
  if (name.includes('Chirp-HD') || name.includes('Chirp')) return 90
  if (name.includes('Studio')) return 80
  if (name.includes('Neural2')) return 70
  if (name.includes('News')) return 60
  if (name.includes('Wavenet')) return 50
  if (name.includes('Polyglot')) return 40
  return 10 // Standard
}

export async function listGoogleVoices(key) {
  const res = await fetch(`${API}/voices?languageCode=en-US&key=${encodeURIComponent(key)}`)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error?.message ?? `Google TTS voices request failed (${res.status})`)
  }
  const data = await res.json()
  return (data.voices ?? [])
    .filter((v) => v.languageCodes?.some((lc) => lc.startsWith('en')))
    // The API also lists bare aliases ("Achernar") of the en-US-Chirp3-HD-*
    // voices; keep only locale-prefixed names — synthesis derives the
    // languageCode from the name's prefix.
    .filter((v) => /^[a-z]{2,3}-[A-Z]{2}-/.test(v.name))
    .sort((a, b) => voiceRank(b.name) - voiceRank(a.name) || a.name.localeCompare(b.name))
}

// Synthesize one chunk of text to a playable object URL. Chirp voices reject
// the pitch parameter — omit it for them.
export async function synthesizeChunk({ key, text, voiceName, rate, pitchSemitones }) {
  const audioConfig = { audioEncoding: 'MP3', speakingRate: rate }
  if (!voiceName.includes('Chirp')) audioConfig.pitch = pitchSemitones
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  let res
  try {
    res = await fetch(`${API}/text:synthesize?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: voiceName.split('-').slice(0, 2).join('-'), name: voiceName },
        audioConfig,
      }),
    })
  } finally {
    clearTimeout(timeout)
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error?.message ?? `Google TTS synthesis failed (${res.status})`)
  }
  const data = await res.json()
  const bytes = Uint8Array.from(atob(data.audioContent), (c) => c.charCodeAt(0))
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }))
}

// Google's limit is 5000 chars per request; split long text at sentence
// boundaries well under it. Neural voices handle intra-text pauses natively,
// so chunks stay big.
export function chunkForCloud(text, max = 4000) {
  const flat = text.trim()
  if (flat.length <= max) return flat ? [flat] : []
  const sentences = flat.split(/(?<=[.!?…])\s+/)
  const chunks = []
  let current = ''
  for (const sentence of sentences) {
    if (current && current.length + sentence.length + 1 > max) {
      chunks.push(current)
      current = sentence
    } else {
      current = current ? `${current} ${sentence}` : sentence
    }
  }
  if (current) chunks.push(current)
  return chunks
}
