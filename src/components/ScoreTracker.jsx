import React from 'react'
import { PRAISE_THRESHOLD, PRAISE_MIN_ANSWERS } from '../config.js'

export default function ScoreTracker({ score }) {
  const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : null
  const above =
    score.total >= PRAISE_MIN_ANSWERS && score.correct / score.total >= PRAISE_THRESHOLD
  return (
    <div className={`score ${above ? 'score-above' : ''}`}>
      <span className="score-nums">
        {score.correct}<em>/</em>{score.total}
      </span>
      {pct !== null && <span className="score-pct">{pct}%</span>}
      {above && <span className="score-badge">above 85</span>}
    </div>
  )
}
