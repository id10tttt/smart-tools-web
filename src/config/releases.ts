import type { Locale } from '../i18n/types'

export const DESKTOP_MANIFEST_URL =
  import.meta.env.VITE_DESKTOP_MANIFEST_URL || '/manifests/desktop.json'

export const ANDROID_MANIFEST_URL =
  import.meta.env.VITE_ANDROID_MANIFEST_URL || '/manifests/android.json'

export const DOCS_IMAGE_BASE_URL = (
  import.meta.env.VITE_DOCS_IMAGE_BASE_URL ||
  (import.meta.env.DEV
    ? '/docs-assets'
    : 'https://giggletrade-1257877234.cos.ap-hongkong.myqcloud.com/docs')
).replace(/\/$/, '')

export const IOS_APP_ID = '6825666335'
export const IOS_APP_SLUG = 'giggle-check'

// 明确不包含中国大陆 (cn)，避免跳转后在 App Store 显示“此 App 目前在您所在的国家或地区不可用”
const SUPPORTED_STOREFRONTS = new Set([
  'us', 'gb', 'ca', 'au', 'nz', 'sg',
  'fr', 'es', 'it', 'de', 'nl', 'be', 'ch', 'at', 'pt', 'mx', 'ar', 'cl', 'co',
  'jp', 'tw', 'hk', 'mo', 'kr',
])

const LOCALE_DEFAULT_STOREFRONT: Record<Locale, string> = {
  en: 'us',
  fr: 'fr',
  es: 'es',
  it: 'it',
  ja: 'jp',
  'zh-TW': 'tw',
  'zh-CN': 'us',
}

export interface AppStoreResolution {
  url: string
  storefrontCode: string
  isChinaMainlandFallback: boolean
}

function detectBrowserRegionCode(): string | null {
  if (typeof navigator === 'undefined') return null
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const raw of langs) {
    if (!raw) continue
    const parts = raw.split(/[-_]/)
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i]
      if (/^[a-zA-Z]{2}$/.test(part)) {
        return part.toLowerCase()
      }
    }
  }
  return null
}

/**
 * 根据访问者区域与当前语言自动生成 iOS App Store 链接。
 * 当检测到中国大陆区域或简体中文环境时，自动回退至美区 (us) 并标记提示。
 */
export function resolveIosAppStore(locale: Locale): AppStoreResolution {
  const browserRegion = detectBrowserRegionCode()
  const isChinaMainland = browserRegion === 'cn' || locale === 'zh-CN'

  let storefrontCode = LOCALE_DEFAULT_STOREFRONT[locale] || 'us'

  if (
    browserRegion &&
    browserRegion !== 'cn' &&
    SUPPORTED_STOREFRONTS.has(browserRegion) &&
    locale !== 'zh-CN'
  ) {
    // 若用户未主动切换到其他语言对应区，优先尊重浏览器区域（例如 zh-HK -> hk, en-GB -> gb）
    const langPrefix = locale.split('-')[0]
    if (
      (langPrefix === 'en' && ['us', 'gb', 'ca', 'au', 'nz', 'sg'].includes(browserRegion)) ||
      (langPrefix === 'fr' && ['fr', 'ca', 'be', 'ch'].includes(browserRegion)) ||
      (langPrefix === 'es' && ['es', 'mx', 'ar', 'cl', 'co'].includes(browserRegion)) ||
      (langPrefix === 'it' && ['it', 'ch'].includes(browserRegion)) ||
      (locale === 'zh-TW' && ['tw', 'hk', 'mo'].includes(browserRegion)) ||
      (langPrefix === 'ja' && browserRegion === 'jp')
    ) {
      storefrontCode = browserRegion
    }
  }

  if (isChinaMainland) {
    storefrontCode = 'us'
  }

  return {
    url: `https://apps.apple.com/${storefrontCode}/app/${IOS_APP_SLUG}/id${IOS_APP_ID}`,
    storefrontCode: storefrontCode.toUpperCase(),
    isChinaMainlandFallback: isChinaMainland,
  }
}
