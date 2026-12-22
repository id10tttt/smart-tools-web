import { useCallback, useEffect, useState } from 'react'

export type ConsoleThemePreference = 'light' | 'dark' | 'auto'

const MEDIA_QUERY = '(prefers-color-scheme: dark)'
const STORAGE_KEY = 'smart_tools_console_theme'

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(MEDIA_QUERY).matches
}

function getStoredPreference(): ConsoleThemePreference {
  if (typeof window === 'undefined') return 'auto'
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === 'light' || raw === 'dark' || raw === 'auto') {
      return raw
    }
  } catch {
    // ignore storage errors
  }
  return 'auto'
}

export function useSystemTheme(): 'dark' | 'light' {
  const [isDark, setIsDark] = useState<boolean>(getSystemDark)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const media = window.matchMedia(MEDIA_QUERY)
    setIsDark(media.matches)

    const handleChange = (event: MediaQueryListEvent) => {
      setIsDark(event.matches)
    }

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleChange)
      return () => media.removeEventListener('change', handleChange)
    }

    media.addListener(handleChange)
    return () => media.removeListener(handleChange)
  }, [])

  return isDark ? 'dark' : 'light'
}

export function useConsoleTheme() {
  const systemTheme = useSystemTheme()
  const [preference, setPreferenceState] = useState<ConsoleThemePreference>(getStoredPreference)

  const setPreference = useCallback((next: ConsoleThemePreference) => {
    setPreferenceState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
  }, [])

  const resolvedTheme: 'dark' | 'light' = preference === 'auto' ? systemTheme : preference

  return {
    preference,
    setPreference,
    resolvedTheme,
  }
}
