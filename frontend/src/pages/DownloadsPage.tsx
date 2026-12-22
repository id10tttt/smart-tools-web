import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen } from 'lucide-react'
import { DesktopCard } from '../components/DesktopCard'
import { InstallGuide } from '../components/InstallGuide'
import { MobileCards } from '../components/MobileCards'
import type { AppStoreResolution } from '../config/releases'
import type { AndroidManifest, DesktopManifest } from '../hooks/useManifests'
import type { DesktopTabKey } from '../hooks/usePlatformDetect'
import { homepageRedesignCopy } from '../i18n/homepageRedesign'
import type { ProductPageCopy } from '../i18n/productPage'
import type { SiteRouteCopy } from '../i18n/siteRoutes'
import type { Locale, Translations } from '../i18n/types'

interface DownloadsPageProps {
  t: Translations
  pageCopy: ProductPageCopy
  routeCopy: SiteRouteCopy
  locale: Locale
  desktop: DesktopManifest | null
  android: AndroidManifest | null
  loading: boolean
  desktopError: boolean
  androidError: boolean
  onRetry: () => void
  initialDesktopTab: DesktopTabKey
  iosStore: AppStoreResolution
  isWeChat: boolean
}

export function DownloadsPage({
  t,
  pageCopy,
  routeCopy,
  locale,
  desktop,
  android,
  loading,
  desktopError,
  androidError,
  onRetry,
  initialDesktopTab,
  iosStore,
  isWeChat,
}: DownloadsPageProps) {
  const downloadGroups = homepageRedesignCopy[locale].downloadsGroups
  return (
    <>
      <section
        id="downloads"
        className="bg-white pb-16 pt-10 sm:pb-24 sm:pt-14 dark:bg-black"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          {/* Compact Page Header with Quick Section Anchors */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
              {pageCopy.downloads.eyebrow}
            </p>
            <h1 className="mt-2.5 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
              {pageCopy.downloads.title}
            </h1>
            <p className="mt-3.5 text-pretty text-base leading-[1.55] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
              {pageCopy.downloads.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <a
                href="#desktop"
                className="rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
              >
                {routeCopy.downloadsPage.quickDesktop}
              </a>
              <a
                href="#mobile"
                className="rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
              >
                {routeCopy.downloadsPage.quickMobile}
              </a>
              <a
                href="#guide"
                className="rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
              >
                {routeCopy.downloadsPage.quickGuide}
              </a>
            </div>
          </div>

          <div className="mt-10 sm:mt-14">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
              <span>{downloadGroups.publicBadge}</span>
            </div>
            <DesktopCard
              t={t}
              heading={pageCopy.downloads.desktopHeading}
              manifest={desktop}
              loading={loading}
              error={desktopError}
              onRetry={onRetry}
              initialTab={initialDesktopTab}
            />

            <MobileCards
              t={t}
              heading={pageCopy.downloads.mobileHeading}
              pdaRequirementNote={pageCopy.downloads.pdaRequirementNote}
              publicBadge={downloadGroups.publicBadge}
              internalBadge={downloadGroups.internalBadge}
              android={android}
              loading={loading}
              androidError={androidError}
              onRetry={onRetry}
              iosStore={iosStore}
              isWeChat={isWeChat}
            />
          </div>
        </div>
      </section>

      {/* Install FAQ / Notes (preserves #guide anchor) */}
      <InstallGuide t={t} />

      {/* Next-Step Banner -> User Manuals */}
      <section className="border-t border-black/[0.06] bg-[#F5F5F7] py-12 sm:py-16 dark:border-white/[0.08] dark:bg-[#161617]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-5 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[#1D1D1F] sm:text-xl dark:text-[#F5F5F7]">
              {routeCopy.downloadsPage.docsBannerTitle}
            </h2>
            <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              {routeCopy.downloadsPage.docsBannerSubtitle}
            </p>
          </div>
          <Link
            to="/docs"
            className="apple-btn-primary shrink-0 px-6 py-2.5 text-sm"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{routeCopy.downloadsPage.docsBannerCta}</span>
            <ArrowRight className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  )
}
