import { Cpu, ScanBarcode, ShieldCheck } from 'lucide-react'
import type { Translations } from '../i18n/types'

interface FeatureGridProps {
  t: Translations
}

const ICONS = [Cpu, ScanBarcode, ShieldCheck]

export function FeatureGrid({ t }: FeatureGridProps) {
  return (
    <section id="capabilities" className="scroll-mt-24">
      <div className="mb-8 max-w-2xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
          {t.capabilities.eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
          {t.capabilities.title}
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {t.capabilities.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {t.capabilities.items.map((item, idx) => {
          const Icon = ICONS[idx % ICONS.length]
          return (
            <div
              key={item.title}
              className="surface-card group p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/40 dark:hover:border-amber-400/35"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {item.tag}
              </p>
              <h3 className="mt-1.5 text-lg font-bold text-zinc-950 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
