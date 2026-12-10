import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, CheckCircle2, ChevronRight, Download, FileSpreadsheet, GitCommitHorizontal } from 'lucide-react'
import type { SiteTheme } from '../config/screenshots'
import type { DesktopManifest } from '../hooks/useManifests'
import type { DesktopTabKey, DetectedPlatform } from '../hooks/usePlatformDetect'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale, Translations } from '../i18n/types'
import { heroTraceCopy } from '../i18n/warehouseFlow'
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
  const directDownloadUrl = entry?.installer?.download_url || entry?.download_url || null
  const trace = heroTraceCopy[locale]

  const renderPlatformIcon = () => {
    if (targetKey === 'win') return <WindowsIcon className="h-4 w-4 shrink-0" />
    if (targetKey === 'linux') return <LinuxIcon className="h-4 w-4 shrink-0" />
    return <AppleIcon className="h-4 w-4 shrink-0" />
  }

  return (
    <section className="bg-white pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16 dark:bg-black">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Top Row: Pixel-Aligned 7/5 Split Hero (Left: Value Prop + CTAs, Right: IMEI Traceability Flow) */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left (7 cols): Editorial Headline & CTAs */}
          <div className="text-center lg:col-span-7 lg:pr-6 lg:text-left">
            <h1 className="text-balance text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#1D1D1F] sm:text-[48px] sm:leading-[1.08] lg:text-[56px] xl:text-[64px] dark:text-[#F5F5F7]">
              {copy.title}
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-pretty text-[15px] leading-[1.55] text-[#6E6E73] sm:mt-5 sm:text-[19px] sm:leading-[1.45] lg:mx-0 dark:text-[#A1A1A6]">
              {copy.subtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:mt-8 sm:flex-row sm:gap-4 lg:justify-start">
              {isDesktopOs && directDownloadUrl ? (
                <a
                  href={directDownloadUrl}
                  className="apple-btn-primary w-full px-7 py-3.5 text-[15px] sm:w-auto"
                >
                  {renderPlatformIcon()}
                  <span>{copy.downloadDesktop}</span>
                  <Download className="h-4 w-4 shrink-0 opacity-90" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  to="/downloads"
                  className="apple-btn-primary w-full px-7 py-3.5 text-[15px] sm:w-auto"
                >
                  {isDesktopOs && renderPlatformIcon()}
                  <span>{copy.downloadDesktop}</span>
                  <Download className="h-4 w-4 shrink-0 opacity-90" aria-hidden="true" />
                </Link>
              )}

              <a
                href="#giggle-check"
                className="apple-btn-secondary w-full px-7 py-3.5 text-[15px] sm:w-auto"
              >
                <span>{copy.viewMobileCheck}</span>
                <ChevronRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
              </a>
            </div>

            {/* Platform recommendation + manual platform selector link */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#6E6E73] lg:justify-start dark:text-[#A1A1A6]">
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
          </div>

          {/* Right (5 cols): IMEI End-to-End Traceability Information Flow Card */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-[20px] bg-[#F5F5F7] p-4 ring-1 ring-black/[0.06] sm:rounded-[24px] sm:p-5 dark:bg-[#161617] dark:ring-white/[0.1]">
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3]/10 px-2.5 py-1 text-xs font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                  <GitCommitHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{trace.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  <span>{trace.status}</span>
                </span>
              </div>

              {/* 5-Node Interactive Traceability Timeline */}
              <ol className="relative mt-3.5 space-y-2">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-5 bottom-5 left-6 z-0 w-px bg-[#0071E3]/25 dark:bg-[#2997FF]/30"
                />
                {trace.nodes.map((node) => (
                  <li key={node.step} className="relative z-10">
                    <a
                      href={node.href}
                      className="group flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-black/[0.05] transition-all duration-150 hover:bg-[#0071E3]/[0.05] hover:ring-[#0071E3]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-[#1D1D1F] dark:ring-white/[0.08] dark:hover:bg-[#262629] dark:hover:ring-[#2997FF]/35"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0071E3]/10 font-mono text-[11px] font-semibold leading-none text-[#0066CC] transition-colors group-hover:bg-[#0071E3] group-hover:text-white dark:bg-[#2997FF]/15 dark:text-[#2997FF] dark:group-hover:bg-[#2997FF] dark:group-hover:text-white">
                        {node.step}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                            {node.title}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-[#86868B]">
                            {node.terminal}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                          {node.meta}
                        </p>
                      </div>
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 text-[#86868B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0066CC] dark:group-hover:text-[#2997FF]"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Fixed Wide Hero Visual: Batch Activation -> Generated Excel */}
        <div className="mt-8 sm:mt-10 lg:mt-12">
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
