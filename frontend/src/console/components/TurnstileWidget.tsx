import { useEffect, useRef, useState } from 'react'
import { Typography } from 'antd'

const { Text } = Typography

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-api-script'
const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface TurnstileRenderOptions {
  sitekey: string
  theme: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'compact' | 'flexible'
  language?: string
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string
  reset: (widgetId?: string) => void
  remove: (widgetId?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let scriptLoadPromise: Promise<TurnstileApi> | null = null

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'))
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile)
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null
    const waitForGlobal = () => {
      if (window.turnstile) {
        resolve(window.turnstile)
      } else {
        reject(new Error('Turnstile API unavailable'))
      }
    }

    if (existing) {
      existing.addEventListener('load', waitForGlobal, { once: true })
      existing.addEventListener('error', () => reject(new Error('Turnstile script failed')), {
        once: true,
      })
      return
    }

    const script = document.createElement('script')
    script.id = TURNSTILE_SCRIPT_ID
    script.src = TURNSTILE_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = waitForGlobal
    script.onerror = () => {
      scriptLoadPromise = null
      reject(new Error('无法加载 Cloudflare 安全验证脚本'))
    }
    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

export interface TurnstileWidgetProps {
  siteKey: string
  theme: 'light' | 'dark'
  resetKey: number
  onToken: (token: string) => void
  onExpire: () => void
  onError?: () => void
}

/**
 * 主题自适应的 Cloudflare Turnstile 控件：
 * - 严格同步控制台亮/暗主题（theme="light" | "dark"），切换主题时自动销毁重建，杜绝亮底黑框违和感
 * - 使用 size="flexible" 铺满登录卡片宽度，圆角与 Apple 登录卡片统一
 */
export function TurnstileWidget({
  siteKey,
  theme,
  resetKey,
  onToken,
  onExpire,
  onError,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const callbacksRef = useRef({ onToken, onExpire, onError })
  callbacksRef.current = { onToken, onExpire, onError }

  // 主题或 siteKey 变更时重新渲染，保证 Cloudflare iframe 颜色与当前主题 100% 同步
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    callbacksRef.current.onExpire()

    const cleanupWidget = () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // ignore cleanup errors
        }
        widgetIdRef.current = null
      }
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
    }

    loadTurnstileScript()
      .then((api) => {
        if (cancelled || !containerRef.current) return
        cleanupWidget()
        widgetIdRef.current = api.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          size: 'flexible',
          language: 'auto',
          callback: (tok) => {
            if (!cancelled) {
              callbacksRef.current.onToken(tok)
            }
          },
          'expired-callback': () => {
            if (!cancelled) {
              callbacksRef.current.onExpire()
            }
          },
          'error-callback': () => {
            if (!cancelled) {
              callbacksRef.current.onExpire()
              callbacksRef.current.onError?.()
            }
          },
        })
        setLoading(false)
      })
      .catch((err) => {
        if (cancelled) return
        setLoading(false)
        setLoadError(err instanceof Error ? err.message : '安全验证组件加载失败')
      })

    return () => {
      cancelled = true
      cleanupWidget()
    }
  }, [siteKey, theme])

  // 登录失败后重置一次性令牌，无需重建 iframe
  useEffect(() => {
    if (resetKey === 0) return
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current)
      } catch {
        // ignore reset error
      }
    }
  }, [resetKey])

  const isDark = theme === 'dark'

  return (
    <div
      style={{
        height: 63,
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
        colorScheme: theme,
        background: isDark ? '#232323' : '#FAFAFA',
        border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.10)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      {/* 精准负边距裁掉 Cloudflare Turnstile iframe 自带的 1px 直角外框，避免与 12px 圆角容器叠出白色残边 */}
      <div
        ref={containerRef}
        style={{
          width: 'calc(100% + 2px)',
          margin: -1,
          lineHeight: 0,
        }}
      />

      {loading && !loadError && (
        <Text
          type="secondary"
          style={{
            position: 'absolute',
            fontSize: 12,
            pointerEvents: 'none',
          }}
        >
          正在加载安全验证…
        </Text>
      )}

      {loadError && (
        <Text type="danger" style={{ fontSize: 12, padding: '0 12px', textAlign: 'center' }}>
          {loadError}
        </Text>
      )}
    </div>
  )
}
