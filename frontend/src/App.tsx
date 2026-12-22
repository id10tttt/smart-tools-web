import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { GiggleLogo } from './components/PlatformIcons'
import { resolveIosAppStore } from './config/releases'
import { useManifests } from './hooks/useManifests'
import { usePlatformDetect } from './hooks/usePlatformDetect'
import { homepageRedesignCopy } from './i18n/homepageRedesign'
import { contactPageCopy } from './i18n/contact'
import type { ManualTabKey } from './i18n/manual'
import { productPageCopy } from './i18n/productPage'
import { apiPageCopy, reportPageCopy } from './i18n/reportAndApi'
import { siteRouteCopy } from './i18n/siteRoutes'
import { detectInitialLocale, saveLocale, translations } from './i18n/translations'
import { LOCALES, type Locale } from './i18n/types'
import { ApiDocsPage } from './pages/ApiDocsPage'
import { CheckDetailPage } from './pages/CheckDetailPage'
import { ContactPage } from './pages/ContactPage'
import { DesktopDetailPage } from './pages/DesktopDetailPage'
import { DownloadsPage } from './pages/DownloadsPage'
import { LifecycleDetailPage } from './pages/LifecycleDetailPage'
import { OverviewPage } from './pages/OverviewPage'
import { ReportLookupPage } from './pages/ReportLookupPage'

