import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Download } from 'lucide-react'
import { DesktopShowcase } from '../components/DesktopShowcase'
import { GiggleCheckSection } from '../components/GiggleCheckSection'
import { GigglePdaSection } from '../components/GigglePdaSection'
import { Hero } from '../components/Hero'
import type { SiteTheme } from '../config/screenshots'
import type { AppStoreResolution } from '../config/releases'
import type { DesktopManifest } from '../hooks/useManifests'
import type { DesktopTabKey, DetectedPlatform } from '../hooks/usePlatformDetect'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'
import type { SiteRouteCopy } from '../i18n/siteRoutes'
import type { Locale, Translations } from '../i18n/types'

interface OverviewPageProps {
  t: Translations
  pageCopy: ProductPageCopy
  routeCopy: SiteRouteCopy
  locale: Locale
  theme: SiteTheme
  platform: DetectedPlatform
  initialDesktopTab: DesktopTabKey
  desktop: DesktopManifest | null
  iosStore: AppStoreResolution
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

export function OverviewPage({
  t,
  pageCopy,
  routeCopy,
  locale,
  theme,
  platform,
  initialDesktopTab,
  desktop,
  iosStore,
  onJumpToManual,
}: OverviewPageProps) {
  return (
    <>
      {/* 1. Hero: Batch Activate iPhone -> Auto-Generate Excel */}
      <Hero
        t={t}
        copy={pageCopy.hero}
        locale={locale}
        theme={theme}
        platform={platform}
        initialDesktopTab={initialDesktopTab}
        desktop={desktop}
      />

      {/* 2. Desktop Tools: Batch Activate & Excel, USB Readout, Label Printing */}
      <DesktopShowcase
        copy={pageCopy.desktopTools}
        locale={locale}
        theme={theme}
        onJumpToManual={onJumpToManual}
      />

      {/* 3. Giggle Check: iOS Functional Tests, Cosmetic Grading & Report */}
      <GiggleCheckSection
        copy={pageCopy.giggleCheck}
        locale={locale}
        theme={theme}
        iosStore={iosStore}
        onJumpToManual={onJumpToManual}
      />

      {/* 4. Giggle ERP & PDA: End-to-End Procurement-to-Outbound Operations */}
      <GigglePdaSection
        copy={pageCopy.gigglePda}
        locale={locale}
        onJumpToManual={onJumpToManual}
      />

      {/* 5. Closing CTA Strip -> Downloads & User Manuals */}
      <section className="bg-white py-16 sm:py-24 dark:bg-black">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <div className="apple-card mx-auto max-w-4xl px-6 py-10 text-center sm:px-12 sm:py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
              {routeCopy.overviewCta.eyebrow}
            </p>
            <h2 className="mt-3 text-balance text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl sm:leading-[1.12] dark:text-[#F5F5F7]">
              {routeCopy.overviewCta.title}
            </h2>
            <p className="mx-auto mt-3.5 max-w-xl text-pretty text-sm leading-[1.6] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
              {routeCopy.overviewCta.subtitle}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                to="/downloads"
                className="apple-btn-primary w-full px-7 py-3 text-sm sm:w-auto"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{routeCopy.overviewCta.downloadsBtn}</span>
                <ArrowRight className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true" />
              </Link>
              <Link
                to="/docs"
                className="apple-btn-secondary w-full px-7 py-3 text-sm sm:w-auto"
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{routeCopy.overviewCta.docsBtn}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
