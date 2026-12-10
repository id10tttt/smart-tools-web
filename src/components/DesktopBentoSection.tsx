import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileSpreadsheet,
  Printer,
  Smartphone,
  Usb,
} from 'lucide-react'
import type { SiteTheme } from '../config/screenshots'
import type { HomepageRedesignCopy } from '../i18n/homepageRedesign'
import type { ManualTabKey } from '../i18n/manual'
import type { Locale } from '../i18n/types'
import { Reveal } from './Reveal'
import { ThemedScreenshot } from './ThemedScreenshot'

interface DesktopBentoSectionProps {
  copy: HomepageRedesignCopy['desktopBento']
  locale: Locale
  theme: SiteTheme
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

const DEMO_BATCH_DEVICES = [
  { model: 'iPhone 15 Pro', storage: '256 GB', batt: '98%', port: 'USB-01' },
  { model: 'iPhone 14', storage: '128 GB', batt: '96%', port: 'USB-02' },
  { model: 'iPhone 13', storage: '128 GB', batt: '99%', port: 'USB-03' },
]

export function DesktopBentoSection({
  copy,
  locale,
  theme,
  onJumpToManual,
}: DesktopBentoSectionProps) {
  return (
    <section
      id="desktop-tools"
      className="scroll-mt-14 bg-white py-16 sm:py-24 lg:py-28 dark:bg-black"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Header */}
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0066CC] dark:text-[#2997FF]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-[44px] sm:leading-[1.1] dark:text-[#F5F5F7]">
            {copy.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.6] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {copy.subtitle}
          </p>
        </Reveal>

        {/* Asymmetric 12-Col Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:mt-16 lg:grid-cols-12">
          {/* Card 1 (7 cols): Batch Activation */}
          <Reveal className="lg:col-span-7">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0066CC] ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:text-[#2997FF] dark:ring-white/[0.08]">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.batchActivate.pill}</span>
                </span>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[32px] sm:leading-[1.15] dark:text-[#F5F5F7]">
                  {copy.batchActivate.title}
                </h3>
                <p className="mt-3 max-w-lg text-sm leading-[1.65] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
                  {copy.batchActivate.description}
                </p>
              </div>

              {/* Clean Multi-Device Activation Queue Visual */}
              <div className="mt-8 space-y-2.5">
                {DEMO_BATCH_DEVICES.map((item) => (
                  <div
                    key={item.port}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-black/[0.04] dark:bg-[#1D1D1F] dark:ring-white/[0.06]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="rounded-lg bg-[#0071E3]/10 px-2 py-1 font-mono text-[11px] font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                        {item.port}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {item.model}
                        </p>
                        <p className="font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                          {item.storage} · Batt {item.batt}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Done</span>
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>

          {/* Card 2 (5 cols): USB Readout */}
          <Reveal delayMs={60} className="lg:col-span-5">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    <Usb className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.usbReadout.pill}</span>
                  </span>
                </div>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-[26px] dark:text-[#F5F5F7]">
                  {copy.usbReadout.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                  {copy.usbReadout.description}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {copy.usbReadout.fields.map((field) => (
                    <li
                      key={field}
                      className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#1D1D1F] ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:ring-white/[0.08]"
                    >
                      {field}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <ThemedScreenshot
                    platform="desktop"
                    file="05-idevice.jpg"
                    locale={locale}
                    theme={theme}
                    fallbackSrc="/showcase/04-idevice-inspect.jpg"
                    alt={copy.usbReadout.title}
                    width={1280}
                    height={820}
                    loading="lazy"
                    className="block h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </article>
          </Reveal>

          {/* Card 3 (5 cols): 19-Column Excel Archive */}
          <Reveal delayMs={90} className="lg:col-span-5">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.excelArchive.title}</span>
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1D1D1F] ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:ring-white/[0.08]">
                    .xlsx
                  </span>
                </div>

                <div className="mt-6 flex items-baseline gap-2.5">
                  <span className="font-mono text-[64px] font-bold leading-none tracking-[-0.04em] text-[#1D1D1F] tabular-nums sm:text-[76px] dark:text-[#F5F5F7]">
                    {copy.excelArchive.number}
                  </span>
                  <span className="text-base font-medium text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                    {copy.excelArchive.unit}
                  </span>
                </div>
              </div>

              <p className="mt-6 text-sm leading-[1.65] text-[#6E6E73] dark:text-[#A1A1A6]">
                {copy.excelArchive.detail}
              </p>
            </article>
          </Reveal>

          {/* Card 4 (7 cols): Bulk Label Printing */}
          <Reveal delayMs={120} className="lg:col-span-7">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-lg">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Thermal Label</span>
                  </span>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[32px] sm:leading-[1.15] dark:text-[#F5F5F7]">
                    {copy.labelPrinting.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
                    {copy.labelPrinting.description}
                  </p>
                </div>

                <Link
                  to="/desktop"
                  className="apple-link shrink-0 text-sm font-medium"
                >
                  <span>{copy.labelPrinting.cta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-7 overflow-hidden rounded-2xl ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <ThemedScreenshot
                    platform="desktop"
                    file="06-label-printing.jpg"
                    locale={locale}
                    theme={theme}
                    fallbackSrc="/showcase/02-label-printing.jpg"
                    alt={copy.labelPrinting.title}
                    width={1280}
                    height={820}
                    loading="lazy"
                    className="block h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </article>
          </Reveal>
        </div>

        {/* Bottom Action Row */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
          <Link to="/desktop" className="apple-link font-medium">
            <span>{copy.exploreAllCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span aria-hidden="true" className="text-black/15 dark:text-white/15">
            |
          </span>
          <button
            type="button"
            onClick={() => onJumpToManual('desktop', 'desktop-activate')}
            className="apple-link font-medium"
          >
            <span>{copy.manualCta}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
