// Pure aggregation for the History page's weak-spots tab. Kept apart from the
// components so it stays testable, like sessionRecord.js.

export function weakSpots(sessions) {
  const byStem = new Map()
  for (const s of sessions) {
    for (const m of s.missed ?? []) {
      const entry =
        byStem.get(m.stem) ?? { stem: m.stem, correct: m.correct, count: 0, lastMissedAt: s.endedAt }
      entry.count += 1
      if (s.endedAt > entry.lastMissedAt) {
        entry.lastMissedAt = s.endedAt
        entry.correct = m.correct
      }
      byStem.set(m.stem, entry)
    }
  }
  return [...byStem.values()].sort(
    (a, b) => b.count - a.count || (a.lastMissedAt < b.lastMissedAt ? 1 : -1),
  )
}

export function topicAccuracy(sessions) {
  const byTopic = new Map()
  for (const s of sessions) {
    if (!s.score?.total) continue
    const entry = byTopic.get(s.topicTitle) ?? { topicTitle: s.topicTitle, sessions: 0, pctSum: 0 }
    entry.sessions += 1
    entry.pctSum += s.pct
    byTopic.set(s.topicTitle, entry)
  }
  return [...byTopic.values()]
    .map(({ topicTitle, sessions: n, pctSum }) => ({
      topicTitle,
      sessions: n,
      avgPct: Math.round(pctSum / n),
    }))
    .sort((a, b) => a.avgPct - b.avgPct)
}
