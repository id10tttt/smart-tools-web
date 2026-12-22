import { DOCS_IMAGE_BASE_URL } from './releases'
import type { Locale } from '../i18n/types'

export type SiteTheme = 'light' | 'dark'
export type CapturePlatform = 'desktop' | 'ios'

export interface CaptureRef {
  platform: CapturePlatform
  file: string
}

const DESKTOP_CAPTURE_LOCALE: Record<Locale, string> = {
  en: 'en',
  fr: 'fr',
  es: 'es',
  it: 'it',
  ja: 'ja',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-HK',
}

const IOS_CAPTURE_LOCALE: Record<Locale, string> = {
  en: 'en',
  fr: 'fr',
  es: 'es',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-HK',
  ja: 'en',
  it: 'en',
}

export function resolveCaptureUrl(
  platform: CapturePlatform,
  file: string,
  locale: Locale,
  theme: SiteTheme
): string {
  const langDir =
    platform === 'desktop'
      ? DESKTOP_CAPTURE_LOCALE[locale] || 'en'
      : IOS_CAPTURE_LOCALE[locale] || 'en'
  const safeTheme: SiteTheme = theme === 'dark' ? 'dark' : 'light'
  return `${DOCS_IMAGE_BASE_URL}/captures/${platform}/${langDir}/${safeTheme}/${file}`
}
