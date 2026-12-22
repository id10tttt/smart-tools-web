import { useEffect, useState } from 'react'
import { CheckCircle2, ShieldCheck, Smartphone, X, ZoomIn } from 'lucide-react'
import type { HomepageRedesignCopy } from '../i18n/homepageRedesign'

interface DevicePassportCardProps {
  copy: HomepageRedesignCopy['devicePassport']
}

const ERP_TRACE_IMAGE = '/showcase/workflow/10-erp-traceability-report.jpg'

export function DevicePassportCard({ copy }: DevicePassportCardProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (!lightboxOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen])

  return (
    <>
      <div className="overflow-hidden rounded-[24px] border border-black/[0.06] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.035)] dark:border-white/[0.1] dark:bg-[#111927] dark:shadow-none">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Real Sanitized Device Digital Identity + ERP Proof */}
          <div className="flex flex-col justify-between border-b border-black/[0.06] p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 dark:border-white/[0.08]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <span className="whitespace-nowrap font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#6E6E73] dark:text-[#8EA2C0]">
                  {copy.eyebrow}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{copy.statusBadge}</span>
                </span>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-black/[0.06] bg-[#F5F5F7] dark:border-white/[0.1] dark:bg-gradient-to-br dark:from-[#233958] dark:to-[#131F33]">
                  <Smartphone
                    className="h-7 w-7 text-[#0071E3] dark:text-[#7CB7FF]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-2xl dark:text-white">
                    {copy.model}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E6E73] sm:text-sm dark:text-[#94A3B8]">
                    {copy.spec}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#0066CC] dark:text-[#7CB7FF]">
                    {copy.imeiMasked}
                  </p>
                </div>
              </div>

              {/* 3 Verified Metrics */}
              <div className="mt-6 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-black/[0.05] bg-[#F5F5F7] px-2.5 py-3 text-center dark:border-white/[0.07] dark:bg-white/[0.03]">
                  <p className="text-[11px] text-[#6E6E73] dark:text-[#94A3B8]">
                    {copy.metrics.hardwareLabel}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#1D1D1F] tabular-nums sm:text-base dark:text-white">
                    {copy.metrics.hardwareValue}
                  </p>
                </div>
                <div className="rounded-xl border border-[#EC921A]/25 bg-[#EC921A]/[0.08] px-2.5 py-3 text-center dark:border-[#F5A623]/25 dark:bg-[#F5A623]/[0.07]">
                  <p className="text-[11px] text-[#B4690E] dark:text-[#F5C56B]">
                    {copy.metrics.gradeLabel}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#B4690E] tabular-nums sm:text-base dark:text-[#F5A623]">
                    {copy.metrics.gradeValue}
                  </p>
                </div>
                <div className="rounded-xl border border-black/[0.05] bg-[#F5F5F7] px-2.5 py-3 text-center dark:border-white/[0.07] dark:bg-white/[0.03]">
                  <p className="text-[11px] text-[#6E6E73] dark:text-[#94A3B8]">
                    {copy.metrics.batteryLabel}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-emerald-700 tabular-nums sm:text-base dark:text-emerald-300">
                    {copy.metrics.batteryValue}
                  </p>
                </div>
              </div>

              {/* Real ERP Traceability Screenshot Preview */}
              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#1D1D1F] dark:text-[#E2E8F0]">
                    {copy.erpProofLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#0066CC] dark:text-[#7CB7FF]">
                    <ZoomIn className="h-3 w-3" aria-hidden="true" />
                    <span>{copy.erpProofZoom}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-black/[0.08] bg-white shadow-xs transition-all hover:border-[#0071E3]/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:border-white/[0.12] dark:hover:border-[#6EB4FF]/50"
                >
                  <img
                    src={ERP_TRACE_IMAGE}
                    alt={copy.erpProofCaption}
                    width={1024}
                    height={464}
                    loading="lazy"
                    className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>
              </div>
            </div>

            <p className="mt-5 flex items-start gap-1.5 text-[11px] leading-relaxed text-[#6E6E73] dark:text-[#7D90AB]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>{copy.disclaimer}</span>
            </p>
          </div>

          {/* Right: 6-Node Real Timestamped ERP Lifecycle Traceability */}
          <div className="p-6 sm:p-8 lg:col-span-7">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6E6E73] dark:text-[#8EA2C0]">
              {copy.timelineEyebrow}
            </p>

            <ol className="relative mt-5 space-y-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 bottom-2 left-[94px] w-px bg-black/[0.1] dark:bg-white/[0.12]"
              />
              {copy.events.map((event, idx) => (
                <li key={`${event.time}-${idx}`} className="relative flex items-start gap-3">
                  <span className="w-[78px] shrink-0 pt-0.5 font-mono text-[11px] text-[#6E6E73] tabular-nums dark:text-[#8EA2C0]">
                    {event.time}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-white dark:ring-[#111927] ${
                      idx >= copy.events.length - 2
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : idx === 1 || idx === 2
                          ? 'bg-[#EC921A] dark:bg-[#F5A623]'
                          : 'bg-[#0071E3] dark:bg-[#6EB4FF]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[#1D1D1F] dark:text-white">
                        {event.title}
                      </p>
                      <span className="rounded-md bg-[#F5F5F7] px-2 py-0.5 font-mono text-[10.5px] text-[#6E6E73] dark:bg-white/[0.06] dark:text-[#9FB4D1]">
                        {event.system}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6E6E73] dark:text-[#94A3B8]">
                      {event.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Full-Resolution Sanitized ERP Traceability Report */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.erpProofCaption}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative flex max-h-[90dvh] max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#1D1D1F] shadow-2xl ring-1 ring-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
              <p className="truncate text-xs font-medium text-[#F5F5F7] sm:text-sm">
                {copy.erpProofCaption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-center overflow-auto bg-black/40 p-3 sm:p-6">
              <img
                src={ERP_TRACE_IMAGE}
                alt={copy.erpProofCaption}
                className="max-h-[75dvh] w-auto max-w-full rounded-xl bg-white object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
