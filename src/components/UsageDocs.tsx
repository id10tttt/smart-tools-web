import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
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
    if (key === 'ios') return <AppleIcon className="h-4 w-4" />
    if (key === 'pda') return <AndroidIcon className="h-4 w-4" />
    return <Monitor className="h-4 w-4" />
  }

  const activeLightboxItem =
    lightboxIndex !== null && screenshots[lightboxIndex] ? screenshots[lightboxIndex] : null

  return (
    <section id="docs" className="scroll-mt-24">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{manual.eyebrow}</span>
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
            {manual.title}
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{manual.subtitle}</p>
        </div>

        <div role="tablist" aria-label={manual.title} className="flex flex-wrap gap-2">
          {MANUAL_TABS.map((key) => {
            const selected = activeTab === key
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleTabChange(key)}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-all ${
                  selected
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-900 shadow-sm dark:border-amber-400/50 dark:bg-amber-500/15 dark:text-amber-200'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:border-white/20 dark:hover:text-white'
                }`}
              >
                {renderTabIcon(key)}
                <span>{manual.books[key].tabLabel}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div role="tabpanel" className="surface-card overflow-hidden">
        {/* Book Header Banner */}
        <div className="border-b border-zinc-200/80 bg-zinc-50/80 px-6 py-5 sm:px-8 dark:border-white/[0.08] dark:bg-[#0D0D10]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-medium text-amber-800 dark:text-amber-300">
              {activeTab === 'desktop' ? (
                <Monitor className="h-3.5 w-3.5" />
              ) : (
                <Smartphone className="h-3.5 w-3.5" />
              )}
              <span>{book.badge}</span>
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{book.audience}</span>
          </div>
          <h3 className="mt-3 text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
            {book.title}
          </h3>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {book.intro}
          </p>
        </div>

        {/* Two-column Docs Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr]">
          {/* Left Chapter TOC */}
          <aside className="border-b border-zinc-200/80 bg-zinc-50/50 p-4 lg:border-b-0 lg:border-r lg:p-5 dark:border-white/[0.08] dark:bg-[#0B0B0E]">
            <p className="mb-3 px-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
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
                    className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors lg:w-full ${
                      active
                        ? 'bg-amber-500/15 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200'
                        : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-200'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        active ? 'bg-amber-500' : 'bg-zinc-300 dark:bg-zinc-600'
                      }`}
                    />
                    <span className="truncate">{item.navTitle}</span>
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* Right Chapter Body */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <p className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {manual.chapterPrefix} {safeIndex + 1} / {book.chapters.length}
                </p>
                <h4 className="mt-1 text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {chapter.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {chapter.lead}
                </p>
              </div>

              {/* Prerequisites */}
              {chapter.prerequisites && chapter.prerequisites.length > 0 && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/90 p-4 dark:border-white/[0.08] dark:bg-[#0A0A0D]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-white">
                    <ClipboardList className="h-4 w-4 text-amber-500" />
                    <span>{manual.prerequisitesTitle}</span>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-600 sm:text-[13px] dark:text-zinc-300">
                    {chapter.prerequisites.map((req) => (
                      <li key={req} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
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
                      className="rounded-xl border border-zinc-200/90 bg-zinc-50/70 p-4 sm:p-5 dark:border-white/[0.08] dark:bg-[#0A0A0D]/90"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 font-mono text-xs font-semibold text-amber-800 dark:text-amber-300">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h5 className="text-sm font-semibold text-zinc-900 dark:text-white">
                            {step.title}
                          </h5>
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 sm:text-[13px] dark:text-zinc-400">
                            {step.detail}
                          </p>
                          {step.result && (
                            <p className="mt-2 inline-flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-900 dark:text-amber-200">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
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
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      <ListChecks className="h-4 w-4 text-amber-500" />
                      <span>{chapter.referenceTitle}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {chapter.references.map((ref) => (
                      <div
                        key={ref.label}
                        className="rounded-xl border border-zinc-200/90 bg-zinc-50/70 p-4 dark:border-white/[0.08] dark:bg-[#0A0A0D]/90"
                      >
                        <h5 className="text-xs font-semibold text-zinc-900 sm:text-[13px] dark:text-white">
                          {ref.label}
                        </h5>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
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
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      <ImageIcon className="h-4 w-4 text-amber-500" />
                      <span>{screenshotLabels.galleryTitle}</span>
                    </div>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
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
                          className={`group overflow-hidden rounded-xl border border-zinc-200/90 bg-zinc-50/80 transition-all hover:border-amber-500/50 dark:border-white/10 dark:bg-[#0A0A0D] dark:hover:border-amber-400/40 ${
                            isCompact && screenshots.length % 2 === 1 ? 'md:col-span-2' : ''
                          }`}
                        >
                          {shot.frame === 'desktop' && (
                            <div className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-100/90 px-3 py-1.5 dark:border-white/10 dark:bg-white/[0.04]">
                              <div className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-white/20" />
                                <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-white/20" />
                                <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-white/20" />
                              </div>
                              <span className="font-mono text-[10px] text-zinc-400">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => setLightboxIndex(idx)}
                            className={`relative block w-full cursor-zoom-in overflow-hidden bg-zinc-900/5 focus-visible:outline-2 focus-visible:outline-amber-500 dark:bg-black/30 ${
                              isCompact ? 'p-4' : isMobile ? 'flex justify-center p-4' : ''
                            }`}
                          >
                            <img
                              src={shot.src}
                              alt={caption}
                              loading="lazy"
                              className={`transition-transform duration-300 group-hover:scale-[1.015] ${
                                isCompact
                                  ? 'mx-auto max-h-36 w-auto rounded-lg shadow-sm'
                                  : isMobile
                                    ? 'max-h-96 w-auto rounded-2xl border border-zinc-200 shadow-md dark:border-white/15'
                                    : 'w-full object-cover'
                              }`}
                            />
                            <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950/75 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                              <ZoomIn className="h-3.5 w-3.5" />
                            </span>
                          </button>

                          <figcaption className="border-t border-zinc-200/70 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600 dark:border-white/10 dark:text-zinc-400">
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
                  className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-xs leading-relaxed ${
                    chapter.callout.tone === 'warning'
                      ? 'border-amber-500/35 bg-amber-500/10 text-amber-950 dark:text-amber-200'
                      : 'border-zinc-200 bg-zinc-100/80 text-zinc-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200'
                  }`}
                >
                  {chapter.callout.tone === 'warning' ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  )}
                  <div>
                    <p className="font-semibold">{chapter.callout.title}</p>
                    <p className="mt-0.5 opacity-90">{chapter.callout.body}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Chapter Pagination Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-zinc-200/80 pt-5 dark:border-white/[0.08]">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => handleChapterChange(Math.max(0, safeIndex - 1))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>{manual.prevChapter}</span>
              </button>

              <span className="font-mono text-xs text-zinc-400">
                {safeIndex + 1} / {book.chapters.length}
              </span>

              <button
                type="button"
                disabled={safeIndex === book.chapters.length - 1}
                onClick={() => handleChapterChange(Math.min(book.chapters.length - 1, safeIndex + 1))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-amber-300"
              >
                <span>{manual.nextChapter}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111114] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-zinc-300">
              <span className="font-mono">
                {lightboxIndex + 1} / {screenshots.length}
              </span>
              <button
                type="button"
                aria-label={screenshotLabels.closePreview}
                onClick={() => setLightboxIndex(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-black/50 p-4">
              {screenshots.length > 1 && (
                <button
                  type="button"
                  aria-label={manual.prevChapter}
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + screenshots.length) % screenshots.length)
                  }
                  className="absolute left-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-zinc-900/85 text-white backdrop-blur hover:bg-zinc-800"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <img
                src={activeLightboxItem.src}
                alt={activeLightboxItem.captions[locale] || activeLightboxItem.captions.en}
                className="max-h-[72vh] w-auto rounded-lg object-contain shadow-xl"
              />

              {screenshots.length > 1 && (
                <button
                  type="button"
                  aria-label={manual.nextChapter}
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % screenshots.length)}
                  className="absolute right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-zinc-900/85 text-white backdrop-blur hover:bg-zinc-800"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <p className="border-t border-white/10 px-5 py-3.5 text-center text-xs leading-relaxed text-zinc-200 sm:text-sm">
              {activeLightboxItem.captions[locale] || activeLightboxItem.captions.en}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
