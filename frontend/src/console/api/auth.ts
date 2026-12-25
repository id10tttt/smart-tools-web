import { API_BASE, authFetch, encryptedPost } from './client'
import { saveConsoleSession } from './session'
import type { ConsoleUser } from './types'

export interface ConsoleAuthConfig {
  turnstile_enabled: boolean
  turnstile_site_key: string | null
}

export async function fetchAuthConfig(): Promise<ConsoleAuthConfig> {
  const envSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() || null
  try {
    const resp = await fetch(`${API_BASE}/auth/config`, { cache: 'no-store' })
    if (resp.ok) {
      const data = (await resp.json()) as Partial<ConsoleAuthConfig>
      const enabled = Boolean(data.turnstile_enabled && data.turnstile_site_key)
      return {
        turnstile_enabled: enabled,
        turnstile_site_key: enabled ? data.turnstile_site_key ?? null : null,
      }
    }
  } catch {
    // 后端不可达时回退到前端构建期环境变量
  }
  return {
    turnstile_enabled: Boolean(envSiteKey),
    turnstile_site_key: envSiteKey,
  }
}

export async function loginWithErp(
  username: string,
  password: string,
  turnstileToken?: string | null
): Promise<{ access_token: string; user: ConsoleUser }> {
  const payload: Record<string, unknown> = {
    username: username.trim(),
    password,
  }
  if (turnstileToken) {
    payload.turnstile_token = turnstileToken
  }
  const res = await encryptedPost<{ access_token: string; user: ConsoleUser }>(
    '/auth/login',
    payload,
    false
  )
  saveConsoleSession(res.access_token, res.user)
  return res
}

export function fetchMe(): Promise<ConsoleUser> {
  return authFetch<ConsoleUser>('/auth/me')
}
