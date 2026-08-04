import { useState, useCallback } from 'react'

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  const set = useCallback(
    (next) => {
      setValue(next)
      try {
        if (next === null || next === undefined || next === '') {
          window.localStorage.removeItem(key)
        } else {
          window.localStorage.setItem(key, JSON.stringify(next))
        }
      } catch {
        /* storage full or blocked — value still works in-memory */
      }
    },
    [key],
  )

  return [value, set]
}
