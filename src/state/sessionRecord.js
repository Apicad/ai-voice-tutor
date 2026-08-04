// Turns finished session state into the record the /api/sessions endpoint
// stores, and posts it. Kept apart from the reducer so both stay pure/testable.

export function buildSessionRecord(state, { completed, now = Date.now() }) {
  const { correct, total } = state.score
  return {
    id: `s_${now}`,
    startedAt: new Date(state.startedAt).toISOString(),
    endedAt: new Date(now).toISOString(),
    durationSec: Math.max(0, Math.round((now - state.startedAt) / 1000)),
    topicId: state.topicId,
    topicTitle: state.topicTitle,
    mode: state.mode,
    engine: state.engine,
    length: state.length,
    score: { correct, total },
    pct: total ? Math.round((correct / total) * 100) : 0,
    completed,
    missed: state.missLog,
    transcript: (state.transcript ?? []).map(({ speaker, text }) => ({ speaker, text })),
    covered: state.covered ?? [],
  }
}

export async function postSession(record) {
  try {
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    })
    const json = await res.json()
    return json.ok ? { ok: true } : { ok: false, error: json.error ?? 'unknown error' }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}
