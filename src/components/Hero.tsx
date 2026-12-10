import { Link } from 'react-router-dom'
import { ArrowUpRight, Download, FileSpreadsheet, Printer, ShieldCheck } from 'lucide-react'
import type { SiteTheme } from '../config/screenshots'
import type { DesktopManifest } from '../hooks/useManifests'
import type { DesktopTabKey, DetectedPlatform } from '../hooks/usePlatformDetect'
import type { HomepageRedesignCopy } from '../i18n/homepageRedesign'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale, Translations } from '../i18n/types'
import { AppleIcon, LinuxIcon, WindowsIcon } from './PlatformIcons'
import { ThemedScreenshot } from './ThemedScreenshot'

interface HeroProps {
  t: Translations
  copy: ProductPageCopy['hero']
  redesignCopy: HomepageRedesignCopy['hero']
  locale: Locale
  theme: SiteTheme
  platform: DetectedPlatform
  initialDesktopTab: DesktopTabKey
  desktop: DesktopManifest | null
}

const BARCODE_BARS = [
  2, 6, 11, 14, 19, 24, 27, 33, 38, 42, 47, 51, 56, 60, 65, 70, 74, 79, 84, 88, 93, 98, 102, 108,
  112, 117, 122, 126, 132, 136, 141, 145, 150, 155, 160, 165, 170, 174, 179, 184, 189, 194, 199,
  204, 209, 214, 219, 224, 229, 234,
]

