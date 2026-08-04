import React from 'react'

export default function ModeSwitch({ mode, onChange, lessonDisabled }) {
  return (
    <div className="mode-switch" role="radiogroup" aria-label="Session mode">
      <button
        role="radio"
        aria-checked={mode === 'lesson'}
        className={mode === 'lesson' ? 'mode-on' : ''}
        disabled={lessonDisabled}
        title={lessonDisabled ? 'Mixed review is quiz-only without an API key' : undefined}
        onClick={() => onChange('lesson')}
      >
        Lesson
        <small>teach me, chunk by chunk</small>
      </button>
      <button
        role="radio"
        aria-checked={mode === 'quiz'}
        className={mode === 'quiz' ? 'mode-on' : ''}
        onClick={() => onChange('quiz')}
      >
        Quiz
        <small>exam-style questions</small>
      </button>
    </div>
  )
}
