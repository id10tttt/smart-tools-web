import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, MapPin, PackageCheck, ShieldCheck } from 'lucide-react'
import type { HomepageRedesignCopy } from '../i18n/homepageRedesign'
import { DevicePassportCard } from './DevicePassportCard'
import { Reveal } from './Reveal'

interface InsideGiggleTechSectionProps {
  copy: HomepageRedesignCopy['insideGiggleTech']
  passportCopy: HomepageRedesignCopy['devicePassport']
}

const CAPABILITY_ICONS = {
  procurement: ClipboardCheck,
  quality: ShieldCheck,
  location: MapPin,
  delivery: PackageCheck,
} as const

export function InsideGiggleTechSection({
  copy,
  passportCopy,
}: InsideGiggleTechSectionProps) {
  return (
    <section
      id="inside-giggletech"
      className="scroll-mt-14 bg-white py-16 sm:py-24 lg:py-28 dark:bg-black"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Theme-Adaptive Rounded Panel: Apple Soft Gray in Light Mode, Deep Obsidian in Dark Mode */}
        <Reveal>
          <div className="overflow-hidden rounded-[28px] bg-[#F5F5F7] px-5 py-12 text-[#1D1D1F] ring-1 ring-black/[0.06] sm:rounded-[32px] sm:px-10 sm:py-16 lg:px-14 lg:py-20 dark:bg-[#0D131F] dark:text-[#F5F5F7] dark:ring-white/[0.08]">
            {/* Header */}
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0066CC] dark:text-[#8EA2C0]">
                {copy.eyebrow}
              </p>
              <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.14] tracking-[-0.028em] text-[#1D1D1F] sm:text-[44px] lg:text-[48px] dark:text-white">
                <span className="block">{copy.titleLine1}</span>
                <span className="mt-1 block">{copy.titleLine2}</span>
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-pretty text-sm leading-[1.65] text-[#6E6E73] sm:text-base dark:text-[#94A3B8]">
                {copy.subtitle}
              </p>
            </div>

            {/* Convergence Architecture Diagram */}
            <div className="mx-auto mt-12 max-w-4xl sm:mt-14">
              {/* Row 1: Dual Procurement Tracks (PATH A & PATH B) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] sm:p-6 dark:border-white/[0.12] dark:bg-[#162030]/80 dark:shadow-none">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0066CC] dark:text-[#8EA2C0]">
                    {copy.pathA.tag}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold text-[#1D1D1F] dark:text-white">
                    {copy.pathA.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#6E6E73] sm:text-[13px] dark:text-[#94A3B8]">
                    {copy.pathA.flow}
                  </p>
                </div>

                <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] sm:p-6 dark:border-white/[0.12] dark:bg-[#162030]/80 dark:shadow-none">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0066CC] dark:text-[#8EA2C0]">
                    {copy.pathB.tag}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold text-[#1D1D1F] dark:text-white">
                    {copy.pathB.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#6E6E73] sm:text-[13px] dark:text-[#94A3B8]">
                    {copy.pathB.flow}
                  </p>
                </div>
              </div>

              {/* SVG Convergence Connector (Desktop) */}
              <div className="hidden sm:block" aria-hidden="true">
                <svg
                  viewBox="0 0 800 36"
                  className="mx-auto h-9 w-full"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M200 0 V18 H600 V0 M400 18 V36"
                    className="stroke-[#C5D0DF] dark:stroke-[#476182]"
                    strokeWidth="1.25"
                  />
                </svg>
              </div>
              <div
                className="mx-auto my-3 h-5 w-px bg-[#C5D0DF] sm:hidden dark:bg-[#476182]"
                aria-hidden="true"
              />

              {/* Row 2: Unified Device Identity Pill */}
              <div className="mx-auto max-w-xl rounded-2xl border border-[#0071E3]/25 bg-[#0071E3]/[0.07] px-6 py-4 text-center dark:border-[#4E76A8]/55 dark:bg-[#1B3350]/85">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#0066CC] dark:text-[#93B8E4]">
                  {copy.unified.eyebrow}
                </p>
                <p className="mt-1 text-base font-semibold tracking-[-0.01em] text-[#1D1D1F] sm:text-lg dark:text-white">
                  {copy.unified.title}
                </p>
              </div>

              {/* SVG Fan-Out Connector (Desktop) */}
              <div className="hidden lg:block" aria-hidden="true">
                <svg
                  viewBox="0 0 800 36"
                  className="mx-auto h-9 w-full"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M400 0 V18 M100 18 H700 M100 18 V36 M300 18 V36 M500 18 V36 M700 18 V36"
                    className="stroke-[#C5D0DF] dark:stroke-[#476182]"
                    strokeWidth="1.25"
                  />
                </svg>
              </div>
              <div
                className="mx-auto my-3 h-5 w-px bg-[#C5D0DF] lg:hidden dark:bg-[#476182]"
                aria-hidden="true"
              />

              {/* Row 3: 4 Control Checkpoints */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {copy.stages.map((stage) => (
                  <div
                    key={stage.step}
                    className="rounded-2xl border border-black/[0.06] bg-white px-4 py-4 text-center shadow-[0_2px_8px_rgba(0,0,0,0.025)] dark:border-white/[0.11] dark:bg-[#162030]/75 dark:shadow-none"
                  >
                    <p className="font-mono text-[11px] font-semibold text-[#0066CC] dark:text-[#8EA2C0]">
                      {stage.step}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1D1D1F] sm:text-[15px] dark:text-white">
                      {stage.title}
                    </p>
                    <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#94A3B8]">
                      {stage.sub}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 2x2 Customer-Facing Value Cards */}
            <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5">
              {copy.capabilities.map((cap) => {
                const Icon = CAPABILITY_ICONS[cap.id]
                return (
                  <div
                    key={cap.id}
                    className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-white/[0.08] dark:bg-[#141E2E]/85 dark:shadow-none"
                  >
                    <Icon
                      className="h-5 w-5 text-[#0071E3] dark:text-[#7CB7FF]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 text-base font-semibold text-[#1D1D1F] sm:text-lg dark:text-white">
                      {cap.title}
                    </h3>
                    <p className="mt-2 text-xs leading-[1.65] text-[#6E6E73] sm:text-sm dark:text-[#94A3B8]">
                      {cap.description}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Device Digital Passport (Sanitized Real-World Lifecycle Showcase) */}
            <div className="mx-auto mt-10 max-w-4xl sm:mt-12">
              <DevicePassportCard copy={passportCopy} />
            </div>

            {/* Bottom 3 Trust Pillars + Deep-Dive CTA */}
            <div className="mx-auto mt-12 max-w-4xl border-t border-black/[0.08] pt-10 dark:border-white/[0.1]">
              <div className="grid grid-cols-1 gap-6 text-center sm:grid-cols-3">
                {copy.pillars.map((pillar) => (
                  <div key={pillar.title}>
                    <p className="text-lg font-semibold text-[#1D1D1F] sm:text-xl dark:text-white">
                      {pillar.title}
                    </p>
                    <p className="mt-1 text-xs text-[#6E6E73] sm:text-sm dark:text-[#94A3B8]">
                      {pillar.sub}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-9 text-center">
                <Link
                  to="/lifecycle"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0066CC] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:text-[#6EB4FF] dark:hover:text-[#98CAFF]"
                >
                  <span>{copy.detailCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
