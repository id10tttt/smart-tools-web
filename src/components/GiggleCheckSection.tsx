import { Link } from 'react-router-dom'
import { ArrowUpRight, ExternalLink, Globe2, Info } from 'lucide-react'
import type { AppStoreResolution } from '../config/releases'
import type { SiteTheme } from '../config/screenshots'
import {
  INSPECTION_43_GROUPS,
  INSPECTION_CATALOG_COPY,
  pickInspectionLabel,
} from '../i18n/inspectionItems'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale } from '../i18n/types'
import { AppleIcon } from './PlatformIcons'
import { ThemedScreenshot } from './ThemedScreenshot'

interface GiggleCheckSectionProps {
  copy: ProductPageCopy['giggleCheck']
  locale: Locale
  theme: SiteTheme
  iosStore: AppStoreResolution
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

const IOS_STEP_SHOTS = [
  { file: '04-progress-home.jpg', fallback: '/showcase/ios/04-progress-home.jpg' },
  { file: '06-touchscreen.jpg', fallback: '/showcase/ios/06-touchscreen.jpg' },
  { file: '12-inspection-report.jpg', fallback: '/showcase/ios/12-inspection-report.jpg' },
] as const

export function GiggleCheckSection({
  copy,
  locale,
  theme,
  iosStore,
  onJumpToManual,
}: GiggleCheckSectionProps) {
  const catalogCopy = INSPECTION_CATALOG_COPY[locale]

  return (
    <section
      id="giggle-check"
      className="scroll-mt-14 bg-white py-16 sm:py-24 lg:py-32 dark:bg-black"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
            {copy.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.55] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {copy.subtitle}
          </p>
        </div>

        {/* 3 Real iPhone Device Frames: Overview -> Sample Test -> Report */}
        <div className="mt-10 grid grid-cols-1 gap-7 sm:mt-14 md:grid-cols-3 lg:mt-20 lg:gap-10">
          {copy.steps.map((item, idx) => (
            <article key={item.step} className="flex flex-col">
              {/* iPhone Screenshot (linked to locale & theme) */}
              <div className="flex justify-center rounded-[24px] bg-[#F5F5F7] px-4 py-6 sm:rounded-[28px] sm:px-6 sm:py-8 dark:bg-[#161617]">
                <div className="w-full max-w-[216px] overflow-hidden rounded-[22px] shadow-[0_18px_46px_-14px_rgba(0,0,0,0.2)] sm:max-w-[236px] sm:rounded-[24px] dark:shadow-[0_22px_54px_-14px_rgba(0,0,0,0.75)]">
                  <div className="relative aspect-[9/19.5] w-full overflow-hidden">
                    <ThemedScreenshot
                      platform="ios"
                      file={IOS_STEP_SHOTS[idx].file}
                      locale={locale}
                      theme={theme}
                      fallbackSrc={IOS_STEP_SHOTS[idx].fallback}
                      alt={item.alt}
                      width={390}
                      height={844}
                      loading="lazy"
                      className="block h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Caption */}
              <div className="mt-5 px-1">
                <p className="text-xs font-semibold tracking-[0.04em] text-[#0066CC] dark:text-[#2997FF]">
                  {item.step}
                </p>
                <h3 className="mt-1.5 text-lg font-semibold tracking-[-0.015em] text-[#1D1D1F] sm:text-xl dark:text-[#F5F5F7]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Complete 43-Item Inspection Matrix (each item links to manual criteria) */}
        <div className="mt-14 rounded-[24px] bg-[#F5F5F7] p-5 sm:mt-20 sm:rounded-[28px] sm:p-8 lg:p-10 dark:bg-[#161617]">
          <div className="flex flex-col justify-between gap-3 border-b border-black/[0.06] pb-6 sm:flex-row sm:items-end dark:border-white/[0.08]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
                {catalogCopy.eyebrow}
              </p>
              <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-2xl dark:text-[#F5F5F7]">
                {catalogCopy.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                {catalogCopy.subtitle}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#6E6E73] ring-1 ring-black/[0.06] sm:self-auto dark:bg-[#1D1D1F] dark:text-[#A1A1A6] dark:ring-white/[0.08]">
              <span>{catalogCopy.clickHint}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {INSPECTION_43_GROUPS.map((group) => (
              <div
                key={group.id}
                className={`rounded-2xl bg-white p-4 ring-1 ring-black/[0.05] sm:p-5 dark:bg-[#1D1D1F] dark:ring-white/[0.08] ${
                  group.id === 'cameras' ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/docs/ios/${group.chapterId}`}
                    className="group inline-flex items-center gap-1 text-sm font-semibold text-[#1D1D1F] transition-colors hover:text-[#0066CC] dark:text-[#F5F5F7] dark:hover:text-[#2997FF]"
                  >
                    <span>{pickInspectionLabel(group.title, locale)}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-45 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                  <span className="rounded-full bg-[#F5F5F7] px-2 py-0.5 font-mono text-[11px] font-medium text-[#6E6E73] dark:bg-[#262629] dark:text-[#A1A1A6]">
                    {group.items.length} {catalogCopy.itemUnit}
                  </span>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <Link
                      key={item.key}
                      to={`/docs/ios/${item.chapterId}`}
                      className="group inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-2.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-[#0071E3] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-[#262629] dark:text-[#F5F5F7] dark:hover:bg-[#0071E3] dark:hover:text-white"
                    >
                      <span className="font-mono text-[10px] text-[#86868B] group-hover:text-white/80">
                        {String(item.index).padStart(2, '0')}
                      </span>
                      <span>{pickInspectionLabel(item.label, locale)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* App Store CTA + Manual CTA + Region Availability */}
        <div className="mx-auto mt-12 max-w-2xl text-center sm:mt-16">
          <div className="flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4">
            <a
              href={iosStore.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1D1D1F] px-7 py-3.5 text-[15px] font-medium text-white transition-all duration-200 hover:bg-black active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:w-auto dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white"
            >
              <AppleIcon className="h-4 w-4 shrink-0" />
              <span>{copy.appStoreCta}</span>
              <ExternalLink className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => onJumpToManual('ios', 'ios-flow')}
              className="apple-btn-secondary w-full px-7 py-3.5 text-[15px] sm:w-auto"
            >
              <span>{copy.manualCta}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[#F5F5F7] px-4 py-2.5 text-xs text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
            {iosStore.isChinaMainlandFallback ? (
              <>
                <Info className="h-3.5 w-3.5 shrink-0 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
                <span>{copy.regionNotice}</span>
              </>
            ) : (
              <>
                <Globe2 className="h-3.5 w-3.5 shrink-0 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
                <span>
                  {copy.storefrontNote}: <strong className="font-mono text-[#1D1D1F] dark:text-[#F5F5F7]">{iosStore.storefrontCode}</strong>
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
