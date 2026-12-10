import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DesktopCard } from './components/DesktopCard'
import { DesktopShowcase } from './components/DesktopShowcase'
import { GiggleCheckSection } from './components/GiggleCheckSection'
import { GigglePdaSection } from './components/GigglePdaSection'
import { Hero } from './components/Hero'
import { InstallGuide } from './components/InstallGuide'
import { MobileCards } from './components/MobileCards'
import { Navbar } from './components/Navbar'
import { GiggleLogo } from './components/PlatformIcons'
import { UsageDocs } from './components/UsageDocs'
import { resolveIosAppStore } from './config/releases'
import { useManifests } from './hooks/useManifests'
import { usePlatformDetect } from './hooks/usePlatformDetect'
import type { ManualTabKey } from './i18n/manual'
import { productPageCopy } from './i18n/productPage'
import { detectInitialLocale, saveLocale, translations } from './i18n/translations'
import { LOCALES, type Locale } from './i18n/types'

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'light'
  try {
    return localStorage.getItem('giggle-theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function scrollToHashElement(behavior: ScrollBehavior = 'auto'): boolean {
  const rawHash = window.location.hash
  if (!rawHash || rawHash === '#') return false
  let targetId = rawHash.slice(1)
  try {
    targetId = decodeURIComponent(targetId)
  } catch {
    // keep raw fragment if malformed
  }
  const el = document.getElementById(targetId)
  if (!el) return false
  el.scrollIntoView({ behavior, block: 'start' })
  return true
}

export function App() {
  const [locale, setLocale] = useState<Locale>(detectInitialLocale)
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme)
  const [manualJump, setManualJump] = useState<{
    tab: ManualTabKey
    chapterId: string
    nonce: number
  } | null>(null)
  const userInteractedRef = useRef(false)
  const hasSettledInitialHashRef = useRef(false)

  const { platform, initialDesktopTab, isWeChat } = usePlatformDetect()
  const { desktop, android, loading, desktopError, androidError, refetch } = useManifests()

  const t = translations[locale]
  const pageCopy = productPageCopy[locale]
  const iosStore = useMemo(() => resolveIosAppStore(locale), [locale])

  useEffect(() => {
    const markInteracted = () => {
      userInteractedRef.current = true
    }
    window.addEventListener('wheel', markInteracted, { passive: true, once: true })
    window.addEventListener('touchstart', markInteracted, { passive: true, once: true })
    window.addEventListener('pointerdown', markInteracted, { passive: true, once: true })

    let rafId = 0
    if (window.location.hash && window.location.hash !== '#') {
      rafId = window.requestAnimationFrame(() => {
        scrollToHashElement('auto')
      })
    }

    const handleHashChange = () => {
      window.requestAnimationFrame(() => {
        scrollToHashElement('smooth')
      })
    }
    window.addEventListener('hashchange', handleHashChange)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('wheel', markInteracted)
      window.removeEventListener('touchstart', markInteracted)
      window.removeEventListener('pointerdown', markInteracted)
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  useEffect(() => {
    if (loading || hasSettledInitialHashRef.current) return
    hasSettledInitialHashRef.current = true
    if (userInteractedRef.current) return
    if (!window.location.hash || window.location.hash === '#') return

    const rafId = window.requestAnimationFrame(() => {
      scrollToHashElement('auto')
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [loading])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem('giggle-theme', theme)
    } catch {
      // ignore
    }
  }, [theme])

  useEffect(() => {
    const meta = LOCALES.find((item) => item.code === locale)
    document.documentElement.lang = meta?.htmlLang || 'en'
    document.title = pageCopy.pageTitle
  }, [locale, pageCopy.pageTitle])

  const handleLocaleChange = (next: Locale) => {
    setLocale(next)
    saveLocale(next)
  }

  const handleJumpToManual = useCallback((tab: ManualTabKey, chapterId: string) => {
    setManualJump((prev) => ({
      tab,
      chapterId,
      nonce: (prev?.nonce ?? 0) + 1,
    }))
    const docsEl = document.getElementById('docs')
    if (docsEl) {
      docsEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7]">
      <Navbar
        t={t}
        navCopy={pageCopy.nav}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      <main>
        {/* 1. Hero: Batch Activate iPhone -> Auto-Generate Excel */}
        <Hero
          t={t}
          copy={pageCopy.hero}
          locale={locale}
          theme={theme}
          platform={platform}
          initialDesktopTab={initialDesktopTab}
          desktop={desktop}
        />

        {/* 2. Desktop Tools: Batch Activate & Excel, USB Readout, Label Printing */}
        <DesktopShowcase
          copy={pageCopy.desktopTools}
          locale={locale}
          theme={theme}
          onJumpToManual={handleJumpToManual}
        />

        {/* 3. Giggle Check: iOS Functional Tests, Cosmetic Grading & Report */}
        <GiggleCheckSection
          copy={pageCopy.giggleCheck}
          locale={locale}
          theme={theme}
          iosStore={iosStore}
          onJumpToManual={handleJumpToManual}
        />

        {/* 4. Giggle PDA: In-Warehouse Stock Transfer & Floor Operations */}
        <GigglePdaSection
          copy={pageCopy.gigglePda}
          onJumpToManual={handleJumpToManual}
        />

        {/* 5. Downloads Hub (Desktop + iOS + PDA + Install Q&A) */}
        <section
          id="downloads"
          className="scroll-mt-14 bg-white py-16 sm:py-24 lg:py-32 dark:bg-black"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
                {pageCopy.downloads.eyebrow}
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
                {pageCopy.downloads.title}
              </h2>
              <p className="mt-4 text-pretty text-base leading-[1.55] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
                {pageCopy.downloads.subtitle}
              </p>
            </div>

            <div className="mt-14 sm:mt-16">
              <DesktopCard
                t={t}
                heading={pageCopy.downloads.desktopHeading}
                manifest={desktop}
                loading={loading}
                error={desktopError}
                onRetry={refetch}
                initialTab={initialDesktopTab}
              />

              <MobileCards
                t={t}
                heading={pageCopy.downloads.mobileHeading}
                pdaRequirementNote={pageCopy.downloads.pdaRequirementNote}
                android={android}
                loading={loading}
                androidError={androidError}
                onRetry={refetch}
                iosStore={iosStore}
                isWeChat={isWeChat}
              />
            </div>
          </div>
        </section>

        {/* Install FAQ / Notes (preserves #guide anchor) */}
        <InstallGuide t={t} />

        {/* 6. Operation Manuals (Desktop + iOS + PDA with Task Quick-Jumps) */}
        <UsageDocs
          locale={locale}
          theme={theme}
          quickJumps={pageCopy.manualQuickJumps}
          requestedTab={manualJump?.tab}
          requestedChapterId={manualJump?.chapterId}
          requestNonce={manualJump?.nonce}
        />
      </main>

      <footer className="border-t border-black/[0.06] bg-white dark:border-white/[0.08] dark:bg-black">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#6E6E73] sm:flex-row sm:px-6 lg:px-8 2xl:max-w-[1440px] dark:text-[#A1A1A6]">
          <div className="flex items-center gap-2.5">
            <GiggleLogo className="h-6 w-6" />
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
              <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                GiggleTech
              </span>
              <span className="hidden sm:inline opacity-40" aria-hidden="true">
                ·
              </span>
              <span>{t.footer.tagline}</span>
            </div>
          </div>
          <p>
            Copyright © {new Date().getFullYear()} GiggleTech. {t.footer.copyright}
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
