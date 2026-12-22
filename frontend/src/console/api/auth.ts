import { authFetch, encryptedPost } from './client'
import { saveConsoleSession } from './session'
import type { ConsoleUser } from './types'

export async function loginWithErp(
  username: string,
  password: string
): Promise<{ access_token: string; user: ConsoleUser }> {
  const res = await encryptedPost<{ access_token: string; user: ConsoleUser }>(
    '/auth/login',
    { username: username.trim(), password },
    false
  )
  saveConsoleSession(res.access_token, res.user)
  return res
}

export function fetchMe(): Promise<ConsoleUser> {
  return authFetch<ConsoleUser>('/auth/me')
}
