import React, { useState } from 'react'

export default function ApiKeySettings({ apiKey, onSave }) {
  const [draft, setDraft] = useState(apiKey ?? '')
  return (
    <div className="settings-block">
      <label className="field">
        <span>Anthropic API key</span>
        <input
          type="password"
          placeholder="sk-ant-…"
          value={draft}
          autoComplete="off"
          onChange={(e) => setDraft(e.target.value)}
        />
      </label>
      <p className="field-note">
        Stored only in this browser. With a key, Claude teaches live and adapts to you.
        Without one, the tutor uses the built-in scripted lessons.
      </p>
      <div className="row-gap">
        <button className="btn" onClick={() => onSave(draft.trim())}>
          Save key
        </button>
        {apiKey && (
          <button className="btn btn-quiet" onClick={() => { setDraft(''); onSave('') }}>
            Remove
          </button>
        )}
      </div>
    </div>
  )
}
