import { useEffect, useMemo, useRef, useState } from 'react'
import { DesktopCard } from './components/DesktopCard'
import { FeatureGrid } from './components/FeatureGrid'
import { Hero } from './components/Hero'
import { InstallGuide } from './components/InstallGuide'
import { MobileCards } from './components/MobileCards'
import { Navbar } from './components/Navbar'
import { GiggleLogo } from './components/PlatformIcons'
import { UsageDocs } from './components/UsageDocs'
import { resolveIosAppStore } from './config/releases'
import { useManifests } from './hooks/useManifests'
import { usePlatformDetect } from './hooks/usePlatformDetect'
import { detectInitialLocale, saveLocale, translations } from './i18n/translations'
import { LOCALES, type Locale } from './i18n/types'

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark'
  try {
    return localStorage.getItem('giggle-theme') === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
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
  const userInteractedRef = useRef(false)
  const hasSettledInitialHashRef = useRef(false)

  const { platform, initialDesktopTab, isWeChat } = usePlatformDetect()
  const { desktop, android, loading, desktopError, androidError, refetch } = useManifests()

  const t = translations[locale]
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
    document.title = t.meta.pageTitle
  }, [locale, t.meta.pageTitle])

  const handleLocaleChange = (next: Locale) => {
    setLocale(next)
    saveLocale(next)
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100">
      <Navbar
        t={t}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      <main>
        <Hero
          t={t}
          platform={platform}
          desktop={desktop}
          android={android}
          loading={loading}
          iosStore={iosStore}
        />

        <div className="mx-auto max-w-6xl space-y-16 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <DesktopCard
            t={t}
            manifest={desktop}
            loading={loading}
            error={desktopError}
            onRetry={refetch}
            initialTab={initialDesktopTab}
          />

          <MobileCards
            t={t}
            android={android}
            loading={loading}
            androidError={androidError}
            onRetry={refetch}
            iosStore={iosStore}
            isWeChat={isWeChat}
          />

          <FeatureGrid t={t} />

          <InstallGuide t={t} />

          <UsageDocs locale={locale} />
        </div>
      </main>

      <footer className="border-t border-zinc-200/80 bg-white/70 dark:border-white/[0.08] dark:bg-[#070709]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <GiggleLogo className="h-7 w-7" />
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
              <span className="font-bold text-zinc-900 dark:text-white">
                Giggle<span className="text-amber-500">Tech</span>
              </span>
              <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">·</span>
              <span>{t.footer.tagline}</span>
            </div>
          </div>
          <p>
            © {new Date().getFullYear()} GiggleTech. {t.footer.copyright}
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
