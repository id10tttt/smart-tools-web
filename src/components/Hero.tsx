import { ChevronRight, Download, ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react'
import type { AppStoreResolution } from '../config/releases'
import type { AndroidManifest, DesktopManifest } from '../hooks/useManifests'
import type { DetectedPlatform } from '../hooks/usePlatformDetect'
import type { Translations } from '../i18n/types'
import { HeroShowcase } from './HeroShowcase'
import { AndroidIcon, AppleIcon, LinuxIcon, WindowsIcon } from './PlatformIcons'

interface HeroProps {
  t: Translations
  platform: DetectedPlatform
  desktop: DesktopManifest | null
  android: AndroidManifest | null
  loading: boolean
  iosStore: AppStoreResolution
}

function formatDate(iso?: string): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString().slice(0, 10)
}

export function Hero({ t, platform, desktop, android, loading, iosStore }: HeroProps) {
  const getPrimaryTarget = () => {
    if (platform === 'ios') {
      return {
        label: t.hero.openAppStore,
        subLabel: `${t.platforms.ios} (${iosStore.storefrontCode})`,
        href: iosStore.url,
        external: true,
        version: null as string | null,
        icon: <AppleIcon className="h-4 w-4" />,
      }
    }

    if (platform === 'android') {
      const entry = android?.android
      const href = entry?.apk_download_url || entry?.download_url || '#mobile'
      return {
        label: `${t.hero.downloadFor} ${t.platforms.android}`,
        subLabel: t.android.requirement,
        href,
        external: false,
        version: entry?.version || android?.version || null,
        icon: <AndroidIcon className="h-4 w-4" />,
      }
    }

    const entry = desktop?.[platform]
    const href = entry?.installer?.download_url || entry?.download_url || '#desktop'
    const icon =
      platform === 'win' ? (
        <WindowsIcon className="h-4 w-4" />
      ) : platform === 'linux' ? (
        <LinuxIcon className="h-4 w-4" />
      ) : (
        <AppleIcon className="h-4 w-4" />
      )

    return {
      label: `${t.hero.downloadFor} ${t.platforms[platform]}`,
      subLabel: t.platforms[`${platform}_sub`],
      href,
      external: false,
      version: entry?.installer?.version || entry?.version || desktop?.version || null,
      icon,
    }
  }

  const primary = getPrimaryTarget()
  const buildDate = formatDate(desktop?.build_time || android?.build_time)

  return (
    <section className="bg-white pb-20 pt-16 sm:pb-28 sm:pt-24 dark:bg-black">
      <div className="mx-auto max-w-[1024px] px-4 sm:px-6">
        {/* Centered Apple Editorial Copy */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#6E6E73] dark:bg-[#1D1D1F] dark:text-[#A1A1A6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0071E3] dark:bg-[#2997FF]" aria-hidden="true" />
            {loading ? (
              <span>{t.hero.loadingRelease}</span>
            ) : (
              <span>
                {t.hero.liveRelease}
                {desktop?.version ? (
                  <span className="ml-1.5 font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                    v{desktop.version}
                  </span>
                ) : null}
                {buildDate ? (
                  <span className="ml-2 opacity-75">
                    · {t.hero.updatedAt} {buildDate}
                  </span>
                ) : null}
              </span>
            )}
          </div>

          <h1 className="text-balance text-4xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-6xl sm:leading-[1.06] lg:text-[64px] dark:text-[#F5F5F7]">
            {t.hero.titleLine1}{' '}
            <span className="bg-gradient-to-r from-[#0071E3] to-[#2997FF] bg-clip-text text-transparent">
              {t.hero.titleHighlight}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-[1.47] text-[#6E6E73] sm:text-[21px] sm:leading-[1.38] dark:text-[#A1A1A6]">
            {t.hero.subtitle}
          </p>

          {/* Apple Signature Pill CTA + Link */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={primary.href}
              target={primary.external ? '_blank' : undefined}
              rel={primary.external ? 'noopener noreferrer' : undefined}
              className="apple-btn-primary w-full px-7 py-3.5 text-[15px] sm:w-auto"
            >
              {primary.icon}
              <span>{primary.label}</span>
              {primary.external ? (
                <ExternalLink className="h-4 w-4 opacity-85" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4 opacity-85" aria-hidden="true" />
              )}
            </a>

            <a
              href="#desktop"
              className="apple-link px-3 py-2 text-[15px] font-normal"
            >
              <span>{t.hero.allPlatforms}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* Detected Platform Meta */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            <span>
              {t.hero.recommendedFor}:{' '}
              <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                {primary.subLabel}
              </span>
            </span>
            {primary.version && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">v{primary.version}</span>
              </>
            )}
          </div>

          {/* Minimal Trust Strip */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
              {t.hero.trustSigned}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
              {t.hero.trustSha256}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
              {t.hero.trustAutoUpdate}
            </span>
          </div>
        </div>

        {/* Interactive Feature Showcase Carousel */}
        <HeroShowcase t={t} />
      </div>
    </section>
  )
}
