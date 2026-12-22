import { useEffect, useState } from 'react'

const MEDIA_QUERY = '(prefers-color-scheme: dark)'

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(MEDIA_QUERY).matches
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
