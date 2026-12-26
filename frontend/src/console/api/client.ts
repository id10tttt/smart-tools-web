import { encryptRsaMessage } from '../../utils/rsaEncrypt'
import { expireConsoleSession, getStoredToken } from './session'

export const API_BASE = '/internal-api'

let cachedPublicKey: string | null = null

export class ConsoleApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function isUnauthorizedError(err: unknown): boolean {
  return err instanceof ConsoleApiError && err.status === 401
}

async function getBackendRsaPublicKey(forceRefresh = false): Promise<string> {
  if (cachedPublicKey && !forceRefresh) return cachedPublicKey
  const resp = await fetch(`${API_BASE}/utils/rsa/public`, { cache: 'no-store' })
  if (!resp.ok) {
    throw new ConsoleApiError(resp.status, '获取后端 RSA 公钥失败')
  }
  const json = await resp.json()
  const pem = json?.data?.rsa_public
  if (!pem || typeof pem !== 'string') {
    throw new ConsoleApiError(500, '后端未返回有效的 RSA 公钥')
  }
  cachedPublicKey = pem
  return pem
}

export async function parseErrorMessage(resp: Response): Promise<string> {
  try {
    const body = await resp.json()
    return body?.detail || body?.message || body?.error || `请求失败 (HTTP ${resp.status})`
  } catch {
    return `请求失败 (HTTP ${resp.status})`
  }
}

export async function authFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(init.headers)
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  const resp = await fetch(`${API_BASE}${path}`, { ...init, headers })
  if (resp.status === 401) {
    expireConsoleSession()
    throw new ConsoleApiError(401, '登录已过期，请重新登录')
  }
  if (!resp.ok) {
    throw new ConsoleApiError(resp.status, await parseErrorMessage(resp))
  }
  if (resp.status === 204) return undefined as T
  return (await resp.json()) as T
}

export async function encryptedPost<T>(
  path: string,
  payload: Record<string, unknown>,
  withAuth = true
): Promise<T> {
  const pem = await getBackendRsaPublicKey()
  const plain = JSON.stringify({ ...payload, timestamp: Date.now() })
  const ciphertext = encryptRsaMessage(pem, plain)
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (withAuth) {
    const token = getStoredToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  let resp = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ data: ciphertext }),
  })

  if (resp.status === 400) {
    const cloned = await resp.clone().json().catch(() => null)
    if (cloned?.error === 'encryption_required') {
      const freshPem = await getBackendRsaPublicKey(true)
      const freshCipher = encryptRsaMessage(
        freshPem,
        JSON.stringify({ ...payload, timestamp: Date.now() })
      )
      resp = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ data: freshCipher }),
      })
    }
  }

  if (resp.status === 401 && withAuth) {
    expireConsoleSession()
    throw new ConsoleApiError(401, '登录已过期，请重新登录')
  }
  if (!resp.ok) {
    throw new ConsoleApiError(resp.status, await parseErrorMessage(resp))
  }
  return (await resp.json()) as T
}
