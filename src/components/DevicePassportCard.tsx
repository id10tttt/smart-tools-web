import { CheckCircle2, ShieldCheck, Smartphone } from 'lucide-react'
import type { HomepageRedesignCopy } from '../i18n/homepageRedesign'

interface DevicePassportCardProps {
  copy: HomepageRedesignCopy['devicePassport']
}

export function DevicePassportCard({ copy }: DevicePassportCardProps) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-black/[0.06] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.035)] dark:border-white/[0.1] dark:bg-[#111927] dark:shadow-none">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Sanitized Device Digital Identity */}
        <div className="flex flex-col justify-between border-b border-black/[0.06] p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 dark:border-white/[0.08]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6E6E73] dark:text-[#8EA2C0]">
                {copy.eyebrow}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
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
            <div className="mt-7 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-black/[0.05] bg-[#F5F5F7] px-3 py-3 text-center dark:border-white/[0.07] dark:bg-white/[0.03]">
                <p className="text-[11px] text-[#6E6E73] dark:text-[#94A3B8]">
                  {copy.metrics.hardwareLabel}
                </p>
                <p className="mt-1 font-mono text-base font-semibold text-[#1D1D1F] tabular-nums sm:text-lg dark:text-white">
                  {copy.metrics.hardwareValue}
                </p>
              </div>
              <div className="rounded-xl border border-[#EC921A]/25 bg-[#EC921A]/[0.08] px-3 py-3 text-center dark:border-[#F5A623]/25 dark:bg-[#F5A623]/[0.07]">
                <p className="text-[11px] text-[#B4690E] dark:text-[#F5C56B]">
                  {copy.metrics.gradeLabel}
                </p>
                <p className="mt-1 font-mono text-base font-semibold text-[#B4690E] tabular-nums sm:text-lg dark:text-[#F5A623]">
                  {copy.metrics.gradeValue}
                </p>
              </div>
              <div className="rounded-xl border border-black/[0.05] bg-[#F5F5F7] px-3 py-3 text-center dark:border-white/[0.07] dark:bg-white/[0.03]">
                <p className="text-[11px] text-[#6E6E73] dark:text-[#94A3B8]">
                  {copy.metrics.batteryLabel}
                </p>
                <p className="mt-1 font-mono text-base font-semibold text-emerald-700 tabular-nums sm:text-lg dark:text-emerald-300">
                  {copy.metrics.batteryValue}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-6 flex items-center gap-1.5 text-[11px] text-[#6E6E73] dark:text-[#7D90AB]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.disclaimer}</span>
          </p>
        </div>

        {/* Right: 6-Node Timestamped Lifecycle Traceability */}
        <div className="p-6 sm:p-8 lg:col-span-7">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6E6E73] dark:text-[#8EA2C0]">
            {copy.timelineEyebrow}
          </p>

          <ol className="relative mt-5 space-y-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 bottom-2 left-[52px] w-px bg-black/[0.1] dark:bg-white/[0.12]"
            />
            {copy.events.map((event, idx) => (
              <li key={event.time} className="relative flex items-start gap-4">
                <span className="w-10 shrink-0 pt-0.5 font-mono text-xs text-[#6E6E73] tabular-nums dark:text-[#8EA2C0]">
                  {event.time}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-white dark:ring-[#111927] ${
                    idx === copy.events.length - 1
                      ? 'bg-emerald-600 dark:bg-emerald-400'
                      : idx === 1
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
  )
}
