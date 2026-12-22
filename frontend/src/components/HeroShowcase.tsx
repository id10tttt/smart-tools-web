import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Printer,
  Smartphone,
  Tag,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { HeroShowcaseSlide, Translations } from '../i18n/types'
import { GiggleLogo } from './PlatformIcons'

interface HeroShowcaseProps {
  t: Translations
}

const SLIDE_IMAGES: Record<HeroShowcaseSlide['id'], string> = {
  'activate-reset': '/showcase/01-activate-reset.png',
  'label-printing': '/showcase/02-label-printing.jpg',
  'activate-print-label': '/showcase/03-activate-print-label.jpg',
  'idevice-inspect': '/showcase/04-idevice-inspect.jpg',
}

const SLIDE_ICONS: Record<HeroShowcaseSlide['id'], typeof Zap> = {
  'activate-reset': Zap,
  'label-printing': Printer,
  'activate-print-label': Tag,
  'idevice-inspect': Smartphone,
}

const AUTOPLAY_INTERVAL_MS = 5500

export function HeroShowcase({ t }: HeroShowcaseProps) {
  const slides = t.hero.showcaseSlides
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const total = slides.length
  const safeIndex = total > 0 ? activeIndex % total : 0
  const currentSlide = slides[safeIndex]

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return
      setActiveIndex(((index % total) + total) % total)
    },
    [total],
  )

  const goPrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex])
  const goNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPrefersReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (isPaused || isHovered || prefersReducedMotion || total <= 1) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total)
    }, AUTOPLAY_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [isPaused, isHovered, prefersReducedMotion, total, safeIndex])

  if (!currentSlide) return null

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goPrev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goNext()
    }
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const deltaX = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) goNext()
      else goPrev()
    }
  }

  return (
    <div
      className="mx-auto mt-12 max-w-[960px] sm:mt-16"
      role="region"
      aria-roledescription="carousel"
      aria-label="Giggle Workstation Showcase"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
    >
      {/* Feature Selector Pills */}
      <div
        className="mb-5 flex flex-wrap items-center justify-center gap-2"
        role="tablist"
        aria-label="Workstation features"
      >
        {slides.map((slide, idx) => {
          const Icon = SLIDE_ICONS[slide.id]
          const isActive = idx === safeIndex
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => goTo(idx)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:px-4 sm:py-2 sm:text-[13px] ${
                isActive
                  ? 'bg-[#1D1D1F] text-white shadow-sm dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                  : 'bg-[#F5F5F7] text-[#6E6E73] hover:bg-[#EAEAEF] hover:text-[#1D1D1F] dark:bg-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-[#2A2A2D] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{slide.tab}</span>
            </button>
          )
        })}
      </div>

      {/* macOS Hardware/Software Showcase Stage */}
      <div className="group relative overflow-hidden rounded-[20px] bg-white shadow-[0_24px_80px_-20px_rgba(0,0,0,0.14),0_2px_12px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.08] sm:rounded-[24px] dark:bg-[#1D1D1F] dark:shadow-[0_32px_96px_-24px_rgba(0,0,0,0.85)] dark:ring-white/[0.12]">
        <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#F5F5F7]/90 px-4 py-3 dark:border-white/[0.08] dark:bg-[#2A2A2D]/90">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#FF5F57] ring-1 ring-black/10" />
            <span className="h-3 w-3 rounded-full bg-[#FEBC2E] ring-1 ring-black/10" />
            <span className="h-3 w-3 rounded-full bg-[#28C840] ring-1 ring-black/10" />
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            <GiggleLogo className="h-4 w-4 rounded p-0 ring-0" />
            <span className="truncate">{currentSlide.windowTitle}</span>
          </div>
          <span className="hidden text-[11px] font-medium text-[#86868B] sm:inline">
            macOS · Windows · Linux
          </span>
        </div>

        {/* Slide Viewport */}
        <div
          className="relative aspect-[1024/656] w-full overflow-hidden bg-white dark:bg-[#1D1D1F]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="h-full w-full shrink-0"
                aria-hidden={idx !== safeIndex}
              >
                <img
                  src={SLIDE_IMAGES[slide.id]}
                  alt={slide.alt}
                  draggable={false}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="block h-full w-full select-none object-cover object-top"
                />
              </div>
            ))}
          </div>

          {/* Prev / Next Controls */}
          <button
            type="button"
            onClick={goPrev}
            aria-label={t.hero.showcasePrev}
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#1D1D1F] shadow-md ring-1 ring-black/10 backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100 dark:bg-[#1D1D1F]/85 dark:text-[#F5F5F7] dark:ring-white/15 dark:hover:bg-[#1D1D1F]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label={t.hero.showcaseNext}
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#1D1D1F] shadow-md ring-1 ring-black/10 backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100 dark:bg-[#1D1D1F]/85 dark:text-[#F5F5F7] dark:ring-white/15 dark:hover:bg-[#1D1D1F]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Caption & Playback Indicators */}
      <div className="mt-5 flex flex-col items-center gap-3.5 px-2">
        <p className="max-w-2xl text-pretty text-center text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
          {currentSlide.caption}
        </p>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide pagination">
            {slides.map((slide, idx) => {
              const isActive = idx === safeIndex
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={slide.tab}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => goTo(idx)}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] ${
                    isActive
                      ? 'w-7 bg-[#0071E3] dark:bg-[#2997FF]'
                      : 'w-2 bg-black/15 hover:bg-black/30 dark:bg-white/20 dark:hover:bg-white/40'
                  }`}
                />
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? t.hero.showcasePlay : t.hero.showcasePause}
            title={isPaused ? t.hero.showcasePlay : t.hero.showcasePause}
            className="ml-1 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#F5F5F7] text-[#6E6E73] transition-colors hover:bg-[#EAEAEF] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-[#2A2A2D] dark:hover:text-[#F5F5F7]"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
