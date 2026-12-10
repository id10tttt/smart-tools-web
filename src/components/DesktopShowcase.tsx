import { ArrowUpRight, CheckCircle2, FileSpreadsheet, FolderOpen, Printer, Usb } from 'lucide-react'
import type { SiteTheme } from '../config/screenshots'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale } from '../i18n/types'
import { ThemedScreenshot } from './ThemedScreenshot'

interface DesktopShowcaseProps {
  copy: ProductPageCopy['desktopTools']
  locale: Locale
  theme: SiteTheme
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

export function DesktopShowcase({ copy, locale, theme, onJumpToManual }: DesktopShowcaseProps) {
  return (
    <section
      id="desktop-tools"
      className="scroll-mt-14 bg-[#F5F5F7] py-16 sm:py-24 lg:py-32 dark:bg-[#161617]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Section Header */}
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

        {/* Three Focused Workflow Scenarios */}
        <div className="mt-14 space-y-12 sm:mt-20 sm:space-y-20">
          {/* Scenario 1: Batch Activation & Excel Archiving */}
          <article className="apple-card overflow-hidden p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-[#0066CC] dark:text-[#2997FF]">
                  <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.batchActivate.badge}</span>
                </span>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[28px] sm:leading-[1.18] dark:text-[#F5F5F7]">
                  {copy.batchActivate.title}
                </h3>
                <p className="mt-4 text-sm leading-[1.65] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                  {copy.batchActivate.description}
                </p>

                <div className="mt-6 rounded-2xl bg-[#F5F5F7] p-4 dark:bg-[#262629]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    <FolderOpen className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                    <span>{copy.batchActivate.resultLabel}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                    {copy.batchActivate.resultDetail}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="rounded-lg bg-white px-2.5 py-1 text-[#1D1D1F] ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:ring-white/[0.1]">
                      {copy.batchActivate.filePill}
                    </span>
                    <span className="text-[#6E6E73] dark:text-[#A1A1A6]">
                      {copy.batchActivate.pathHint}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToManual('desktop', 'desktop-activate')}
                  className="apple-link mt-6 text-sm font-medium"
                >
                  <span>{copy.batchActivate.manualCta}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-7">
                <div className="relative aspect-[1280/820] w-full overflow-hidden rounded-2xl ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
                  <ThemedScreenshot
                    platform="desktop"
                    file="04-batch-activation.jpg"
                    locale={locale}
                    theme={theme}
                    fallbackSrc="/showcase/01-activate-reset.png"
                    alt={copy.batchActivate.title}
                    width={1280}
                    height={820}
                    loading="lazy"
                    className="block h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* Scenario 2: USB Device Readout */}
          <article className="apple-card overflow-hidden p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <div className="relative aspect-[1280/820] w-full overflow-hidden rounded-2xl ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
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

              <div className="order-1 lg:order-2 lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-[#0066CC] dark:text-[#2997FF]">
                  <Usb className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.usbReadout.badge}</span>
                </span>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[28px] sm:leading-[1.18] dark:text-[#F5F5F7]">
                  {copy.usbReadout.title}
                </h3>
                <p className="mt-4 text-sm leading-[1.65] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                  {copy.usbReadout.description}
                </p>

                <ul className="mt-6 flex flex-wrap gap-2">
                  {copy.usbReadout.fields.map((field) => (
                    <li
                      key={field}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] ring-1 ring-black/[0.05] dark:bg-[#262629] dark:text-[#F5F5F7] dark:ring-white/[0.08]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                      <span>{field}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onJumpToManual('desktop', 'desktop-idevice')}
                  className="apple-link mt-6 text-sm font-medium"
                >
                  <span>{copy.usbReadout.manualCta}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>

          {/* Scenario 3: Label Printing (USB Readout + Excel Batch) */}
          <article className="apple-card overflow-hidden p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-[#0066CC] dark:text-[#2997FF]">
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.labelPrinting.badge}</span>
                </span>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[28px] sm:leading-[1.18] dark:text-[#F5F5F7]">
                  {copy.labelPrinting.title}
                </h3>
                <p className="mt-4 text-sm leading-[1.65] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                  {copy.labelPrinting.description}
                </p>

                <p className="mt-4 rounded-2xl bg-[#F5F5F7] p-4 text-xs leading-[1.65] text-[#6E6E73] dark:bg-[#262629] dark:text-[#A1A1A6]">
                  {copy.labelPrinting.splitNote}
                </p>

                {/* Sanitized Physical Thermal Label Output Sample */}
                <div className="mt-6">
                  <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {copy.labelPrinting.physicalTitle}
                    </span>
                    <span className="font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                      {copy.labelPrinting.demoLabelNote}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-dashed border-black/15 bg-[#FAFAFA] p-4 text-[#1D1D1F] shadow-sm dark:border-white/20 dark:bg-white">
                    <div className="flex items-baseline justify-between gap-2 border-b border-black/10 pb-2">
                      <span className="text-sm font-bold tracking-tight">iPhone 13 · 128 GB</span>
                      <span className="rounded bg-black px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                        Grade A
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-[#3A3A3C]">
                      <span>Color: Midnight</span>
                      <span className="text-right">Batt: 99% (27c)</span>
                      <span>Region: F/A</span>
                      <span className="text-right">iOS: 26.2</span>
                    </div>
                    {/* Crisp SVG Code-128 style barcode */}
                    <div className="mt-3 flex flex-col items-center">
                      <svg
                        viewBox="0 0 240 34"
                        className="h-8 w-full max-w-[240px]"
                        aria-hidden="true"
                      >
                        <g fill="#1D1D1F">
                          {[
                            2, 6, 11, 14, 19, 24, 27, 33, 38, 42, 47, 51, 56, 60, 65, 70, 74, 79,
                            84, 88, 93, 98, 102, 108, 112, 117, 122, 126, 132, 136, 141, 145, 150,
                            155, 160, 165, 170, 174, 179, 184, 189, 194, 199, 204, 209, 214, 219,
                            224, 229, 234,
                          ].map((x, idx) => (
                            <rect
                              key={x}
                              x={x}
                              y={0}
                              width={idx % 3 === 0 ? 3 : idx % 2 === 0 ? 1.5 : 2}
                              height={34}
                            />
                          ))}
                        </g>
                      </svg>
                      <span className="mt-1 break-all text-center font-mono text-[10px] tracking-[0.08em] text-[#1D1D1F] sm:text-[10.5px] sm:tracking-[0.12em]">
                        IMEI 351843193226410 · S/N RQRL20X1FQ
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToManual('desktop', 'desktop-print')}
                  className="apple-link mt-6 text-sm font-medium"
                >
                  <span>{copy.labelPrinting.manualCta}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-7">
                <p className="mb-2.5 text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                  {copy.labelPrinting.previewTitle}
                </p>
                <div className="relative aspect-[1280/820] w-full overflow-hidden rounded-2xl ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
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
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
