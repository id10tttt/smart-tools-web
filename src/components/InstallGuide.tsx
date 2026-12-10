import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Translations } from '../i18n/types'

interface InstallGuideProps {
  t: Translations
}

export function InstallGuide({ t }: InstallGuideProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section
      id="guide"
      className="scroll-mt-14 border-t border-black/[0.06] bg-white py-16 sm:py-24 dark:border-white/[0.08] dark:bg-black"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
            {t.guide.eyebrow}
          </p>
          <h2 className="mt-2.5 text-balance text-3xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
            {t.guide.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.5] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {t.guide.subtitle}
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-3xl divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.1] dark:border-white/[0.1]">
          {t.guide.items.map((item, idx) => {
            const isOpen = openIndex === idx
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-semibold tracking-[-0.01em] text-[#1D1D1F] transition-colors hover:text-[#0066CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:py-6 sm:text-[17px] dark:text-[#F5F5F7] dark:hover:text-[#2997FF]"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-[#86868B] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0071E3] dark:text-[#2997FF]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-6 pr-8 text-sm leading-[1.65] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                    {item.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
