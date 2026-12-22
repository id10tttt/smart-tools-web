import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Camera,
  ChevronDown,
  ExternalLink,
  Globe2,
  Info,
  Mic,
  Power,
  ScanFace,
  Smartphone,
  Wifi,
} from 'lucide-react'
import type { AppStoreResolution } from '../config/releases'
import type { SiteTheme } from '../config/screenshots'
import type { HomepageRedesignCopy } from '../i18n/homepageRedesign'
import {
  INSPECTION_43_GROUPS,
  INSPECTION_CATALOG_COPY,
  pickInspectionLabel,
} from '../i18n/inspectionItems'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale } from '../i18n/types'
import { AppleIcon } from './PlatformIcons'
import { Reveal } from './Reveal'
import { ThemedScreenshot } from './ThemedScreenshot'

interface GiggleCheckSectionProps {
  copy: ProductPageCopy['giggleCheck']
  compactCopy?: HomepageRedesignCopy['checkCompact']
  locale: Locale
  theme: SiteTheme
  iosStore: AppStoreResolution
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
  compact?: boolean
}

const IOS_STEP_SHOTS = [
  { file: '04-progress-home.jpg', fallback: '/showcase/ios/04-progress-home.jpg' },
  { file: '06-touchscreen.jpg', fallback: '/showcase/ios/06-touchscreen.jpg' },
  { file: '12-inspection-report.jpg', fallback: '/showcase/ios/12-inspection-report.jpg' },
] as const

const GROUP_ICONS: Record<string, typeof Wifi> = {
  connectivity: Wifi,
  display: Smartphone,
  buttons: Power,
  sensors: ScanFace,
  audio: Mic,
  cameras: Camera,
  appearance: BatteryCharging,
}

