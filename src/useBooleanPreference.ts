import { useEffect, useState } from 'react'

export default function useBooleanPreference(name: string, fallback = false) {
  const key = 'skyframe:' + name
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key)
      return saved === 'true' || saved === 'false' ? saved === 'true' : fallback
    } catch {
      return fallback
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, String(value))
    } catch {
      // The preference still works for this page if storage is unavailable.
    }
  }, [key, value])

  return [value, setValue] as const
}
