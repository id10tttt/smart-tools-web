import { ArrowDown, ArrowRight, CheckCircle2, ChevronRight, Download, FileSpreadsheet } from 'lucide-react'
import type { SiteTheme } from '../config/screenshots'
import type { DesktopManifest } from '../hooks/useManifests'
import type { DesktopTabKey, DetectedPlatform } from '../hooks/usePlatformDetect'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale, Translations } from '../i18n/types'
import { AppleIcon, LinuxIcon, WindowsIcon } from './PlatformIcons'
import { ThemedScreenshot } from './ThemedScreenshot'

interface HeroProps {
  t: Translations
  copy: ProductPageCopy['hero']
  locale: Locale
  theme: SiteTheme
  platform: DetectedPlatform
  initialDesktopTab: DesktopTabKey
  desktop: DesktopManifest | null
}

const EXCEL_PREVIEW_ROWS = [
  {
    model: 'iPhone 13',
    colorRegion: 'Midnight · F/A',
    imei: '351843193226410',
    storage: '128 GB',
    battery: '99%',
    cycles: '27',
    status: 'Activated',
  },
  {
    model: 'iPhone 16 Pro Max',
    colorRegion: 'Desert Titanium · VC/A',
    imei: '357343966270954',
    storage: '1 TB',
    battery: '90%',
    cycles: '540',
    status: 'Activated',
  },
]

