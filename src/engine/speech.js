// SpeechEngine — a page-global singleton wrapping window.speechSynthesis.
// Lives outside React so component remounts (incl. StrictMode double-mount)
// never orphan an in-flight utterance.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null

const IS_CHROME_DESKTOP =
  typeof navigator !== 'undefined' &&
  /chrome/i.test(navigator.userAgent) &&
  !/android|edg|opr/i.test(navigator.userAgent)

// Chrome silently kills utterances longer than ~15s; short segments avoid it.
const MAX_SEGMENT_CHARS = 180

// TTS reads markdown and URLs literally ("asterisk asterisk") — strip them
// before anything is spoken.
export function sanitizeForSpeech(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' code omitted. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, 'a link')
    .replace(/[*_#>~]+/g, ' ')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/[ \t]+/g, ' ')
}

// One utterance per sentence, each carrying the pause to leave AFTER it:
// 300ms between sentences, 600ms after questions and at paragraph ends,
// 120ms for mid-sentence continuations of over-long sentences.
export function segmentText(text) {
  const segments = []
  const paragraphs = sanitizeForSpeech(text).split(/\n{2,}/)
  for (const paragraph of paragraphs) {
    const flat = paragraph.replace(/\s+/g, ' ').trim()
    if (!flat) continue
    const sentences = flat.split(/(?<=[.!?…])\s+/).filter(Boolean)
    sentences.forEach((sentence, sentenceIdx) => {
      const parts = []
      let rest = sentence
      while (rest.length > MAX_SEGMENT_CHARS) {
        let cut = rest.lastIndexOf(', ', MAX_SEGMENT_CHARS)
        if (cut < 40) cut = rest.lastIndexOf(' ', MAX_SEGMENT_CHARS)
        if (cut < 40) cut = MAX_SEGMENT_CHARS
        parts.push(rest.slice(0, cut + 1).trim())
        rest = rest.slice(cut + 1).trim()
      }
      if (rest) parts.push(rest)
      parts.forEach((part, partIdx) => {
        let pause = 120
        if (partIdx === parts.length - 1) {
          const paragraphEnd = sentenceIdx === sentences.length - 1
          const question = /\?\s*$/.test(part)
          pause = paragraphEnd || question ? 600 : 300
        }
        segments.push({ text: part, pause })
      })
    })
  }
  return segments
}

class SpeechEngine {
  constructor() {
    this.status = 'idle' // 'idle' | 'speaking' | 'paused'
    this.segments = []
    this.cursor = 0
    this.currentUtterance = null // held to defeat Chrome's utterance GC bug
    this.cancelling = false
    this.keepAliveTimer = null
    this.listeners = new Set()
    this.voice = null
    this.rate = 1
    this.pitch = 1
    this.gapTimer = null // inter-sentence pause in flight
    this.pausedInGap = false
    // Google Cloud TTS backend (used when configured; browser voices are the
    // fallback for errors or when unset)
    this.googleKey = null
    this.googleVoiceName = null
    this.audio = null
    this.audioUrl = null
    this.cloudQueue = []
    this.cloudIndex = 0
    this.gen = 0 // generation counter — stale async cloud steps bail out
    this.lastText = null
    this.lastId = null
    this.activeId = null
    this.onDone = null
    this.voicesPromise = null

    if (synth) {
      synth.cancel() // clear stuck-paused state from a previous page load
      window.addEventListener('beforeunload', () => synth.cancel())
    }
  }

  get supported() {
    return Boolean(synth)
  }

  subscribe(listener) {
    this.listeners.add(listener)
    listener(this.status)
    return () => this.listeners.delete(listener)
  }

  _setStatus(status) {
    this.status = status
    this.listeners.forEach((l) => l(status))
  }

  loadVoices() {
    if (!synth) return Promise.resolve([])
    if (this.voicesPromise) return this.voicesPromise
    this.voicesPromise = new Promise((resolve) => {
      const existing = synth.getVoices()
      if (existing.length > 0) return resolve(existing)
      let settled = false
      const settle = () => {
        const voices = synth.getVoices()
        if (voices.length > 0 && !settled) {
          settled = true
          clearInterval(poll)
          resolve(voices)
        }
      }
      // Safari sometimes never fires voiceschanged; Chrome fires it late.
      synth.addEventListener('voiceschanged', settle)
      const poll = setInterval(settle, 250)
      setTimeout(() => {
        if (!settled) {
          settled = true
          clearInterval(poll)
          resolve(synth.getVoices())
        }
      }, 3000)
    })
    return this.voicesPromise
  }

  setVoice(voice) {
    this.voice = voice
  }

  setRate(rate) {
    this.rate = rate
  }

  setPitch(pitch) {
    this.pitch = pitch
  }

  configureGoogle({ key, voiceName }) {
    this.googleKey = key || null
    this.googleVoiceName = voiceName || null
  }

  get usingGoogle() {
    return Boolean(this.googleKey && this.googleVoiceName && this.googleVoiceName !== 'browser')
  }

  speak(text, { id, onDone } = {}) {
    if (!synth && !this.usingGoogle) {
      onDone?.(id)
      return
    }
    this.cancel()
    this.cancelling = false
    this.lastText = text
    this.lastId = id ?? null
    this.activeId = id ?? null
    this.onDone = onDone ?? null
    if (this.usingGoogle) {
      const gen = this.gen
      this._speakCloud(text, gen).catch((err) => {
        console.warn('Google TTS failed — falling back to browser voice:', err)
        if (gen === this.gen && synth) this._speakBrowser(text)
        else if (gen === this.gen) this._finish()
      })
    } else {
      this._speakBrowser(text)
    }
  }

  _speakBrowser(text) {
    this.segments = segmentText(text)
    this.cursor = 0
    if (this.segments.length === 0) {
      this._finish()
      return
    }
    this._setStatus('speaking')
    this._startKeepAlive()
    this._speakSegment()
  }

  // ---- Google Cloud TTS playback path ----

  async _speakCloud(text, gen) {
    const { chunkForCloud, synthesizeChunk } = await import('./googleTts.js')
    const chunks = chunkForCloud(sanitizeForSpeech(text))
    if (gen !== this.gen) return
    if (chunks.length === 0) {
      this._finish()
      return
    }
    this.cloudQueue = chunks
    this.cloudIndex = 0
    this._setStatus('speaking')
    while (this.cloudIndex < this.cloudQueue.length) {
      if (gen !== this.gen) return
      const url = await synthesizeChunk({
        key: this.googleKey,
        text: this.cloudQueue[this.cloudIndex],
        voiceName: this.googleVoiceName,
        rate: this.rate,
        pitchSemitones: (this.pitch - 1) * 10,
      })
      if (gen !== this.gen) {
        URL.revokeObjectURL(url)
        return
      }
      await this._playCloudUrl(url, gen)
      if (gen !== this.gen) return
      this.cloudIndex += 1
      if (this.cloudIndex < this.cloudQueue.length) {
        await new Promise((r) => setTimeout(r, 300))
      }
    }
    if (gen === this.gen) this._finish()
  }

  _playCloudUrl(url, gen) {
    return new Promise((resolve, reject) => {
      this.audioUrl = url
      const audio = new Audio(url)
      this.audio = audio
      audio.onended = () => {
        if (this.audioUrl === url) {
          URL.revokeObjectURL(url)
          this.audioUrl = null
        }
        resolve()
      }
      audio.onerror = () => reject(new Error('audio playback failed'))
      audio.play().catch(reject)
      // If cancelled while playing, cancel() pauses the audio; resolve so the
      // loop can observe the generation change and bail.
      const guard = setInterval(() => {
        if (gen !== this.gen) {
          clearInterval(guard)
          resolve()
        }
        if (audio.ended) clearInterval(guard)
      }, 250)
    })
  }

  _speakSegment() {
    const segment = this.segments[this.cursor]
    const utterance = new SpeechSynthesisUtterance(segment.text)
    if (this.voice) utterance.voice = this.voice
    utterance.rate = this.rate
    utterance.pitch = this.pitch
    utterance.onend = () => this._advance(utterance)
    this._armWatchdog(utterance, segment.text)
    utterance.onerror = (e) => {
      // 'interrupted'/'canceled' fire on cancel(); the cancelling flag stops
      // them from advancing the queue. Anything else: skip to next segment.
      if (e.error === 'interrupted' || e.error === 'canceled') {
        if (!this.cancelling) this._advance(utterance)
        return
      }
      this._advance(utterance)
    }
    this.currentUtterance = utterance
    synth.speak(utterance)
  }

  // Some environments (broken TTS services, muted automation profiles) never
  // fire utterance events. If a segment's end doesn't arrive within ~2x its
  // estimated spoken duration, force-advance so the session never hangs.
  _armWatchdog(utterance, segment) {
    this._disarmWatchdog()
    const words = segment.split(/\s+/).length
    const estimatedMs = (words * 400) / this.rate
    this.watchdogTimer = setTimeout(() => {
      if (utterance !== this.currentUtterance || this.status !== 'speaking') return
      this.cancelling = true
      synth.cancel()
      this.cancelling = false
      this._advance(utterance)
    }, estimatedMs * 2 + 4000)
  }

  _disarmWatchdog() {
    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer)
      this.watchdogTimer = null
    }
  }

  _advance(utterance) {
    if (this.cancelling || utterance !== this.currentUtterance) return
    this._disarmWatchdog()
    const finished = this.segments[this.cursor]
    this.cursor += 1
    if (this.cursor < this.segments.length && this.status === 'speaking') {
      // Breathe between sentences — this is what kills the drone.
      this.gapTimer = setTimeout(() => {
        this.gapTimer = null
        if (this.status === 'speaking') this._speakSegment()
      }, finished?.pause ?? 300)
    } else {
      this._finish()
    }
  }

  _finish() {
    const id = this.activeId
    const onDone = this.onDone
    this._reset()
    this._setStatus('idle')
    onDone?.(id)
  }

  _reset() {
    this._stopKeepAlive()
    this._disarmWatchdog()
    if (this.gapTimer) {
      clearTimeout(this.gapTimer)
      this.gapTimer = null
    }
    this.pausedInGap = false
    this.segments = []
    this.cursor = 0
    this.currentUtterance = null
    this.activeId = null
    this.onDone = null
    if (this.audio) {
      this.audio.onended = null
      this.audio.onerror = null
      this.audio.pause()
      this.audio = null
    }
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl)
      this.audioUrl = null
    }
    this.cloudQueue = []
    this.cloudIndex = 0
  }

  pause() {
    if (this.status !== 'speaking') return
    if (this.audio) {
      this.audio.pause()
      this._setStatus('paused')
      return
    }
    if (!synth) return
    if (this.gapTimer) {
      // Paused during an inter-sentence gap — nothing is in the synth queue.
      clearTimeout(this.gapTimer)
      this.gapTimer = null
      this.pausedInGap = true
    } else if (IS_CHROME_DESKTOP) {
      synth.pause()
    } else {
      // Safari/Android resume() is unreliable: stop mid-stream and remember
      // the cursor so resume() can re-speak from the current segment.
      this.cancelling = true
      synth.cancel()
      this.cancelling = false
    }
    this._stopKeepAlive()
    this._setStatus('paused')
  }

  resume() {
    if (this.status !== 'paused') return
    if (this.audio) {
      this.audio.play().catch(() => {})
      this._setStatus('speaking')
      return
    }
    if (!synth) return
    this._setStatus('speaking')
    this._startKeepAlive()
    if (this.pausedInGap) {
      this.pausedInGap = false
      this._speakSegment()
    } else if (IS_CHROME_DESKTOP) {
      synth.resume()
    } else {
      this._speakSegment()
    }
  }

  replayLast() {
    if (this.lastText) {
      this.speak(this.lastText, {
        id: this.lastId ? `${this.lastId}:replay` : null,
        onDone: null,
      })
    }
  }

  cancel() {
    this.gen += 1 // invalidate in-flight cloud synthesis/playback
    if (synth) {
      this.cancelling = true
      synth.cancel()
      this.cancelling = false
    }
    this._reset()
    if (this.status !== 'idle') this._setStatus('idle')
  }

  _startKeepAlive() {
    // Chrome desktop pauses long speech after ~15s; pause/resume resets the
    // timer. The same trick breaks speech on Safari and Android — gate it.
    if (!IS_CHROME_DESKTOP) return
    this._stopKeepAlive()
    this.keepAliveTimer = setInterval(() => {
      // Only nudge while an utterance is actually in flight — pausing an idle
      // synth (e.g. during an inter-sentence gap) can wedge some browsers.
      if (this.status === 'speaking' && synth.speaking && !this.gapTimer) {
        synth.pause()
        synth.resume()
      }
    }, 10000)
  }

  _stopKeepAlive() {
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer)
      this.keepAliveTimer = null
    }
  }
}

export const speech = new SpeechEngine()
