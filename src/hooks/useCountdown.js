import { useEffect, useState } from 'react'

function diff(target) {
  const ms = target.getTime() - Date.now()
  if (ms <= 0) return { past: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  const seconds = Math.floor(ms / 1000)
  return {
    past: false,
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  }
}

export function useCountdown(target) {
  const [remaining, setRemaining] = useState(() => diff(target))
  useEffect(() => {
    const timer = setInterval(() => setRemaining(diff(target)), 1000)
    return () => clearInterval(timer)
  }, [target])
  return remaining
}