export function Hero({ t, copy, locale, theme, platform, initialDesktopTab, desktop }: HeroProps) {
  const isDesktopOs =
    platform === 'macos_arm64' ||
    platform === 'macos_x86_64' ||
    platform === 'win' ||
    platform === 'linux'

  const targetKey: DesktopTabKey = isDesktopOs ? platform : initialDesktopTab
  const entry = desktop?.[targetKey]
  const directDownloadUrl = entry?.installer?.download_url || entry?.download_url || '#downloads'

  const renderPlatformIcon = () => {
    if (targetKey === 'win') return <WindowsIcon className="h-4 w-4 shrink-0" />
    if (targetKey === 'linux') return <LinuxIcon className="h-4 w-4 shrink-0" />
    return <AppleIcon className="h-4 w-4 shrink-0" />
  }

  return (
    <section className="bg-white pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pb-32 lg:pt-24 dark:bg-black">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#1D1D1F] sm:text-[52px] sm:leading-[1.08] lg:text-[64px] xl:text-[72px] dark:text-[#F5F5F7]">
            {copy.title}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-pretty text-[15px] leading-[1.55] text-[#6E6E73] sm:mt-6 sm:text-[21px] sm:leading-[1.42] dark:text-[#A1A1A6]">
            {copy.subtitle}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:mt-10 sm:flex-row sm:gap-4">
            <a
              href={isDesktopOs ? directDownloadUrl : '#downloads'}
              className="apple-btn-primary w-full px-7 py-3.5 text-[15px] sm:w-auto"
            >
              {isDesktopOs && renderPlatformIcon()}
              <span>{copy.downloadDesktop}</span>
              <Download className="h-4 w-4 shrink-0 opacity-90" aria-hidden="true" />
            </a>

            <a
              href="#giggle-check"
              className="apple-btn-secondary w-full px-7 py-3.5 text-[15px] sm:w-auto"
            >
              <span>{copy.viewMobileCheck}</span>
              <ChevronRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
            </a>
          </div>

          {/* Platform recommendation + manual platform selector link */}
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
            <a href="#downloads" className="apple-link text-xs font-medium">
              {copy.otherPlatforms}
            </a>
          </div>
        </div>

        {/* Fixed Wide Hero Visual: Batch Activation -> Generated Excel */}
        <div className="mt-12 sm:mt-16 lg:mt-20">
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
            {/* Left (Primary): Desktop Batch Activation Screenshot (linked to locale & theme) */}
            <div className="flex items-center lg:col-span-7 xl:col-span-7">
              <div className="relative aspect-[1280/820] w-full overflow-hidden rounded-[16px] ring-1 ring-black/[0.06] shadow-[0_16px_48px_-16px_rgba(0,0,0,0.12)] sm:rounded-[20px] dark:ring-white/[0.1] dark:shadow-[0_24px_64px_-20px_rgba(0,0,0,0.8)]">
                <ThemedScreenshot
                  platform="desktop"
                  file="04-batch-activation.jpg"
                  locale={locale}
                  theme={theme}
                  fallbackSrc="/showcase/01-activate-reset.png"
                  alt={copy.windowTitle}
                  width={1280}
                  height={820}
                  loading="eager"
                  fetchPriority="high"
                  className="block h-full w-full object-cover object-top"
                />
              </div>
            </div>

            {/* Mobile Flow Connector */}
            <div className="flex items-center justify-center gap-2 py-0.5 text-xs font-medium text-[#0066CC] lg:hidden dark:text-[#2997FF]">
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
              <span>{copy.flowLabel}</span>
            </div>

            {/* Right (Output): Generated Excel Sheet Card */}
            <div className="flex flex-col lg:col-span-5 xl:col-span-5">
              <div className="flex h-full flex-col justify-between overflow-hidden rounded-[20px] bg-[#F5F5F7] p-5 ring-1 ring-black/[0.06] sm:rounded-[24px] sm:p-6 dark:bg-[#161617] dark:ring-white/[0.1]">
                <div>
                  {/* Flow Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3]/10 px-3 py-1 text-xs font-medium text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                      <ArrowRight className="hidden h-3.5 w-3.5 lg:inline" aria-hidden="true" />
                      <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.flowLabel}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                      Records
                    </span>
                  </div>

                  {/* Workbook Header */}
                  <div className="mt-4">
                    <p className="font-mono text-sm font-semibold text-[#1D1D1F] sm:text-[15px] dark:text-[#F5F5F7]">
                      {copy.excelTitle}
                    </p>
                    <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      {copy.excelSubtitle}
                    </p>
                  </div>

                  {/* Real Excel Rows Preview */}
                  <div className="mt-5 overflow-x-auto rounded-2xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                    <div className="min-w-[310px]">
                      {/* Column Header Row */}
                      <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,0.65fr)_minmax(0,0.7fr)_minmax(0,0.9fr)] gap-2 border-b border-black/[0.06] bg-[#FAFAFC] px-3 py-2.5 text-[11px] font-semibold text-[#6E6E73] sm:px-3.5 dark:border-white/[0.08] dark:bg-[#262629] dark:text-[#A1A1A6]">
                        <span>{copy.excelCols.model}</span>
                        <span>{copy.excelCols.storage}</span>
                        <span>{copy.excelCols.battery}</span>
                        <span className="text-right">{copy.excelCols.status}</span>
                      </div>

                      {/* Data Rows */}
                      <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {EXCEL_PREVIEW_ROWS.map((row) => (
                          <div
                            key={row.imei}
                            className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,0.65fr)_minmax(0,0.7fr)_minmax(0,0.9fr)] items-center gap-2 px-3 py-3 text-xs sm:px-3.5 sm:py-3.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                                {row.model}
                              </p>
                              <p className="truncate text-[10.5px] text-[#6E6E73] dark:text-[#A1A1A6]">
                                {row.colorRegion}
                              </p>
                              <p className="truncate font-mono text-[10px] text-[#6E6E73] dark:text-[#A1A1A6]">
                                {row.imei}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] tabular-nums text-[#1D1D1F] sm:text-[11.5px] dark:text-[#F5F5F7]">
                              {row.storage}
                            </span>
                            <div className="font-mono tabular-nums">
                              <p className="text-[11px] font-medium text-[#1D1D1F] sm:text-[11.5px] dark:text-[#F5F5F7]">
                                {row.battery}
                              </p>
                              <p className="text-[10px] text-[#6E6E73] dark:text-[#A1A1A6]">
                                {row.cycles}c
                              </p>
                            </div>
                            <div className="flex justify-end">
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 sm:text-[11px] dark:bg-emerald-400/15 dark:text-emerald-300">
                                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span className="truncate">{copy.statusActivated}</span>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom summary bar inside Excel card */}
                <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-3.5 text-xs text-[#6E6E73] dark:border-white/[0.08] dark:text-[#A1A1A6]">
                  <span className="font-mono">19 columns · IMEI · S/N · JSON</span>
                  <span className="font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                    .xlsx
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
