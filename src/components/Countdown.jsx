import React from 'react'
import { EXAM_DATE } from '../config.js'
import { useCountdown } from '../hooks/useCountdown.js'

const pad = (n) => String(n).padStart(2, '0')

export default function Countdown() {
  const t = useCountdown(EXAM_DATE)
  return (
    <div className="countdown" title="Exam: Monday, August 17, 2026 at 11:30 AM">
      <span className="countdown-label">AI-901 · Mon Aug 17, 11:30 AM</span>
      {t.past ? (
        <span className="countdown-digits">Exam day — go get it</span>
      ) : (
        <span className="countdown-digits">
          {t.days}<em>d</em> {pad(t.hours)}<em>h</em> {pad(t.minutes)}<em>m</em> {pad(t.seconds)}<em>s</em>
        </span>
      )}
    </div>
  )
}
