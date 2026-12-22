import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { DevicePassportCard } from '../components/DevicePassportCard'
import { GigglePdaSection } from '../components/GigglePdaSection'
import { homepageRedesignCopy } from '../i18n/homepageRedesign'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale } from '../i18n/types'

interface LifecycleDetailPageProps {
  pageCopy: ProductPageCopy
  locale: Locale
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

export function LifecycleDetailPage({
  pageCopy,
  locale,
  onJumpToManual,
}: LifecycleDetailPageProps) {
  const detail = homepageRedesignCopy[locale].detailPages

  return (
    <>
      <section className="bg-white pb-12 pt-10 text-[#1D1D1F] sm:pb-16 sm:pt-14 dark:bg-[#0B111C] dark:text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F] dark:text-[#94A3B8] dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{detail.backToOverview}</span>
          </Link>

          <div className="mx-auto mt-6 max-w-3xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0066CC] dark:text-[#8EA2C0]">
              {detail.lifecycleEyebrow}
            </p>
            <h1 className="mt-3 text-balance text-3xl font-bold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.1] dark:text-white">
              {detail.lifecycleTitle}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-[1.6] text-[#6E6E73] sm:text-lg dark:text-[#94A3B8]">
              {detail.lifecycleSubtitle}
            </p>
          </div>
        </div>
      </section>

      <GigglePdaSection
        copy={pageCopy.gigglePda}
        locale={locale}
        onJumpToManual={onJumpToManual}
      />

      {/* Real ERP Traceability Proof (Sanitized) */}
      <section className="bg-white py-14 sm:py-20 dark:bg-[#0B111C]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <div className="mx-auto max-w-4xl">
            <DevicePassportCard copy={homepageRedesignCopy[locale].devicePassport} />
          </div>
        </div>
      </section>
    </>
  )
}