const DocsPage = lazy(() => import('./pages/DocsPage'))
const ConsoleApp = lazy(() => import('./console/ConsoleApp'))

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'light'
  try {
    return localStorage.getItem('giggle-theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function scrollToHashTarget(rawHash: string, behavior: ScrollBehavior = 'auto'): boolean {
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

const LEGACY_HASH_REDIRECTS: Record<string, string> = {
  '#downloads': '/downloads',
  '#desktop': '/downloads#desktop',
  '#mobile': '/downloads#mobile',
  '#guide': '/downloads#guide',
  '#docs': '/docs',
}

export function App() {
  const [locale, setLocale] = useState<Locale>(detectInitialLocale)
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme)
  const location = useLocation()
  const navigate = useNavigate()
  const prevPathnameRef = useRef(location.pathname)

  const { platform, initialDesktopTab, isWeChat } = usePlatformDetect()
  const { desktop, android, loading, desktopError, androidError, refetch } = useManifests()

  const t = translations[locale]
  const pageCopy = productPageCopy[locale]
  const routeCopy = siteRouteCopy[locale]
  const redesignCopy = homepageRedesignCopy[locale]
  const iosStore = useMemo(() => resolveIosAppStore(locale), [locale])

  // Redirect legacy single-page hash links (e.g. /#downloads, /#guide, /#docs)
  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return
    const mapped = LEGACY_HASH_REDIRECTS[location.hash.toLowerCase()]
    if (mapped) {
      navigate(mapped, { replace: true })
    }
  }, [location.pathname, location.hash, navigate])

  // Manage scroll position on route or hash changes
  useEffect(() => {
    if (location.hash) {
      const rafId = window.requestAnimationFrame(() => {
        scrollToHashTarget(location.hash, 'smooth')
      })
      prevPathnameRef.current = location.pathname
      return () => window.cancelAnimationFrame(rafId)
    }

    if (prevPathnameRef.current !== location.pathname) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      prevPathnameRef.current = location.pathname
    }
  }, [location.pathname, location.hash])

  // Settle hash scroll on Downloads page once manifests finish loading
  useEffect(() => {
    if (loading || !location.hash) return
    const rafId = window.requestAnimationFrame(() => {
      scrollToHashTarget(location.hash, 'auto')
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [loading, location.hash])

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
    if (location.pathname.startsWith('/console')) {
      document.title = 'Smart Tools 控制台'
    } else if (location.pathname.startsWith('/desktop')) {
      document.title = redesignCopy.pageTitles.desktop
    } else if (location.pathname.startsWith('/check')) {
      document.title = redesignCopy.pageTitles.check
    } else if (location.pathname.startsWith('/lifecycle')) {
      document.title = redesignCopy.pageTitles.lifecycle
    } else if (location.pathname.startsWith('/downloads')) {
      document.title = routeCopy.pageTitles.downloads
    } else if (location.pathname.startsWith('/docs')) {
      document.title = routeCopy.pageTitles.docs
    } else if (location.pathname.startsWith('/report')) {
      document.title = routeCopy.pageTitles.report
    } else if (location.pathname.startsWith('/api')) {
      document.title = routeCopy.pageTitles.api
    } else if (location.pathname.startsWith('/contact')) {
      document.title = routeCopy.pageTitles.contact
    } else {
      document.title = pageCopy.pageTitle
    }
  }, [locale, location.pathname, pageCopy.pageTitle, redesignCopy.pageTitles, routeCopy.pageTitles])

  const handleLocaleChange = (next: Locale) => {
    setLocale(next)
    saveLocale(next)
  }

  const handleJumpToManual = useCallback(
    (tab: ManualTabKey, chapterId: string) => {
      navigate(`/docs/${tab}/${chapterId}`)
    },
    [navigate]
  )

  // 内部控制台采用独立 Ant Design 布局，自动跟随系统主题
  if (location.pathname.startsWith('/console')) {
    const prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches

    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: prefersDark ? '#000000' : '#f5f5f5',
              color: prefersDark ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.45)',
              fontSize: 14,
            }}
          >
            加载中...
          </div>
        }
      >
        <Routes>
          <Route path="/console/*" element={<ConsoleApp />} />
        </Routes>
      </Suspense>
    )
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7]">
      <Navbar
        t={t}
        navCopy={pageCopy.nav}
        routeCopy={routeCopy}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <OverviewPage
                t={t}
                pageCopy={pageCopy}
                routeCopy={routeCopy}
                locale={locale}
                theme={theme}
                platform={platform}
                initialDesktopTab={initialDesktopTab}
                desktop={desktop}
                iosStore={iosStore}
                onJumpToManual={handleJumpToManual}
              />
            }
          />
          <Route
            path="/desktop"
            element={
              <DesktopDetailPage
                pageCopy={pageCopy}
                locale={locale}
                theme={theme}
                onJumpToManual={handleJumpToManual}
              />
            }
          />
          <Route
            path="/check"
            element={
              <CheckDetailPage
                pageCopy={pageCopy}
                locale={locale}
                theme={theme}
                iosStore={iosStore}
                onJumpToManual={handleJumpToManual}
              />
            }
          />
          <Route
            path="/lifecycle"
            element={
              <LifecycleDetailPage
                pageCopy={pageCopy}
                locale={locale}
                onJumpToManual={handleJumpToManual}
              />
            }
          />
          <Route
            path="/downloads"
            element={
              <DownloadsPage
                t={t}
                pageCopy={pageCopy}
                routeCopy={routeCopy}
                locale={locale}
                desktop={desktop}
                android={android}
                loading={loading}
                desktopError={desktopError}
                androidError={androidError}
                onRetry={refetch}
                initialDesktopTab={initialDesktopTab}
                iosStore={iosStore}
                isWeChat={isWeChat}
              />
            }
          />
          <Route
            path="/docs"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F5F7] text-sm text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                    {routeCopy.docsPage.loading}
                  </div>
                }
              >
                <DocsPage
                  locale={locale}
                  theme={theme}
                  quickJumps={pageCopy.manualQuickJumps}
                  routeCopy={routeCopy.docsPage}
                  desktop={desktop}
                />
              </Suspense>
            }
          />
          <Route
            path="/docs/:book"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F5F7] text-sm text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                    {routeCopy.docsPage.loading}
                  </div>
                }
              >
                <DocsPage
                  locale={locale}
                  theme={theme}
                  quickJumps={pageCopy.manualQuickJumps}
                  routeCopy={routeCopy.docsPage}
                  desktop={desktop}
                />
              </Suspense>
            }
          />
          <Route
            path="/docs/:book/:chapter"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F5F7] text-sm text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                    {routeCopy.docsPage.loading}
                  </div>
                }
              >
                <DocsPage
                  locale={locale}
                  theme={theme}
                  quickJumps={pageCopy.manualQuickJumps}
                  routeCopy={routeCopy.docsPage}
                  desktop={desktop}
                />
              </Suspense>
            }
          />
          <Route
            path="/report"
            element={<ReportLookupPage copy={reportPageCopy[locale]} locale={locale} />}
          />
          <Route
            path="/api"
            element={<ApiDocsPage copy={apiPageCopy[locale]} locale={locale} />}
          />
          <Route
            path="/api/:section"
            element={<ApiDocsPage copy={apiPageCopy[locale]} locale={locale} />}
          />
          <Route
            path="/contact"
            element={<ContactPage copy={contactPageCopy[locale]} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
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

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
              <Link
                to="/"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {routeCopy.overviewNav}
              </Link>
              <Link
                to="/desktop"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {redesignCopy.nav.desktop}
              </Link>
              <Link
                to="/check"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {redesignCopy.nav.check}
              </Link>
              <Link
                to="/lifecycle"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {redesignCopy.nav.lifecycle}
              </Link>
              <Link
                to="/downloads"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {pageCopy.nav.downloads}
              </Link>
              <Link
                to="/docs"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {pageCopy.nav.manual}
              </Link>
              <Link
                to="/report"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {routeCopy.reportNav}
              </Link>
              <Link
                to="/api"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {routeCopy.apiNav}
              </Link>
              <Link
                to="/contact"
                className="transition-colors hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]"
              >
                {routeCopy.contactNav}
              </Link>
            </nav>
            <span className="hidden sm:inline opacity-35" aria-hidden="true">
              |
            </span>
            <p>
              Copyright © {new Date().getFullYear()} GiggleTech. {t.footer.copyright}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
