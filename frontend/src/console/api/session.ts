import type { ConsoleUser } from './types'

export const CONSOLE_TOKEN_KEY = 'smart-console-jwt'
const USER_KEY = 'smart-console-user'

type SessionExpiredListener = () => void
const sessionExpiredListeners = new Set<SessionExpiredListener>()

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(CONSOLE_TOKEN_KEY)
  } catch {
    return null
  }
}

export function getStoredUser(): ConsoleUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as ConsoleUser) : null
  } catch {
    return null
  }
}

export function saveConsoleSession(token: string, user: ConsoleUser): void {
  try {
    localStorage.setItem(CONSOLE_TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // ignore storage errors
  }
}

export function clearConsoleSession(): void {
  try {
    localStorage.removeItem(CONSOLE_TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // ignore
  }
}

export function expireConsoleSession(): void {
  clearConsoleSession()
  for (const listener of sessionExpiredListeners) {
    try {
      listener()
    } catch {
      // ignore listener errors
    }
  }
}

export function subscribeConsoleSessionExpired(listener: SessionExpiredListener): () => void {
  sessionExpiredListeners.add(listener)
  return () => {
    sessionExpiredListeners.delete(listener)
  }
}
