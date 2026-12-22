import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { UsageDocs } from '../components/UsageDocs'
import type { SiteTheme } from '../config/screenshots'
import type { DesktopManifest } from '../hooks/useManifests'
import { manualTranslations, type ManualTabKey } from '../i18n/manual'
import type { ManualQuickJump } from '../i18n/productPage'
import type { SiteRouteCopy } from '../i18n/siteRoutes'
import type { Locale } from '../i18n/types'

interface DocsPageProps {
  locale: Locale
  theme: SiteTheme
  quickJumps: ManualQuickJump[]
  routeCopy: SiteRouteCopy['docsPage']
  desktop: DesktopManifest | null
}

const VALID_BOOKS: ManualTabKey[] = ['desktop', 'ios', 'pda']

function resolveBook(raw: string | undefined): ManualTabKey {
  if (raw && VALID_BOOKS.includes(raw as ManualTabKey)) {
    return raw as ManualTabKey
  }
  return 'desktop'
}

export function DocsPage({ locale, theme, quickJumps, routeCopy, desktop }: DocsPageProps) {
  const { book: bookParam, chapter: chapterParam } = useParams<{
    book?: string
    chapter?: string
  }>()
  const location = useLocation()
  const navigate = useNavigate()

  const activeBook = resolveBook(bookParam)
  const chapters = manualTranslations[locale].books[activeBook].chapters
  const matchedChapter = chapterParam
    ? chapters.find((item) => item.id === chapterParam)
    : undefined
  const activeChapterId = matchedChapter?.id || chapters[0]?.id || ''

  // Normalize /docs or invalid book/chapter params to canonical URL without losing hash
  useEffect(() => {
    if (!activeChapterId) return
    if (bookParam !== activeBook || chapterParam !== activeChapterId) {
      navigate(`/docs/${activeBook}/${activeChapterId}${location.hash}`, { replace: true })
    }
  }, [bookParam, chapterParam, activeBook, activeChapterId, location.hash, navigate])

  // Ensure hash anchor (e.g. #ref-3) scrolls into view after lazy DocsPage mounts
  useEffect(() => {
    if (!location.hash || location.hash === '#') return
    const targetId = location.hash.slice(1)
    const rafId = window.requestAnimationFrame(() => {
      const el = document.getElementById(targetId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [location.hash, activeBook, activeChapterId])

  const handleSelectChapter = useCallback(
    (tab: ManualTabKey, chapterId: string) => {
      const targetChapters = manualTranslations[locale].books[tab].chapters
      const resolvedChapter =
        targetChapters.find((item) => item.id === chapterId)?.id || targetChapters[0]?.id || ''
      navigate(`/docs/${tab}/${resolvedChapter}`)
    },
    [locale, navigate]
  )

  return (
    <UsageDocs
      locale={locale}
      theme={theme}
      quickJumps={quickJumps}
      activeTab={activeBook}
      activeChapterId={activeChapterId}
      onSelectChapter={handleSelectChapter}
      routeCopy={routeCopy}
      desktop={desktop}
    />
  )
}

export default DocsPage
