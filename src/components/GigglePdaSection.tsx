import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  MapPin,
  Printer,
  ScanBarcode,
  ShieldAlert,
} from 'lucide-react'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'

interface GigglePdaSectionProps {
  copy: ProductPageCopy['gigglePda']
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

const SECONDARY_ICONS = [ScanBarcode, ClipboardCheck, Printer] as const

export function GigglePdaSection({ copy, onJumpToManual }: GigglePdaSectionProps) {
  return (
    <section
      id="giggle-pda"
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

        {/* 4-Step Stock Transfer Flow on PDA */}
        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {copy.flowSteps.map((flow, idx) => (
            <article
              key={flow.step}
              className="apple-card flex flex-col justify-between p-5 sm:p-6"
            >
              <div>
                {/* Step Indicator */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    {flow.step}
                  </span>
                  {idx < copy.flowSteps.length - 1 && (
                    <ArrowRight
                      className="hidden h-4 w-4 text-[#6E6E73]/50 lg:block dark:text-[#A1A1A6]/50"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Compact PDA Handheld Screen Visual */}
                <div className="mt-4 overflow-hidden rounded-2xl border border-black/[0.08] bg-[#FAFAFC] dark:border-white/[0.1] dark:bg-[#141416]">
                  {/* PDA Top Bar */}
                  <div className="flex items-center justify-between border-b border-black/[0.06] bg-white px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-[#1D1D1F]">
                    <span className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {flow.screenTitle}
                    </span>
                    <span className="rounded-full bg-[#0071E3]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                      {flow.screenBadge}
                    </span>
                  </div>

                  {/* Step-specific realistic PDA screen state */}
                  <div className="flex min-h-[156px] flex-col justify-between p-3.5 text-xs">
                    {idx === 0 && (
                      <>
                        <div className="rounded-xl bg-white p-3 ring-1 ring-[#0071E3]/40 dark:bg-[#1D1D1F] dark:ring-[#2997FF]/40">
                          <span className="text-[10.5px] text-[#6E6E73] dark:text-[#A1A1A6]">
                            {copy.mockLabels.targetBin}
                          </span>
                          <div className="mt-1 flex items-center justify-between">
                            <span className="font-mono text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                              {copy.mockLabels.binValue}
                            </span>
                            <MapPin className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between font-mono text-[10.5px] text-[#6E6E73] dark:text-[#A1A1A6]">
                          <span>Zone A · Shelf 03</span>
                          <span>{copy.mockLabels.demoBadge}</span>
                        </div>
                      </>
                    )}

                    {idx === 1 && (
                      <>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-2 font-mono text-[11px] ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                            <span className="text-[#1D1D1F] dark:text-[#F5F5F7]">350000000000001</span>
                            <ScanBarcode className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                          </div>
                          <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-2 font-mono text-[11px] ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                            <span className="text-[#1D1D1F] dark:text-[#F5F5F7]">350000000000002</span>
                            <ScanBarcode className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                          <span>{copy.mockLabels.targetBin}: {copy.mockLabels.binValue}</span>
                          <span className="font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                            2
                          </span>
                        </div>
                      </>
                    )}

                    {idx === 2 && (
                      <>
                        <div className="space-y-1.5 rounded-xl bg-white p-3 ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#6E6E73] dark:text-[#A1A1A6]">{copy.mockLabels.targetBin}</span>
                            <span className="font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                              {copy.mockLabels.binValue}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#6E6E73] dark:text-[#A1A1A6]">{copy.mockLabels.scannedCount}</span>
                            <span className="font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">2</span>
                          </div>
                        </div>
                        <div className="mt-3 rounded-xl bg-[#0071E3] px-3 py-2 text-center text-[11.5px] font-medium text-white">
                          {copy.mockLabels.confirmBtn}
                        </div>
                      </>
                    )}

                    {idx === 3 && (
                      <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-emerald-600/[0.08] p-4 text-center dark:bg-emerald-400/10">
                        <CheckCircle2
                          className="h-7 w-7 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <p className="mt-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {copy.mockLabels.successTitle}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                          {copy.mockLabels.successMeta}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step Title & Description */}
              <div className="mt-5">
                <h3 className="text-base font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {flow.title}
                </h3>
                <p className="mt-1.5 text-xs leading-[1.6] text-[#6E6E73] sm:text-[13px] dark:text-[#A1A1A6]">
                  {flow.detail}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Secondary Floor Capabilities + Requirements Bar */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Brief Secondary Capabilities */}
          <div className="apple-card p-6 sm:p-7 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#A1A1A6]">
              {copy.moreTitle}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {copy.moreItems.map((item, idx) => {
                const Icon = SECONDARY_ICONS[idx % SECONDARY_ICONS.length]
                return (
                  <div key={item.title} className="space-y-1.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F5F5F7] text-[#0066CC] dark:bg-[#262629] dark:text-[#2997FF]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                      {item.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Account, Service & Hardware Requirements + Links */}
          <div className="apple-card flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                <ShieldAlert className="h-4 w-4 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
                <span>{copy.requirementsTitle}</span>
              </div>
              <p className="mt-2.5 text-xs leading-[1.65] text-[#6E6E73] sm:text-[13px] dark:text-[#A1A1A6]">
                {copy.requirementsBody}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href="#mobile" className="apple-btn-primary px-5 py-2.5 text-xs">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.downloadCta}</span>
              </a>
              <button
                type="button"
                onClick={() => onJumpToManual('pda', 'pda-modules')}
                className="apple-btn-secondary px-5 py-2.5 text-xs"
              >
                <span>{copy.manualCta}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