export function Hero({
  t,
  copy,
  redesignCopy,
  locale,
  theme,
  platform,
  initialDesktopTab,
  desktop,
}: HeroProps) {
  const isDesktopOs =
    platform === 'macos_arm64' ||
    platform === 'macos_x86_64' ||
    platform === 'win' ||
    platform === 'linux'

  const targetKey: DesktopTabKey = isDesktopOs ? platform : initialDesktopTab
  const entry = desktop?.[targetKey]
  const directDownloadUrl = entry?.installer?.download_url || entry?.download_url || null

  const renderPlatformIcon = () => {
    if (targetKey === 'win') return <WindowsIcon className="h-4 w-4 shrink-0" />
    if (targetKey === 'linux') return <LinuxIcon className="h-4 w-4 shrink-0" />
    return <AppleIcon className="h-4 w-4 shrink-0" />
  }

  const isCjk = locale === 'zh-CN' || locale === 'zh-TW'

  return (
    <section className="bg-white pb-20 pt-14 sm:pb-28 sm:pt-20 lg:pb-32 lg:pt-24 dark:bg-black">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Centered Apple-style Editorial Header */}
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0066CC] dark:text-[#2997FF]">
            {redesignCopy.eyebrow}
          </p>

          <h1
            className={`mt-4 text-balance font-bold leading-[1.1] tracking-[-0.035em] text-[#1D1D1F] dark:text-[#F5F5F7] ${
              isCjk
                ? 'text-[36px] sm:text-[54px] lg:text-[66px]'
                : 'text-[32px] sm:text-[44px] lg:text-[54px] xl:text-[60px]'
            }`}
          >
            <span className="block">{redesignCopy.titleLine1}</span>
            <span className="mt-1.5 block text-[#6E6E73] dark:text-[#A1A1A6]">
              {redesignCopy.titleLine2}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-pretty text-base leading-[1.6] text-[#6E6E73] sm:text-lg lg:text-[19px] dark:text-[#A1A1A6]">
            {redesignCopy.subtitle}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:mt-10 sm:flex-row sm:gap-4">
            {isDesktopOs && directDownloadUrl ? (
              <a
                href={directDownloadUrl}
                className="apple-btn-primary w-full px-7 py-3.5 text-[15px] sm:w-auto"
              >
                {renderPlatformIcon()}
                <span>{redesignCopy.downloadDesktop}</span>
                <Download className="h-4 w-4 shrink-0 opacity-90" aria-hidden="true" />
              </a>
            ) : (
              <Link
                to="/downloads"
                className="apple-btn-primary w-full px-7 py-3.5 text-[15px] sm:w-auto"
              >
                {isDesktopOs && renderPlatformIcon()}
                <span>{redesignCopy.downloadDesktop}</span>
                <Download className="h-4 w-4 shrink-0 opacity-90" aria-hidden="true" />
              </Link>
            )}

            <a
              href="#giggle-check"
              className="apple-btn-secondary w-full px-7 py-3.5 text-[15px] sm:w-auto"
            >
              <span>{redesignCopy.exploreCheck}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
            </a>
          </div>

          {/* Subtle platform recommendation */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            <span>
              {copy.recommendedPrefix}:{' '}
              <strong className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                {t.platforms[targetKey]}
              </strong>
            </span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <Link to="/downloads" className="apple-link text-xs font-medium">
              {copy.otherPlatforms}
            </Link>
          </div>

          {/* 4 Capability Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {redesignCopy.tags.map((tag, idx) => (
              <span
                key={tag}
                className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium ${
                  idx === 3
                    ? 'bg-[#EC921A]/10 text-[#B4690E] dark:bg-[#F5A623]/15 dark:text-[#F5A623]'
                    : 'bg-[#F5F5F7] text-[#1D1D1F] dark:bg-[#1D1D1F] dark:text-[#F5F5F7]'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Composed Product Visual Stage: Desktop Primary + Label / Excel / iOS Supporting Cards */}
        <div className="mt-12 sm:mt-16 lg:mt-20">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Primary (8 cols): Giggle Desktop Main Screenshot */}
            <div className="flex flex-col justify-between overflow-hidden rounded-[24px] bg-[#F5F5F7] p-4 sm:p-6 lg:col-span-8 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div className="mb-3 flex items-center justify-between px-1 text-xs">
                <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {redesignCopy.desktopBadge}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                  <span>{redesignCopy.excelBadge}</span>
                </span>
              </div>

              <div className="relative aspect-[1280/820] w-full overflow-hidden rounded-[16px] bg-white ring-1 ring-black/[0.06] shadow-[0_18px_48px_-20px_rgba(0,0,0,0.14)] dark:bg-[#1D1D1F] dark:ring-white/[0.1] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]">
                <img
                  src="/showcase/batch-activate-complete.jpg"
                  alt={copy.windowTitle}
                  width={1280}
                  height={820}
                  loading="eager"
                  fetchPriority="high"
                  className="block h-full w-full object-cover object-top"
                />
              </div>

              <p className="mt-3.5 flex items-start gap-2 px-1 text-xs leading-[1.6] text-[#6E6E73] sm:text-[13px] dark:text-[#A1A1A6]">
                <span
                  aria-hidden="true"
                  className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071E3] dark:bg-[#2997FF]"
                />
                <span>{redesignCopy.desktopCaption}</span>
              </p>
            </div>

            {/* Supporting Column (4 cols): Thermal Label Output + Giggle Check iOS */}
            <div className="flex flex-col gap-6 lg:col-span-4">
              {/* Top: Crisp Thermal Label Output */}
              <div className="flex flex-col justify-between rounded-[24px] bg-[#F5F5F7] p-5 sm:p-6 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                    <Printer className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                    <span>{redesignCopy.labelBadge}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                    50×30 mm
                  </span>
                </div>

                <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-white p-4 text-[#1D1D1F] dark:border-white/20">
                  <div className="flex items-baseline justify-between gap-2 border-b border-black/10 pb-2">
                    <span className="text-[13px] font-bold tracking-tight">iPhone 14 · 128 GB</span>
                    <span className="rounded bg-[#1D1D1F] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      Grade A
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[10.5px] text-[#3A3A3C]">
                    <span>Blue · LL/A</span>
                    <span className="text-right">Batt 96%</span>
                  </div>
                  <div className="mt-2.5 flex flex-col items-center">
                    <svg viewBox="0 0 240 28" className="h-6 w-full max-w-[220px]" aria-hidden="true">
                      <g fill="#1D1D1F">
                        {BARCODE_BARS.map((x, idx) => (
                          <rect
                            key={x}
                            x={x}
                            y={0}
                            width={idx % 3 === 0 ? 3 : idx % 2 === 0 ? 1.5 : 2}
                            height={28}
                          />
                        ))}
                      </g>
                    </svg>
                    <span className="mt-1 font-mono text-[10px] tracking-[0.08em] text-[#1D1D1F]">
                      35•••••••••1409
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom: Giggle Check iOS Extension (50/50 balanced split) */}
              <Link
                to="/check"
                className="group grid flex-1 grid-cols-2 items-center gap-5 overflow-hidden rounded-[24px] bg-[#F5F5F7] p-5 transition-colors hover:bg-[#EFEFF2] sm:p-6 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08] dark:hover:bg-[#1D1D20]"
              >
                <div className="flex h-full items-center justify-center">
                  <div className="w-full overflow-hidden rounded-[18px] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.24)] ring-1 ring-black/[0.08] transition-transform duration-300 group-hover:scale-[1.02] dark:ring-white/[0.12]">
                    <div className="relative aspect-[9/17.5] w-full overflow-hidden">
                      <ThemedScreenshot
                        platform="ios"
                        file="04-progress-home.jpg"
                        locale={locale}
                        theme={theme}
                        fallbackSrc="/showcase/ios/04-progress-home.jpg"
                        alt={redesignCopy.iosBadge}
                        width={390}
                        height={844}
                        loading="eager"
                        className="block h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-center">
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#EC921A]/12 px-2.5 py-1 text-[11px] font-semibold text-[#B4690E] dark:bg-[#F5A623]/15 dark:text-[#F5A623]">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{redesignCopy.tags[3]}</span>
                  </span>
                  <p className="mt-3 text-lg font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-xl dark:text-[#F5F5F7]">
                    {redesignCopy.iosBadge}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#0066CC] group-hover:underline sm:text-sm dark:text-[#2997FF]">
                    <span>{redesignCopy.exploreCheck}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
