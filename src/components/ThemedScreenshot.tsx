import { useEffect, useState, type ImgHTMLAttributes } from 'react'
import { resolveCaptureUrl, type CapturePlatform, type SiteTheme } from '../config/screenshots'
import type { Locale } from '../i18n/types'

interface ThemedScreenshotProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  platform: CapturePlatform
  file: string
  locale: Locale
  theme: SiteTheme
  fallbackSrc?: string
}

/**
 * 根据网站当前语言和明暗主题自动加载对应截屏；
 * 若目标地址暂未上传或加载失败，自动平滑回退到静态兜底图。
 */
export function ThemedScreenshot({
  platform,
  file,
  locale,
  theme,
  fallbackSrc,
  onError,
  ...imgProps
}: ThemedScreenshotProps) {
  const primarySrc = resolveCaptureUrl(platform, file, locale, theme)
  const [failedPrimary, setFailedPrimary] = useState(false)

  useEffect(() => {
    setFailedPrimary(false)
  }, [primarySrc])

  const activeSrc = failedPrimary && fallbackSrc ? fallbackSrc : primarySrc

  return (
    <img
      {...imgProps}
      src={activeSrc}
      onError={(event) => {
        if (!failedPrimary && fallbackSrc) {
          setFailedPrimary(true)
        }
        onError?.(event)
      }}
    />
  )
}
