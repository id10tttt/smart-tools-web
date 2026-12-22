import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Code2, Download, Search } from 'lucide-react'
import { DesktopBentoSection } from '../components/DesktopBentoSection'
import { GiggleCheckSection } from '../components/GiggleCheckSection'
import { Hero } from '../components/Hero'
import { InsideGiggleTechSection } from '../components/InsideGiggleTechSection'
import { InstallGuide } from '../components/InstallGuide'
import { WhatsAppIcon } from '../components/PlatformIcons'
import { Reveal } from '../components/Reveal'
import type { AppStoreResolution } from '../config/releases'
import type { SiteTheme } from '../config/screenshots'
import type { DesktopManifest } from '../hooks/useManifests'
import type { DesktopTabKey, DetectedPlatform } from '../hooks/usePlatformDetect'
import { contactPageCopy } from '../i18n/contact'
import { homepageRedesignCopy } from '../i18n/homepageRedesign'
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
  locale,
  theme,
  platform,
  initialDesktopTab,
  desktop,
  iosStore,
  onJumpToManual,
}: OverviewPageProps) {
  const navigate = useNavigate()
  const redesign = homepageRedesignCopy[locale]
  const contactCopy = contactPageCopy[locale]
  const [quickImei, setQuickImei] = useState('')

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cleaned = quickImei.replace(/\s+/g, '')
    if (cleaned) {
      navigate(`/report?imei=${encodeURIComponent(cleaned)}`)
    } else {
      navigate('/report')
    }
  }

  return (
    <>
      {/* Hero: Focused on Software Products */}
      <Hero
        t={t}
        copy={pageCopy.hero}
        redesignCopy={redesign.hero}
        locale={locale}
        theme={theme}
        platform={platform}
        initialDesktopTab={initialDesktopTab}
        desktop={desktop}
      />

      {/* Chapter 01 Divider: PRODUCTS */}
      <div className="border-t border-black/[0.06] bg-white pt-16 sm:pt-20 dark:border-white/[0.08] dark:bg-black">
        <div className="mx-auto max-w-[1280px] px-4 text-center sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
            {redesign.productsSection.eyebrow}
          </p>
          <p className="mt-2 text-lg font-medium text-[#1D1D1F] sm:text-xl dark:text-[#F5F5F7]">
            {redesign.productsSection.title}
          </p>
        </div>
      </div>

      {/* 01-A. Giggle Desktop: Asymmetric Bento Grid */}
      <DesktopBentoSection
        copy={redesign.desktopBento}
        locale={locale}
        theme={theme}
        onJumpToManual={onJumpToManual}
      />

      {/* 01-B. Giggle Check: 43-Point Compact Showcase + Collapsible Matrix */}
      <GiggleCheckSection
        copy={pageCopy.giggleCheck}
        compactCopy={redesign.checkCompact}
        locale={locale}
        theme={theme}
        iosStore={iosStore}
        onJumpToManual={onJumpToManual}
        compact
      />

      {/* Brand Manifesto Transition: Products -> Inside GiggleTech */}
      <section className="bg-white py-20 sm:py-28 lg:py-32 dark:bg-black">
        <Reveal className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
            {redesign.manifesto.eyebrow}
          </p>
          <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.028em] text-[#1D1D1F] sm:text-[42px] dark:text-[#F5F5F7]">
            {redesign.manifesto.title}
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-pretty text-base leading-[1.7] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {redesign.manifesto.body}
          </p>
        </Reveal>
      </section>

      {/* Chapter 02: INSIDE GIGGLETECH (Dark Control Architecture + Device Passport) */}
      <InsideGiggleTechSection
        copy={redesign.insideGiggleTech}
        passportCopy={redesign.devicePassport}
      />

      {/* Quick IMEI Report Lookup Strip */}
      <section className="bg-[#F5F5F7] py-16 sm:py-24 dark:bg-[#111113]">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-balance text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
            {redesign.reportStrip.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-[1.6] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
            {redesign.reportStrip.subtitle}
          </p>

          <form
            onSubmit={handleReportSubmit}
            className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#6E6E73] dark:text-[#A1A1A6]"
                aria-hidden="true"
              />
              <input
                type="text"
                inputMode="numeric"
                value={quickImei}
                onChange={(e) => setQuickImei(e.target.value)}
                placeholder={redesign.reportStrip.placeholder}
                aria-label={redesign.reportStrip.placeholder}
                className="h-12 w-full rounded-full border border-black/[0.1] bg-white pr-4 pl-11 font-mono text-sm text-[#1D1D1F] placeholder:font-sans placeholder:text-[#6E6E73] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 dark:border-white/[0.14] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:placeholder:text-[#A1A1A6]"
              />
            </div>
            <button
              type="submit"
              className="apple-btn-primary h-12 shrink-0 px-7 text-sm"
            >
              <span>{redesign.reportStrip.button}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </Reveal>
      </section>

      {/* Frequently Asked Questions (QA) */}
      <InstallGuide t={t} />

      {/* Closing CTA Strip: Public Software, Docs & API */}
      <section className="border-t border-black/[0.06] bg-[#F5F5F7] py-20 sm:py-28 dark:border-white/[0.08] dark:bg-[#111113]">
        <Reveal className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0066CC] dark:text-[#2997FF]">
              {redesign.closingCta.eyebrow}
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-5xl dark:text-[#F5F5F7]">
              {redesign.closingCta.title}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-[1.6] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
              {redesign.closingCta.subtitle}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                to="/downloads"
                className="apple-btn-primary w-full px-7 py-3.5 text-sm sm:w-auto"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{redesign.closingCta.downloadsBtn}</span>
                <ArrowRight className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true" />
              </Link>
              <Link
                to="/docs"
                className="apple-btn-secondary w-full px-6 py-3.5 text-sm sm:w-auto"
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{redesign.closingCta.docsBtn}</span>
              </Link>
              <Link
                to="/api"
                className="apple-btn-secondary w-full px-6 py-3.5 text-sm sm:w-auto"
              >
                <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{redesign.closingCta.apiBtn}</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              <span>{contactCopy.homePrompt}</span>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 font-medium text-emerald-700 transition-colors hover:underline dark:text-emerald-400"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>{contactCopy.homeLink}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