export function GiggleCheckSection({
  copy,
  compactCopy,
  locale,
  theme,
  iosStore,
  onJumpToManual,
  compact = false,
}: GiggleCheckSectionProps) {
  const catalogCopy = INSPECTION_CATALOG_COPY[locale]
  const [expanded, setExpanded] = useState(!compact)

  return (
    <section
      id="giggle-check"
      className="scroll-mt-14 bg-[#F5F5F7] py-20 sm:py-28 lg:py-32 dark:bg-[#111113]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Header */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#B4690E] dark:text-[#F5A623]">
            {compact && compactCopy ? compactCopy.eyebrow : copy.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-[44px] sm:leading-[1.1] dark:text-[#F5F5F7]">
            {compact && compactCopy ? compactCopy.title : copy.title}
          </h2>

          {compact && compactCopy ? (
            <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-4">
              <div className="inline-flex items-baseline gap-1.5">
                <span className="font-mono text-5xl font-bold tracking-[-0.04em] text-[#1D1D1F] tabular-nums sm:text-6xl dark:text-[#F5F5F7]">
                  {compactCopy.statNumber}
                </span>
                <span className="text-xl font-semibold text-[#B4690E] dark:text-[#F5A623]">
                  {compactCopy.statUnit}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="hidden h-7 w-px bg-black/10 sm:inline-block dark:bg-white/15"
              />
              <p className="text-sm font-medium text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
                {compactCopy.statBreakdown}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-pretty text-base leading-[1.6] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
              {copy.subtitle}
            </p>
          )}
        </Reveal>

        {/* 3 Real iPhone Device Frames: Overview -> Sample Test -> Report */}
        <div className="mt-12 grid grid-cols-1 gap-7 sm:mt-16 md:grid-cols-3 lg:gap-8">
          {copy.steps.map((item, idx) => (
            <Reveal key={item.step} delayMs={idx * 60}>
              <article className="flex flex-col">
                <div className="flex justify-center rounded-[24px] bg-white px-4 py-7 ring-1 ring-black/[0.04] sm:px-6 sm:py-8 dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                  <div className="w-full max-w-[216px] overflow-hidden rounded-[22px] shadow-[0_18px_44px_-14px_rgba(0,0,0,0.2)] sm:max-w-[232px] sm:rounded-[24px] dark:shadow-[0_22px_54px_-14px_rgba(0,0,0,0.75)]">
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

                <div className="mt-5 px-1">
                  <p className="text-xs font-semibold tracking-[0.04em] text-[#B4690E] dark:text-[#F5A623]">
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
            </Reveal>
          ))}
        </div>

        {/* 7-Category Summary Grid + Collapsible 43-Item Matrix */}
        <Reveal className="mt-14 rounded-[24px] bg-white p-6 ring-1 ring-black/[0.04] sm:mt-20 sm:p-8 lg:p-10 dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
          {/* 2-Column Category Pill Bars (matching reference) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            {INSPECTION_43_GROUPS.map((group) => {
              const Icon = GROUP_ICONS[group.id] || Wifi
              return (
                <Link
                  key={group.id}
                  to={`/docs/ios/${group.chapterId}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl bg-[#F5F5F7] px-5 py-4 transition-colors hover:bg-[#ECECF0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-[#262629] dark:hover:bg-[#2F2F33]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      className="h-[18px] w-[18px] shrink-0 text-[#6E6E73] transition-colors group-hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:group-hover:text-[#F5F5F7]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-medium text-[#1D1D1F] sm:text-[15px] dark:text-[#F5F5F7]">
                      {pickInspectionLabel(group.title, locale)}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-sm font-semibold text-[#1D1D1F] tabular-nums dark:text-[#F5F5F7]">
                    {group.items.length} {catalogCopy.itemUnit}
                  </span>
                </Link>
              )
            })}
          </div>

          {/* Full-width Pill Expand/Collapse Button */}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-black/[0.12] bg-white px-6 py-3.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:border-white/[0.16] dark:bg-transparent dark:text-[#F5F5F7] dark:hover:bg-white/[0.06]"
          >
            <span>
              {expanded
                ? compactCopy?.collapseChecklist || catalogCopy.eyebrow
                : compactCopy?.expandChecklist || catalogCopy.eyebrow}
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Expandable Complete 43-Item Matrix */}
          {expanded && (
            <div className="mt-7 border-t border-black/[0.06] pt-7 dark:border-white/[0.08]">
              <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                  {catalogCopy.subtitle}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span>{catalogCopy.clickHint}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {INSPECTION_43_GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className={`rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 dark:bg-[#161617] ${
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
                          className="h-3.5 w-3.5 opacity-50 transition-opacity group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </Link>
                      <span className="font-mono text-xs font-medium text-[#6E6E73] tabular-nums dark:text-[#A1A1A6]">
                        {group.items.length} {catalogCopy.itemUnit}
                      </span>
                    </div>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <Link
                          key={item.key}
                          to={`/docs/ios/${item.chapterId}`}
                          className="group inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-medium text-[#1D1D1F] ring-1 ring-black/[0.04] transition-colors hover:bg-[#0071E3] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-[#262629] dark:text-[#F5F5F7] dark:ring-white/[0.06] dark:hover:bg-[#0071E3] dark:hover:text-white"
                        >
                          <span className="font-mono text-[10px] text-[#6E6E73] group-hover:text-white/80 dark:text-[#A1A1A6]">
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
          )}
        </Reveal>

        {/* App Store CTA + Manual CTA + Detail Link + Region Availability */}
        <div className="mx-auto mt-12 max-w-2xl text-center sm:mt-14">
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

          {compact && compactCopy && (
            <div className="mt-5">
              <Link to="/check" className="apple-link text-sm font-medium">
                <span>{compactCopy.exploreDetailCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs text-[#6E6E73] ring-1 ring-black/[0.04] dark:bg-[#1D1D1F] dark:text-[#A1A1A6] dark:ring-white/[0.08]">
            {iosStore.isChinaMainlandFallback ? (
              <>
                <Info className="h-3.5 w-3.5 shrink-0 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
                <span>{copy.regionNotice}</span>
              </>
            ) : (
              <>
                <Globe2 className="h-3.5 w-3.5 shrink-0 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
                <span>
                  {copy.storefrontNote}:{' '}
                  <strong className="font-mono text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {iosStore.storefrontCode}
                  </strong>
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
