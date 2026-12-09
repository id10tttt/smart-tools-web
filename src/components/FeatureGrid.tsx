import { Cpu, ScanBarcode, ShieldCheck } from 'lucide-react'
import type { Translations } from '../i18n/types'

interface FeatureGridProps {
  t: Translations
}

const ICONS = [Cpu, ScanBarcode, ShieldCheck]

export function FeatureGrid({ t }: FeatureGridProps) {
  return (
    <section
      id="capabilities"
      className="scroll-mt-12 bg-[#F5F5F7] py-20 sm:py-28 dark:bg-[#161617]"
    >
      <div className="mx-auto max-w-[1024px] px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
            {t.capabilities.eyebrow}
          </p>
          <h2 className="mt-2.5 text-balance text-3xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
            {t.capabilities.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.5] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {t.capabilities.subtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {t.capabilities.items.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length]
            return (
              <div
                key={item.title}
                className="apple-card flex flex-col p-7 transition-transform duration-300 hover:-translate-y-1 sm:p-8"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-6 text-xs font-medium text-[#86868B]">
                  {item.tag}
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
