import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Image as ImageIcon,
  Info,
  ListChecks,
  Monitor,
  Smartphone,
  X,
  ZoomIn,
} from 'lucide-react'
import {
  CHAPTER_SCREENSHOTS,
  SCREENSHOT_UI_LABELS,
  manualTranslations,
  type ManualTabKey,
} from '../i18n/manual'
import type { Locale } from '../i18n/types'
import { AndroidIcon, AppleIcon } from './PlatformIcons'

interface UsageDocsProps {
  locale: Locale
}

const MANUAL_TABS: ManualTabKey[] = ['ios', 'pda', 'desktop']

export function UsageDocs({ locale }: UsageDocsProps) {
  const [activeTab, setActiveTab] = useState<ManualTabKey>('desktop')
  const [chapterIndex, setChapterIndex] = useState<number>(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const manual = manualTranslations[locale]
  const screenshotLabels = SCREENSHOT_UI_LABELS[locale]
  const book = manual.books[activeTab]
  const safeIndex = Math.min(chapterIndex, book.chapters.length - 1)
  const chapter = book.chapters[safeIndex]
  const screenshots = CHAPTER_SCREENSHOTS[chapter.id] || []

  useEffect(() => {
    if (lightboxIndex === null) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null)
      } else if (event.key === 'ArrowRight' && screenshots.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % screenshots.length))
      } else if (event.key === 'ArrowLeft' && screenshots.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + screenshots.length) % screenshots.length
        )
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [lightboxIndex, screenshots.length])

  const handleTabChange = (next: ManualTabKey) => {
    setActiveTab(next)
    setChapterIndex(0)
    setLightboxIndex(null)
  }

  const handleChapterChange = (nextIndex: number) => {
    setChapterIndex(nextIndex)
    setLightboxIndex(null)
  }

  const renderTabIcon = (key: ManualTabKey) => {
    if (key === 'ios') return <AppleIcon className="h-3.5 w-3.5" />
    if (key === 'pda') return <AndroidIcon className="h-3.5 w-3.5" />
    return <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
  }

  const activeLightboxItem =
    lightboxIndex !== null && screenshots[lightboxIndex] ? screenshots[lightboxIndex] : null

  return (
    <section
      id="docs"
      className="scroll-mt-12 bg-[#F5F5F7] py-20 sm:py-28 dark:bg-[#161617]"
    >
      <div className="mx-auto max-w-[1024px] px-4 sm:px-6">
        {/* Centered Header + Apple Segmented Control */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
            {manual.eyebrow}
          </p>
          <h2 className="mt-2.5 text-balance text-3xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
            {manual.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.5] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {manual.subtitle}
          </p>

          <div
            role="tablist"
            aria-label={manual.title}
            className="mt-8 inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-black/[0.06] p-1 dark:bg-white/[0.08]"
          >
            {MANUAL_TABS.map((key) => {
              const selected = activeTab === key
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTabChange(key)}
                  className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:px-5 ${
                    selected
                      ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {renderTabIcon(key)}
                  <span>{manual.books[key].tabLabel}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Documentation Reader Card */}
        <div role="tabpanel" className="apple-card mt-10 overflow-hidden rounded-[28px]">
          {/* Book Header */}
          <div className="border-b border-black/[0.06] bg-white px-6 py-6 sm:px-8 dark:border-white/[0.08] dark:bg-[#1D1D1F]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:bg-white/[0.08] dark:text-[#F5F5F7]">
                {activeTab === 'desktop' ? (
                  <Monitor className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                ) : (
                  <Smartphone className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                )}
                <span>{book.badge}</span>
              </div>
              <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">{book.audience}</span>
            </div>
            <h3 className="mt-3.5 text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-2xl dark:text-[#F5F5F7]">
              {book.title}
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
              {book.intro}
            </p>
          </div>

          {/* Two-column Docs Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr]">
            {/* Left Chapter TOC */}
            <aside className="border-b border-black/[0.06] bg-[#FAFAFC] p-4 lg:border-b-0 lg:border-r lg:p-5 dark:border-white/[0.08] dark:bg-[#19191B]">
              <p className="mb-3 px-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86868B]">
                {manual.tocTitle}
              </p>
              <nav className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {book.chapters.map((item, idx) => {
                  const active = idx === safeIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleChapterChange(idx)}
                      className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#0071E3] lg:w-full ${
                        active
                          ? 'bg-[#0071E3]/10 text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
                          : 'text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          active ? 'bg-[#0071E3] dark:bg-[#2997FF]' : 'bg-black/20 dark:bg-white/25'
                        }`}
                      />
                      <span className="truncate">{item.navTitle}</span>
                    </button>
                  )
                })}
              </nav>
            </aside>

            {/* Right Chapter Body */}
            <div className="flex flex-col justify-between bg-white p-6 sm:p-8 dark:bg-[#1D1D1F]">
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-xs font-medium text-[#0066CC] dark:text-[#2997FF]">
                    {manual.chapterPrefix} {safeIndex + 1} / {book.chapters.length}
                  </p>
                  <h4 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-2xl dark:text-[#F5F5F7]">
                    {chapter.title}
                  </h4>
                  <p className="mt-2 text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                    {chapter.lead}
                  </p>
                </div>

                {/* Prerequisites */}
                {chapter.prerequisites && chapter.prerequisites.length > 0 && (
                  <div className="rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 dark:bg-[#262629]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      <ClipboardList className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                      <span>{manual.prerequisitesTitle}</span>
                    </div>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#6E6E73] sm:text-[13px] dark:text-[#A1A1A6]">
                      {chapter.prerequisites.map((req) => (
                        <li key={req} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Step-by-step instructions */}
                {chapter.steps && chapter.steps.length > 0 && (
                  <ol className="space-y-3.5">
                    {chapter.steps.map((step, idx) => (
                      <li
                        key={step.title}
                        className="rounded-2xl bg-[#F5F5F7]/80 p-4 sm:p-5 dark:bg-[#262629]/80"
                      >
                        <div className="flex items-start gap-3.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0071E3]/10 font-mono text-xs font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0 flex-1">
                            <h5 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                              {step.title}
                            </h5>
                            <p className="mt-1.5 text-xs leading-[1.6] text-[#6E6E73] sm:text-[13px] dark:text-[#A1A1A6]">
                              {step.detail}
                            </p>
                            {step.result && (
                              <p className="mt-2.5 inline-flex items-start gap-1.5 rounded-xl bg-[#0071E3]/[0.08] px-3 py-1.5 text-xs text-[#1D1D1F] dark:bg-[#2997FF]/15 dark:text-[#F5F5F7]">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                                <span>
                                  <strong className="font-semibold">{manual.expectedResultLabel}: </strong>
                                  {step.result}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}

                {/* Structured Reference Grid */}
                {chapter.references && chapter.references.length > 0 && (
                  <div>
                    {chapter.referenceTitle && (
                      <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        <ListChecks className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                        <span>{chapter.referenceTitle}</span>
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {chapter.references.map((ref) => (
                        <div
                          key={ref.label}
                          className="rounded-2xl bg-[#F5F5F7]/80 p-4 dark:bg-[#262629]/80"
                        >
                          <h5 className="text-xs font-semibold text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
                            {ref.label}
                          </h5>
                          <p className="mt-1.5 text-xs leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                            {ref.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Chapter Screenshots Gallery */}
                {screenshots.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        <ImageIcon className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                        <span>{screenshotLabels.galleryTitle}</span>
                      </div>
                      <span className="text-[11px] text-[#86868B]">
                        {screenshotLabels.clickToZoom}
                      </span>
                    </div>

                    <div
                      className={`grid gap-4 ${
                        screenshots.every((item) => item.frame === 'mobile')
                          ? screenshots.length === 1
                            ? 'grid-cols-1 sm:max-w-xs'
                            : screenshots.length === 2
                              ? 'grid-cols-1 sm:grid-cols-2'
                              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                          : screenshots.length === 1
                            ? 'grid-cols-1'
                            : 'grid-cols-1 md:grid-cols-2'
                      }`}
                    >
                      {screenshots.map((shot, idx) => {
                        const caption = shot.captions[locale] || shot.captions.en
                        const isCompact = shot.frame === 'compact'
                        const isMobile = shot.frame === 'mobile'

                        return (
                          <figure
                            key={shot.src}
                            className={`group overflow-hidden rounded-2xl bg-[#F5F5F7] ring-1 ring-black/[0.06] transition-all hover:ring-[#0071E3]/40 dark:bg-[#262629] dark:ring-white/[0.08] dark:hover:ring-[#2997FF]/40 ${
                              isCompact && screenshots.length % 2 === 1 ? 'md:col-span-2' : ''
                            }`}
                          >
                            {shot.frame === 'desktop' && (
                              <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#F5F5F7] px-3 py-2 dark:border-white/[0.08] dark:bg-[#2C2C2E]">
                                <div className="flex items-center gap-1.5" aria-hidden="true">
                                  <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
                                  <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
                                  <span className="h-2 w-2 rounded-full bg-[#28C840]" />
                                </div>
                                <span className="font-mono text-[10px] text-[#86868B]">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => setLightboxIndex(idx)}
                              className={`relative block w-full cursor-zoom-in overflow-hidden bg-black/[0.03] focus-visible:outline-2 focus-visible:outline-[#0071E3] dark:bg-black/30 ${
                                isCompact ? 'p-4' : isMobile ? 'flex justify-center p-4' : ''
                              }`}
                            >
                              <img
                                src={shot.src}
                                alt={caption}
                                loading="lazy"
                                className={`transition-transform duration-300 group-hover:scale-[1.015] ${
                                  isCompact
                                    ? 'mx-auto max-h-36 w-auto rounded-xl shadow-sm'
                                    : isMobile
                                      ? 'max-h-96 w-auto rounded-2xl shadow-md ring-1 ring-black/10 dark:ring-white/15'
                                      : 'w-full object-cover'
                                }`}
                              />
                              <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            </button>

                            <figcaption className="border-t border-black/[0.05] px-4 py-2.5 text-xs leading-relaxed text-[#6E6E73] dark:border-white/[0.06] dark:text-[#A1A1A6]">
                              {caption}
                            </figcaption>
                          </figure>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Callout */}
                {chapter.callout && (
                  <div
                    className={`flex items-start gap-3 rounded-2xl px-4 py-3.5 text-xs leading-relaxed ${
                      chapter.callout.tone === 'warning'
                        ? 'bg-amber-500/10 text-amber-950 dark:bg-amber-400/10 dark:text-amber-200'
                        : 'bg-[#F5F5F7] text-[#1D1D1F] dark:bg-[#262629] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {chapter.callout.tone === 'warning' ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-semibold">{chapter.callout.title}</p>
                      <p className="mt-0.5 opacity-85">{chapter.callout.body}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Chapter Pagination Footer */}
              <div className="mt-8 flex items-center justify-between border-t border-black/[0.06] pt-5 dark:border-white/[0.08]">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => handleChapterChange(Math.max(0, safeIndex - 1))}
                  className="apple-btn-secondary px-4 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{manual.prevChapter}</span>
                </button>

                <span className="font-mono text-xs text-[#86868B]">
                  {safeIndex + 1} / {book.chapters.length}
                </span>

                <button
                  type="button"
                  disabled={safeIndex === book.chapters.length - 1}
                  onClick={() => handleChapterChange(Math.min(book.chapters.length - 1, safeIndex + 1))}
                  className="apple-btn-primary px-4 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <span>{manual.nextChapter}</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] bg-[#1D1D1F] shadow-2xl ring-1 ring-white/15"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-xs text-[#A1A1A6]">
              <span className="font-mono">
                {lightboxIndex + 1} / {screenshots.length}
              </span>
              <button
                type="button"
                aria-label={screenshotLabels.closePreview}
                onClick={() => setLightboxIndex(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-[#2997FF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-black/40 p-4 sm:p-6">
              {screenshots.length > 1 && (
                <button
                  type="button"
                  aria-label={manual.prevChapter}
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + screenshots.length) % screenshots.length)
                  }
                  className="absolute left-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-[#2997FF]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              <img
                src={activeLightboxItem.src}
                alt={activeLightboxItem.captions[locale] || activeLightboxItem.captions.en}
                className="max-h-[72vh] w-auto rounded-xl object-contain shadow-xl"
              />

              {screenshots.length > 1 && (
                <button
                  type="button"
                  aria-label={manual.nextChapter}
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % screenshots.length)}
                  className="absolute right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-[#2997FF]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="border-t border-white/10 px-6 py-4 text-center text-xs leading-relaxed text-[#F5F5F7] sm:text-sm">
              {activeLightboxItem.captions[locale] || activeLightboxItem.captions.en}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
