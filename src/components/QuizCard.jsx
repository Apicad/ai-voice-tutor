import React from 'react'
import MicButton from './MicButton.jsx'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

export default function QuizCard({ check, speechStatus, onAnswer }) {
  return (
    <div className="quiz-card">
      <p className="quiz-stem">{check.stem}</p>
      <div className="quiz-options">
        {check.options.map((option, i) => (
          <button key={i} className="quiz-option" onClick={() => onAnswer(i, 'click')}>
            <span className="quiz-letter">{LETTERS[i]}</span>
            {option}
          </button>
        ))}
      </div>
      <MicButton
        options={check.options}
        disabled={speechStatus === 'speaking'}
        onMatch={(index) => onAnswer(index, 'voice')}
      />
    </div>
  )
}
