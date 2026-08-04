import React, { useState } from 'react'

export default function VoiceSettings({
  voices,
  voiceURI,
  onVoice,
  rate,
  onRate,
  pitch,
  onPitch,
  onPreview,
  googleKey,
  onGoogleKey,
  googleVoices,
  googleVoice,
  onGoogleVoice,
  googleError,
}) {
  const [keyDraft, setKeyDraft] = useState(googleKey ?? '')
  const googleActive = googleKey && googleVoices.length > 0

  return (
    <div className="settings-block">
      {googleActive ? (
        <label className="field">
          <span>Neural voice · Google</span>
          <select value={googleVoice} onChange={(e) => onGoogleVoice(e.target.value)}>
            <option value="auto">Best available (auto)</option>
            {googleVoices.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} · {v.ssmlGender?.toLowerCase()}
              </option>
            ))}
            <option value="browser">Use a browser voice instead</option>
          </select>
        </label>
      ) : null}

      {(!googleActive || googleVoice === 'browser') && (
        <label className="field">
          <span>Browser voice</span>
          <select value={voiceURI ?? ''} onChange={(e) => onVoice(e.target.value)}>
            <option value="">Best available (auto)</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang}){v.localService ? '' : ' · online'}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="field">
        <span>Speed · {rate.toFixed(2)}×</span>
        <input
          type="range"
          min="0.8"
          max="1.2"
          step="0.02"
          value={rate}
          onChange={(e) => onRate(Number(e.target.value))}
        />
      </label>
      <label className="field">
        <span>Pitch · {pitch.toFixed(2)}</span>
        <input
          type="range"
          min="0.8"
          max="1.2"
          step="0.02"
          value={pitch}
          onChange={(e) => onPitch(Number(e.target.value))}
        />
      </label>
      <button className="btn btn-quiet" onClick={onPreview}>
        Test voice
      </button>

      <div className="field" style={{ flexBasis: '100%' }}>
        <span>Google Cloud TTS API key — unlocks human-quality neural voices</span>
        <div className="row-gap">
          <input
            type="password"
            placeholder="AIza…"
            value={keyDraft}
            autoComplete="off"
            style={{ flex: 1 }}
            onChange={(e) => setKeyDraft(e.target.value)}
          />
          <button className="btn" onClick={() => onGoogleKey(keyDraft.trim())}>
            Save
          </button>
          {googleKey && (
            <button
              className="btn btn-quiet"
              onClick={() => {
                setKeyDraft('')
                onGoogleKey('')
              }}
            >
              Remove
            </button>
          )}
        </div>
        {googleError && <p className="mic-hint">Google TTS: {googleError}</p>}
        {googleActive && !googleError && (
          <p className="field-note">
            Neural voices active — {googleVoices.length} available. Stored only in this browser.
          </p>
        )}
      </div>
    </div>
  )
}
