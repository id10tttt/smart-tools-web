import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Download } from 'lucide-react'
import { DesktopShowcase } from '../components/DesktopShowcase'
import type { SiteTheme } from '../config/screenshots'
import { homepageRedesignCopy } from '../i18n/homepageRedesign'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale } from '../i18n/types'

interface DesktopDetailPageProps {
  pageCopy: ProductPageCopy
  locale: Locale
  theme: SiteTheme
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

export function DesktopDetailPage({
  pageCopy,
  locale,
  theme,
  onJumpToManual,
}: DesktopDetailPageProps) {
  const detail = homepageRedesignCopy[locale].detailPages
  const cta = homepageRedesignCopy[locale].closingCta

  return (
    <>
      <section className="bg-white pb-10 pt-10 sm:pb-14 sm:pt-14 dark:bg-black">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{detail.backToOverview}</span>
          </Link>

          <div className="mx-auto mt-6 max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0066CC] dark:text-[#2997FF]">
              {detail.desktopEyebrow}
            </p>
            <h1 className="mt-3 text-balance text-3xl font-bold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
              {detail.desktopTitle}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-[1.6] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
              {detail.desktopSubtitle}
            </p>
            <div className="mt-7 flex justify-center">
              <Link to="/downloads#desktop" className="apple-btn-primary px-7 py-3 text-sm">
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{cta.downloadsBtn}</span>
                <ArrowRight className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <DesktopShowcase
        copy={pageCopy.desktopTools}
        locale={locale}
        theme={theme}
        onJumpToManual={onJumpToManual}
      />
    </>
  )
}
