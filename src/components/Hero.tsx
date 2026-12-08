import { ArrowDown, Download, ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react'
import { DOCS_IMAGE_BASE_URL, type AppStoreResolution } from '../config/releases'
import type { AndroidManifest, DesktopManifest } from '../hooks/useManifests'
import type { DetectedPlatform } from '../hooks/usePlatformDetect'
import type { Translations } from '../i18n/types'
import { AndroidIcon, AppleIcon, GiggleLogo, LinuxIcon, WindowsIcon } from './PlatformIcons'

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
        icon: <AppleIcon className="h-5 w-5" />,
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
        icon: <AndroidIcon className="h-5 w-5" />,
      }
    }

    const entry = desktop?.[platform]
    const href = entry?.installer?.download_url || entry?.download_url || '#desktop'
    const icon =
      platform === 'win' ? (
        <WindowsIcon className="h-5 w-5" />
      ) : platform === 'linux' ? (
        <LinuxIcon className="h-5 w-5" />
      ) : (
        <AppleIcon className="h-5 w-5" />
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
    <section className="relative overflow-hidden border-b border-zinc-200/80 dark:border-white/[0.08]">
      <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-60" />
      {/* 品牌琥珀橙环境光晕 */}
      <div
        className="pointer-events-none absolute -top-36 left-1/2 h-[440px] w-[780px] -translate-x-1/2 rounded-full opacity-35 blur-[130px] dark:opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(245,158,11,0.55) 0%, rgba(234,88,12,0.28) 48%, transparent 74%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* 左侧：品牌、标语与智能下载主 CTA */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
              </span>
              {loading ? (
                <span>{t.hero.loadingRelease}</span>
              ) : (
                <span>
                  {t.hero.liveRelease}
                  {desktop?.version ? (
                    <span className="ml-1.5 font-mono font-semibold">v{desktop.version}</span>
                  ) : null}
                  {buildDate ? (
                    <span className="ml-2 text-amber-800/70 dark:text-amber-300/70">
                      · {t.hero.updatedAt} {buildDate}
                    </span>
                  ) : null}
                </span>
              )}
            </div>

            <h1 className="text-balance text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl lg:leading-[1.08] dark:text-white">
              {t.hero.titleLine1}{' '}
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 bg-clip-text text-transparent">
                {t.hero.titleHighlight}
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-zinc-600 lg:mx-0 dark:text-zinc-400">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <a
                href={primary.href}
                target={primary.external ? '_blank' : undefined}
                rel={primary.external ? 'noopener noreferrer' : undefined}
                className="group inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-zinc-900 shadow-sm shadow-amber-500/15 ring-1 ring-amber-400/50 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:w-auto"
              >
                {primary.icon}
                <span>{primary.label}</span>
                {primary.external ? (
                  <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                ) : (
                  <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                )}
              </a>

              <a
                href="#desktop"
                className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-zinc-200 bg-white/90 px-5 py-3 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-amber-500 sm:w-auto dark:border-white/15 dark:bg-white/[0.05] dark:text-zinc-100 dark:hover:border-white/25 dark:hover:bg-white/10"
              >
                <span>{t.hero.allPlatforms}</span>
                <ArrowDown className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-zinc-500 lg:justify-start dark:text-zinc-400">
              <span>
                {t.hero.recommendedFor}:{' '}
                <span className="font-medium text-zinc-700 dark:text-zinc-200">{primary.subLabel}</span>
              </span>
              {primary.version && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span className="rounded-md border border-amber-500/25 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-800 dark:text-amber-300">
                    v{primary.version}
                  </span>
                </>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-500 lg:justify-start dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-500" />
                {t.hero.trustSigned}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-500" />
                {t.hero.trustSha256}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5 text-amber-500" />
                {t.hero.trustAutoUpdate}
              </span>
            </div>
          </div>

          {/* 右侧：真实桌面软件界面展示窗 */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              <div
                className="pointer-events-none absolute -inset-3 rounded-3xl opacity-50 blur-2xl dark:opacity-35"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(245,158,11,0.35) 0%, rgba(234,88,12,0.12) 60%, transparent 100%)',
                }}
              />
              <div className="relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/95 shadow-2xl shadow-black/10 dark:border-white/15 dark:bg-[#141418] dark:shadow-black/70">
                <div className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-100/90 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/20" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    <GiggleLogo className="h-4 w-4 rounded p-0.5 ring-0" />
                    <span className="font-mono">Giggle Workstation</span>
                  </div>
                  <span className="font-mono text-[10px] text-amber-600 dark:text-amber-400">
                    macOS · Win · Linux
                  </span>
                </div>
                <img
                  src={`${DOCS_IMAGE_BASE_URL}/desktop/08-label-printing.jpg`}
                  alt="Giggle Desktop Workstation Preview"
                  className="block w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
