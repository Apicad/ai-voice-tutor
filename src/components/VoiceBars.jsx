import React from 'react'

// The app's signature: five bars showing the tutor's voice state.
// speaking → dancing; thinking → slow synced breathing; paused/idle → still.
export default function VoiceBars({ state }) {
  return (
    <div className={`voicebars voicebars-${state}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </div>
  )
}
