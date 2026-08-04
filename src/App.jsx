import React, { useEffect, useMemo, useState } from 'react'
import { LS_KEYS, SESSION_LENGTHS } from './config.js'
import { getTopic } from './data/topics.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useSpeech } from './hooks/useSpeech.js'
import { useGoogleVoices } from './hooks/useGoogleVoices.js'
import Countdown from './components/Countdown.jsx'
import TopicPicker from './components/TopicPicker.jsx'
import ModeSwitch from './components/ModeSwitch.jsx'
import VoiceSettings from './components/VoiceSettings.jsx'
import ApiKeySettings from './components/ApiKeySettings.jsx'
import SessionScreen from './components/SessionScreen.jsx'
import SessionHistory from './components/SessionHistory.jsx'
import HistoryPage from './components/HistoryPage.jsx'

// Keys saved in the app's settings win; otherwise fall back to the
// git-ignored .env.local so the tutor works in any browser without pasting.
const ENV_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY ?? ''
const ENV_GOOGLE_KEY = import.meta.env.VITE_GOOGLE_TTS_KEY ?? ''

export default function App() {
  const [savedKey, setApiKey] = useLocalStorage(LS_KEYS.apiKey, '')
  const apiKey = savedKey || ENV_KEY
  const [voiceURI, setVoiceURI] = useLocalStorage(LS_KEYS.voiceURI, '')
  const [rawRate, setRate] = useLocalStorage(LS_KEYS.rate, 1)
  const [rawPitch, setPitch] = useLocalStorage(LS_KEYS.pitch, 1)
  const [length, setLength] = useLocalStorage(LS_KEYS.length, 'full')
  const [savedGoogleKey, setGoogleKey] = useLocalStorage(LS_KEYS.googleTtsKey, '')
  const [googleVoice, setGoogleVoice] = useLocalStorage(LS_KEYS.googleVoice, 'auto')
  const googleKey = savedGoogleKey || ENV_GOOGLE_KEY
  const { voices: googleVoices, error: googleError } = useGoogleVoices(googleKey)
  // Clamp persisted values into the sliders' current ranges.
  const rate = Math.min(1.2, Math.max(0.8, rawRate))
  const pitch = Math.min(1.2, Math.max(0.8, rawPitch))
  const { voices, speech } = useSpeech()

  const [topicId, setTopicId] = useState('responsible-ai')
  const [mode, setMode] = useState('lesson')
  const [openPanel, setOpenPanel] = useState(null) // 'voice' | 'key' | null
  const [session, setSession] = useState(null)
  const [view, setView] = useState('home') // 'home' | 'history'
  const [saveError, setSaveError] = useState(null)

  // Resolve the persisted voiceURI against this browser's actual voice list.
  // No saved pick → voices[0], the highest quality-ranked voice — NOT the
  // browser's (usually robotic) default.
  const voice = useMemo(() => {
    if (!voices.length) return null
    return voices.find((v) => v.voiceURI === voiceURI) ?? voices[0]
  }, [voices, voiceURI])

  // Resolve the Google neural voice: explicit pick, best-ranked on auto, or
  // 'browser' to opt back into local voices.
  const googleVoiceName = useMemo(() => {
    if (!googleKey || googleVoices.length === 0) return null
    if (googleVoice === 'browser') return 'browser'
    if (googleVoice === 'auto') return googleVoices[0]?.name ?? null
    return googleVoices.some((v) => v.name === googleVoice)
      ? googleVoice
      : googleVoices[0]?.name ?? null
  }, [googleKey, googleVoices, googleVoice])

  useEffect(() => {
    speech.setVoice(voice)
    speech.setRate(rate)
    speech.setPitch(pitch)
    speech.configureGoogle({ key: googleKey, voiceName: googleVoiceName })
  }, [voice, rate, pitch, googleKey, googleVoiceName, speech])

  const scriptedOnly = !apiKey
  const lessonDisabled = scriptedOnly && topicId === 'mixed-review'
  const effectiveMode = lessonDisabled ? 'quiz' : mode

  const start = () => {
    const topic = getTopic(topicId)
    setSession({
      topicId,
      topicTitle: topic.title,
      mode: effectiveMode,
      length,
      engine: apiKey ? 'claude' : 'scripted',
      runId: Date.now(),
    })
  }

  const preview = () => {
    speech.speak(
      'Hi there — this is your tutor voice. Hear how I pause between sentences now? Adjust the speed and pitch until this feels like a real teacher. Then pick a topic, and let’s get you ready for August seventeenth.',
      {},
    )
  }

  return (
    <div className="app">
      <header className="header">
        <div className="wordmark">
          <span className="wordmark-main">AI-901</span>
          <span className="wordmark-sub">voice tutor</span>
        </div>
        <Countdown />
        <div className="header-actions">
          {!session && (
            <button
              className={`btn btn-quiet ${view === 'history' ? 'btn-active' : ''}`}
              onClick={() => setView(view === 'history' ? 'home' : 'history')}
            >
              History
            </button>
          )}
          <button
            className={`btn btn-quiet ${openPanel === 'voice' ? 'btn-active' : ''}`}
            onClick={() => setOpenPanel(openPanel === 'voice' ? null : 'voice')}
          >
            Voice
          </button>
          <button
            className={`btn btn-quiet ${openPanel === 'key' ? 'btn-active' : ''}`}
            onClick={() => setOpenPanel(openPanel === 'key' ? null : 'key')}
          >
            {apiKey ? 'Claude ✓' : 'Add API key'}
          </button>
        </div>
      </header>

      {openPanel === 'voice' && (
        <div className="panel">
          <VoiceSettings
            voices={voices}
            voiceURI={voiceURI}
            onVoice={setVoiceURI}
            rate={rate}
            onRate={setRate}
            pitch={pitch}
            onPitch={setPitch}
            onPreview={preview}
            googleKey={googleKey}
            onGoogleKey={setGoogleKey}
            googleVoices={googleVoices}
            googleVoice={googleVoice}
            onGoogleVoice={setGoogleVoice}
            googleError={googleError}
          />
        </div>
      )}
      {openPanel === 'key' && (
        <div className="panel">
          <ApiKeySettings
            apiKey={apiKey}
            onSave={(k) => {
              setApiKey(k)
              setOpenPanel(null)
            }}
          />
        </div>
      )}

      {session ? (
        <SessionScreen
          key={session.runId}
          config={session}
          apiKey={apiKey}
          onExit={(saveResult) => {
            setSaveError(saveResult && !saveResult.ok ? saveResult.error : null)
            setSession(null)
          }}
          onFallback={() =>
            setSession({ ...session, engine: 'scripted', runId: Date.now() })
          }
        />
      ) : view === 'history' ? (
        <HistoryPage onBack={() => setView('home')} />
      ) : (
        <main className="home">
          {saveError && (
            <div className="notice notice-error">
              <p>Last session couldn't be saved: {saveError}</p>
              <button className="btn btn-quiet" onClick={() => setSaveError(null)}>
                Dismiss
              </button>
            </div>
          )}
          <div className="hero">
            <h1>
              Your tutor is ready<br />
              <span className="hero-accent">to talk.</span>
            </h1>
            <p className="hero-sub">
              Pick a topic, press start, and study out loud —{' '}
              {apiKey
                ? 'Claude teaches live, adapts to your answers, and quizzes you hard.'
                : 'scripted lessons work offline; add an API key for the live Claude tutor.'}
            </p>
          </div>
          <TopicPicker selected={topicId} onSelect={setTopicId} />
          <div className="start-row">
            <div className="row-gap">
              <ModeSwitch mode={effectiveMode} onChange={setMode} lessonDisabled={lessonDisabled} />
              <div className="mode-switch" role="radiogroup" aria-label="Session length">
                {SESSION_LENGTHS.map((option) => (
                  <button
                    key={option.id}
                    role="radio"
                    aria-checked={length === option.id}
                    className={length === option.id ? 'mode-on' : ''}
                    onClick={() => setLength(option.id)}
                  >
                    {option.label}
                    <small>{option.hint}</small>
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-start" onClick={start}>
              Start speaking session
            </button>
          </div>
          <SessionHistory />
        </main>
      )}
    </div>
  )
}
