import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Translations } from '../i18n/types'

interface InstallGuideProps {
  t: Translations
}

export function InstallGuide({ t }: InstallGuideProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="guide" className="scroll-mt-24">
      <div className="mb-8 max-w-2xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
          {t.guide.eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
          {t.guide.title}
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{t.guide.subtitle}</p>
      </div>

      <div className="surface-card divide-y divide-zinc-200 overflow-hidden dark:divide-white/[0.08]">
        {t.guide.items.map((item, idx) => {
          const isOpen = openIndex === idx
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-amber-500 dark:text-zinc-100 dark:hover:bg-white/[0.03]"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-amber-500' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.answer}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
