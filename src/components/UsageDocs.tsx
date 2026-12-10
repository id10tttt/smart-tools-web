import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Code2,
  Copy,
  Download,
  FileSpreadsheet,
  FolderOpen,
  Image as ImageIcon,
  Info,
  Link2,
  ListChecks,
  Menu,
  Monitor,
  Search,
  Smartphone,
  X,
  ZoomIn,
} from 'lucide-react'
import {
  CHAPTER_SCREENSHOTS,
  SCREENSHOT_UI_LABELS,
  manualTranslations,
  resolveChapterCapture,
  type ManualTabKey,
} from '../i18n/manual'
import type { SiteTheme } from '../config/screenshots'
import type { DesktopManifest } from '../hooks/useManifests'
import type { ManualQuickJump } from '../i18n/productPage'
import type { SiteRouteCopy } from '../i18n/siteRoutes'
import type { Locale } from '../i18n/types'
import { AndroidIcon, AppleIcon, LinuxIcon, WindowsIcon } from './PlatformIcons'
import { ThemedScreenshot } from './ThemedScreenshot'

interface UsageDocsProps {
  locale: Locale
  theme: SiteTheme
  quickJumps: ManualQuickJump[]
  activeTab: ManualTabKey
  activeChapterId?: string
  onSelectChapter: (tab: ManualTabKey, chapterId: string) => void
  routeCopy: SiteRouteCopy['docsPage']
  desktop?: DesktopManifest | null
}

const MANUAL_TABS: ManualTabKey[] = ['desktop', 'ios', 'pda']

const DESKTOP_DOWNLOAD_LABELS: Record<
  Locale,
  {
    heading: string
    downloadsPageLink: string
    downloadBtn: string
    copyUrl: string
    copied: string
    loading: string
    macArm: string
    macIntel: string
    win: string
    linux: string
  }
> = {
  'zh-CN': {
    heading: '三系统安装包直链下载',
    downloadsPageLink: '前往下载中心',
    downloadBtn: '下载',
    copyUrl: '复制链接',
    copied: '已复制',
    loading: '正在读取最新版本下载链接…',
    macArm: 'macOS (Apple Silicon · arm64)',
    macIntel: 'macOS (Intel · x86_64)',
    win: 'Windows (Win 10 / 11 64位)',
    linux: 'Linux (Ubuntu / Debian x86_64)',
  },
  'zh-TW': {
    heading: '三系統安裝檔直連下載',
    downloadsPageLink: '前往下載中心',
    downloadBtn: '下載',
    copyUrl: '複製連結',
    copied: '已複製',
    loading: '正在讀取最新版本下載連結…',
    macArm: 'macOS (Apple Silicon · arm64)',
    macIntel: 'macOS (Intel · x86_64)',
    win: 'Windows (Win 10 / 11 64位元)',
    linux: 'Linux (Ubuntu / Debian x86_64)',
  },
  en: {
    heading: 'Direct Download URLs (macOS / Windows / Linux)',
    downloadsPageLink: 'Open Downloads Hub',
    downloadBtn: 'Download',
    copyUrl: 'Copy URL',
    copied: 'Copied',
    loading: 'Loading latest release URLs…',
    macArm: 'macOS (Apple Silicon · arm64)',
    macIntel: 'macOS (Intel · x86_64)',
    win: 'Windows (Win 10 / 11 64-bit)',
    linux: 'Linux (Ubuntu / Debian x86_64)',
  },
  ja: {
    heading: '3 OS インストーラー直リンク',
    downloadsPageLink: 'ダウンロードページへ',
    downloadBtn: 'ダウンロード',
    copyUrl: 'URL をコピー',
    copied: 'コピー済み',
    loading: '最新バージョンの URL を取得中…',
    macArm: 'macOS (Apple Silicon · arm64)',
    macIntel: 'macOS (Intel · x86_64)',
    win: 'Windows (Win 10 / 11 64-bit)',
    linux: 'Linux (Ubuntu / Debian x86_64)',
  },
  fr: {
    heading: 'Liens de téléchargement directs (macOS / Windows / Linux)',
    downloadsPageLink: 'Centre de téléchargement',
    downloadBtn: 'Télécharger',
    copyUrl: 'Copier l’URL',
    copied: 'Copié',
    loading: 'Chargement des liens…',
    macArm: 'macOS (Apple Silicon · arm64)',
    macIntel: 'macOS (Intel · x86_64)',
    win: 'Windows (Win 10 / 11 64 bits)',
    linux: 'Linux (Ubuntu / Debian x86_64)',
  },
  es: {
    heading: 'Enlaces de descarga directa (macOS / Windows / Linux)',
    downloadsPageLink: 'Ir a descargas',
    downloadBtn: 'Descargar',
    copyUrl: 'Copiar URL',
    copied: 'Copiado',
    loading: 'Cargando enlaces de descarga…',
    macArm: 'macOS (Apple Silicon · arm64)',
    macIntel: 'macOS (Intel · x86_64)',
    win: 'Windows (Win 10 / 11 64 bits)',
    linux: 'Linux (Ubuntu / Debian x86_64)',
  },
  it: {
    heading: 'Link di download diretto (macOS / Windows / Linux)',
    downloadsPageLink: 'Vai ai download',
    downloadBtn: 'Scarica',
    copyUrl: 'Copia URL',
    copied: 'Copiato',
    loading: 'Caricamento link…',
    macArm: 'macOS (Apple Silicon · arm64)',
    macIntel: 'macOS (Intel · x86_64)',
    win: 'Windows (Win 10 / 11 64-bit)',
    linux: 'Linux (Ubuntu / Debian x86_64)',
  },
}

export function UsageDocs({
  locale,
  theme,
  quickJumps,
  activeTab,
  activeChapterId,
  onSelectChapter,
  routeCopy,
  desktop,
}: UsageDocsProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [expandedJson, setExpandedJson] = useState<string | null>(null)
  const [filterText, setFilterText] = useState('')
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false)
  const [collapsedBooks, setCollapsedBooks] = useState<Record<ManualTabKey, boolean>>({
    desktop: false,
    ios: false,
    pda: false,
  })

  useEffect(() => {
    setLightboxIndex(null)
    setExpandedJson(null)
    setMobileTreeOpen(false)
    setCollapsedBooks((prev) => (prev[activeTab] ? { ...prev, [activeTab]: false } : prev))
  }, [activeTab, activeChapterId])

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const formatJsonPreview = (raw: string) => {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2)
    } catch {
      return raw
    }
  }

  const manual = manualTranslations[locale]
  const screenshotLabels = SCREENSHOT_UI_LABELS[locale]
  const book = manual.books[activeTab]
  const foundIdx = activeChapterId
    ? book.chapters.findIndex((item) => item.id === activeChapterId)
    : 0
  const safeIndex = foundIdx >= 0 ? foundIdx : 0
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

  const handleChapterChange = (nextIndex: number) => {
    const targetChapter = book.chapters[nextIndex]
    if (!targetChapter) return
    onSelectChapter(activeTab, targetChapter.id)
  }

  const toggleBookCollapse = (key: ManualTabKey) => {
    setCollapsedBooks((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const normalizedFilter = filterText.trim().toLowerCase()

  const filteredTree = useMemo(() => {
    return MANUAL_TABS.map((tabKey) => {
      const targetBook = manual.books[tabKey]
      const matchedChapters = normalizedFilter
        ? targetBook.chapters.filter(
            (ch) =>
              ch.navTitle.toLowerCase().includes(normalizedFilter) ||
              ch.title.toLowerCase().includes(normalizedFilter) ||
              ch.lead.toLowerCase().includes(normalizedFilter)
          )
        : targetBook.chapters
      return {
        tabKey,
        book: targetBook,
        chapters: matchedChapters,
      }
    }).filter((entry) => !normalizedFilter || entry.chapters.length > 0)
  }, [manual.books, normalizedFilter])

  const renderTabIcon = (key: ManualTabKey) => {
    if (key === 'ios') return <AppleIcon className="h-3.5 w-3.5 shrink-0" />
    if (key === 'pda') return <AndroidIcon className="h-3.5 w-3.5 shrink-0" />
    return <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  }

  const activeLightboxItem =
    lightboxIndex !== null && screenshots[lightboxIndex] ? screenshots[lightboxIndex] : null

  const handleQuickJump = (tab: ManualTabKey, chapterId: string) => {
    onSelectChapter(tab, chapterId)
    setMobileTreeOpen(false)
  }

  const handleCopySectionLink = () => {
    if (typeof window === 'undefined') return
    void handleCopyText('section-link', window.location.href)
  }

  const renderSidebarTree = () => (
    <div className="flex flex-col gap-4">
      {/* Sidebar Title + Filter Input */}
      <div>
        <div className="flex items-center gap-2 px-1 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          <BookOpen className="h-4 w-4 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
          <span>{manual.title}</span>
        </div>
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#86868B]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={manual.tocTitle}
            aria-label={manual.tocTitle}
            className="w-full rounded-xl border border-black/[0.08] bg-white py-2 pl-8 pr-8 text-xs text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-2 focus:outline-offset-0 focus:outline-[#0071E3] dark:border-white/[0.1] dark:bg-[#1D1D1F] dark:text-[#F5F5F7]"
          />
          {filterText && (
            <button
              type="button"
              onClick={() => setFilterText('')}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#86868B] hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:hover:bg-white/[0.1] dark:hover:text-white"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible 3-Book Navigation Tree */}
      <nav aria-label={manual.tocTitle} className="space-y-3">
        {filteredTree.map(({ tabKey, book: treeBook, chapters }) => {
          const isCollapsed = !normalizedFilter && collapsedBooks[tabKey]
          const isCurrentBook = tabKey === activeTab
          return (
            <div key={tabKey}>
              <button
                type="button"
                aria-expanded={!isCollapsed}
                onClick={() => toggleBookCollapse(tabKey)}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#0071E3] ${
                  isCurrentBook
                    ? 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className={isCurrentBook ? 'text-[#0066CC] dark:text-[#2997FF]' : 'opacity-70'}>
                    {renderTabIcon(tabKey)}
                  </span>
                  <span className="truncate">{treeBook.tabLabel}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <span className="rounded-full bg-black/[0.05] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#A1A1A6]">
                    {chapters.length}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 opacity-60 transition-transform duration-200 ${
                      isCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </span>
              </button>

              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5 border-l border-black/[0.07] pl-2.5 ml-3.5 dark:border-white/[0.08]">
                  {chapters.map((item) => {
                    const isActiveChapter = tabKey === activeTab && item.id === chapter.id
                    const isSubChapter = Boolean(item.parentId)
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-current={isActiveChapter ? 'page' : undefined}
                          onClick={() => handleQuickJump(tabKey, item.id)}
                          className={`flex w-full cursor-pointer items-center gap-2 rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#0071E3] ${
                            isSubChapter ? 'pl-5 pr-2.5 py-1 text-[11.5px]' : 'px-2.5 py-1.5 text-xs'
                          } ${
                            isActiveChapter
                              ? 'bg-[#0071E3]/10 font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
                              : isSubChapter
                                ? 'font-normal text-[#6E6E73]/90 hover:bg-black/[0.04] hover:text-[#1D1D1F] dark:text-[#A1A1A6]/90 dark:hover:bg-white/[0.06] dark:hover:text-[#F5F5F7]'
                                : 'font-medium text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F5F7]'
                          }`}
                        >
                          {isSubChapter && (
                            <span
                              aria-hidden="true"
                              className={`h-1 w-1 shrink-0 rounded-full ${
                                isActiveChapter
                                  ? 'bg-[#0071E3] dark:bg-[#2997FF]'
                                  : 'bg-black/25 dark:bg-white/25'
                              }`}
                            />
                          )}
                          <span className="truncate">{item.navTitle}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </nav>

      {/* Quick-Jump Shortcuts */}
      {!normalizedFilter && quickJumps.length > 0 && (
        <div className="border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
          <div className="flex flex-wrap gap-1.5">
            {quickJumps.map((item) => {
              const isCurrent = activeTab === item.tab && chapter.id === item.chapterId
              return (
                <button
                  key={`${item.tab}-${item.chapterId}`}
                  type="button"
                  onClick={() => handleQuickJump(item.tab, item.chapterId)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    isCurrent
                      ? 'bg-[#0071E3] text-white'
                      : 'bg-white text-[#6E6E73] ring-1 ring-black/[0.08] hover:text-[#1D1D1F] dark:bg-[#1D1D1F] dark:text-[#A1A1A6] dark:ring-white/[0.1] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <section
      id="docs"
      className="bg-white dark:bg-black"
    >
      {/* Mobile Sticky Docs Menu Bar */}
      <div className="sticky top-13 z-30 border-b border-black/[0.06] bg-white/95 px-4 py-2.5 backdrop-blur-xl lg:hidden dark:border-white/[0.08] dark:bg-[#161617]/95">
        <button
          type="button"
          aria-expanded={mobileTreeOpen}
          onClick={() => setMobileTreeOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Menu className="h-4 w-4 shrink-0 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
            <span className="truncate font-semibold">{book.tabLabel}</span>
            <span aria-hidden="true" className="opacity-40">/</span>
            <span className="truncate text-[#6E6E73] dark:text-[#A1A1A6]">{chapter.navTitle}</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-[#86868B] transition-transform duration-200 ${
              mobileTreeOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {mobileTreeOpen && (
          <div className="mt-3 max-h-[65dvh] overflow-y-auto border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
            {renderSidebarTree()}
          </div>
        )}
      </div>

      {/* Main Docs Split: Left Tree Sidebar + Right Reading Pane */}
      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[288px_1fr]">
        {/* Left Navigation Tree (Desktop Sticky Sidebar) */}
        <aside className="hidden border-r border-black/[0.06] bg-[#FAFAFC] p-5 lg:sticky lg:top-13 lg:block lg:h-[calc(100dvh-3.25rem)] lg:overflow-y-auto dark:border-white/[0.08] dark:bg-[#161617]">
          {renderSidebarTree()}
        </aside>

        {/* Right Chapter Detail Pane */}
        <div className="min-w-0 flex flex-col justify-between bg-white px-4 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10 dark:bg-black">
          <div className="mx-auto w-full max-w-[880px] min-w-0 space-y-6">
            {/* Breadcrumb + Book Badge + Copy Link */}
            <div className="border-b border-black/[0.06] pb-6 dark:border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span>{routeCopy.breadcrumbRoot}</span>
                  <span aria-hidden="true" className="opacity-45">/</span>
                  <span>{book.tabLabel}</span>
                  <span aria-hidden="true" className="opacity-45">/</span>
                  <span className="font-mono font-medium text-[#0066CC] dark:text-[#2997FF]">
                    {manual.chapterPrefix} {safeIndex + 1}/{book.chapters.length}
                  </span>
                </nav>
                <div className="flex items-center gap-2">
                  <span className="hidden items-center gap-1.5 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11px] font-medium text-[#6E6E73] sm:inline-flex dark:bg-white/[0.08] dark:text-[#A1A1A6]">
                    {activeTab === 'desktop' ? (
                      <Monitor className="h-3 w-3 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                    ) : (
                      <Smartphone className="h-3 w-3 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                    )}
                    <span>{book.badge}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySectionLink}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
                  >
                    {copiedKey === 'section-link' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
                        <span>{routeCopy.linkCopied}</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                        <span>{routeCopy.copyLink}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <h1 className="mt-3 text-balance text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-3xl dark:text-[#F5F5F7]">
                {chapter.title}
              </h1>
              <p className="mt-2 text-sm leading-[1.65] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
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

                            {/* Per-OS Embedded Download URLs & Linux Distro Commands */}
                            {chapter.id === 'desktop-install' && (() => {
                              const dlCopy = DESKTOP_DOWNLOAD_LABELS[locale]
                              const isZh = locale === 'zh-CN' || locale === 'zh-TW'
                              const stepDownloads =
                                idx === 0
                                  ? [
                                      {
                                        key: 'macos_arm64',
                                        label: dlCopy.macArm,
                                        icon: <AppleIcon className="h-3.5 w-3.5 shrink-0" />,
                                        url:
                                          desktop?.macos_arm64?.installer?.download_url ||
                                          desktop?.macos_arm64?.download_url ||
                                          '',
                                      },
                                      {
                                        key: 'macos_x86_64',
                                        label: dlCopy.macIntel,
                                        icon: <AppleIcon className="h-3.5 w-3.5 shrink-0" />,
                                        url:
                                          desktop?.macos_x86_64?.installer?.download_url ||
                                          desktop?.macos_x86_64?.download_url ||
                                          '',
                                      },
                                    ]
                                  : idx === 1
                                    ? [
                                        {
                                          key: 'win_installer',
                                          label: dlCopy.win,
                                          icon: <WindowsIcon className="h-3.5 w-3.5 shrink-0 text-[#0071E3] dark:text-[#2997FF]" />,
                                          url:
                                            desktop?.win?.installer?.download_url ||
                                            desktop?.win?.download_url ||
                                            '',
                                        },
                                        ...(desktop?.win?.installer?.download_url &&
                                        desktop?.win?.download_url &&
                                        desktop.win.download_url !== desktop.win.installer.download_url
                                          ? [
                                              {
                                                key: 'win_zip',
                                                label: 'Windows Portable ZIP',
                                                icon: <WindowsIcon className="h-3.5 w-3.5 shrink-0 text-[#0071E3] dark:text-[#2997FF]" />,
                                                url: desktop.win.download_url,
                                              },
                                            ]
                                          : []),
                                      ]
                                    : idx === 2
                                      ? [
                                          {
                                            key: 'linux_zip',
                                            label: dlCopy.linux,
                                            icon: <LinuxIcon className="h-3.5 w-3.5 shrink-0" />,
                                            url:
                                              desktop?.linux?.installer?.download_url ||
                                              desktop?.linux?.download_url ||
                                              '',
                                          },
                                        ]
                                      : []

                              const linuxCommands =
                                idx === 2
                                  ? [
                                      {
                                        key: 'linux-debian',
                                        title: isZh ? 'Debian / Ubuntu（安装 USB 依赖并启动 usbmuxd）' : 'Debian / Ubuntu (Install USB deps & start usbmuxd)',
                                        cmd: 'sudo apt update\nsudo apt install -y libimobiledevice-utils libimobiledevice6 usbmuxd\nsudo systemctl enable --now usbmuxd',
                                      },
                                      {
                                        key: 'linux-fedora',
                                        title: isZh ? 'Fedora（安装 USB 依赖并启动 usbmuxd）' : 'Fedora (Install USB deps & start usbmuxd)',
                                        cmd: 'sudo dnf install -y libimobiledevice libimobiledevice-utils usbmuxd\nsudo systemctl enable --now usbmuxd',
                                      },
                                      {
                                        key: 'linux-run',
                                        title: isZh ? '解压并启动 Giggle' : 'Extract & launch Giggle',
                                        cmd: 'unzip giggle-linux.zip\n./giggle/giggle',
                                      },
                                    ]
                                  : []

                              return (
                                <div className="mt-3.5 space-y-2.5">
                                  {!desktop ? (
                                    <p className="text-[11px] text-[#86868B]">{dlCopy.loading}</p>
                                  ) : (
                                    stepDownloads.map(
                                      (row) =>
                                        row.url && (
                                          <div
                                            key={row.key}
                                            className="flex flex-col justify-between gap-2 rounded-xl border border-black/[0.06] bg-white p-3 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#1D1D1F]"
                                          >
                                            <div className="min-w-0 flex-1">
                                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                                                {row.icon}
                                                <span>{row.label}</span>
                                                {desktop?.version && (
                                                  <span className="rounded bg-[#0071E3]/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                                                    v{desktop.version}
                                                  </span>
                                                )}
                                              </div>
                                              <a
                                                href={row.url}
                                                title={row.url}
                                                className="mt-1 block truncate font-mono text-[11px] text-[#0066CC] hover:underline dark:text-[#2997FF]"
                                              >
                                                {row.url}
                                              </a>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1.5">
                                              <button
                                                type="button"
                                                onClick={() => void handleCopyText(`dl-${row.key}`, row.url)}
                                                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
                                              >
                                                {copiedKey === `dl-${row.key}` ? (
                                                  <>
                                                    <Check className="h-3 w-3 text-[#34C759]" aria-hidden="true" />
                                                    <span>{dlCopy.copied}</span>
                                                  </>
                                                ) : (
                                                  <>
                                                    <Copy className="h-3 w-3 opacity-75" aria-hidden="true" />
                                                    <span>{dlCopy.copyUrl}</span>
                                                  </>
                                                )}
                                              </button>
                                              <a
                                                href={row.url}
                                                className="apple-btn-primary px-3 py-1 text-[11px]"
                                              >
                                                <Download className="h-3 w-3" aria-hidden="true" />
                                                <span>{dlCopy.downloadBtn}</span>
                                              </a>
                                            </div>
                                          </div>
                                        )
                                    )
                                  )}

                                  {linuxCommands.length > 0 && (
                                    <div className="space-y-2 pt-1">
                                      {linuxCommands.map((block) => (
                                        <div
                                          key={block.key}
                                          className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.1] dark:bg-[#1D1D1F]"
                                        >
                                          <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#FAFAFC] px-3 py-1.5 text-[11px] font-medium text-[#6E6E73] dark:border-white/[0.08] dark:bg-[#161617] dark:text-[#A1A1A6]">
                                            <span>{block.title}</span>
                                            <button
                                              type="button"
                                              onClick={() => void handleCopyText(block.key, block.cmd)}
                                              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[#6E6E73] hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.08] dark:hover:text-white"
                                            >
                                              {copiedKey === block.key ? (
                                                <>
                                                  <Check className="h-3 w-3 text-[#34C759]" aria-hidden="true" />
                                                  <span>{dlCopy.copied}</span>
                                                </>
                                              ) : (
                                                <>
                                                  <Copy className="h-3 w-3" aria-hidden="true" />
                                                  <span>{dlCopy.copyUrl}</span>
                                                </>
                                              )}
                                            </button>
                                          </div>
                                          <pre className="overflow-x-auto p-3 font-mono text-[11.5px] leading-[1.65] text-[#1D1D1F] dark:text-[#F5F5F7]">
                                            <code>{block.cmd}</code>
                                          </pre>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )
                            })()}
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
                      {chapter.references.map((ref, refIdx) => (
                        <div
                          key={ref.label}
                          id={`ref-${refIdx}`}
                          className="scroll-mt-20 min-w-0 rounded-2xl bg-[#F5F5F7]/80 p-4 transition-shadow target:ring-2 target:ring-[#0071E3] dark:bg-[#262629]/80 dark:target:ring-[#2997FF]"
                        >
                          <h5 className="text-xs font-semibold text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
                            {ref.label}
                          </h5>
                          <p className="mt-1.5 break-words [overflow-wrap:anywhere] text-xs leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                            {ref.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* OS Directory Path Guide (Grouped Inset List) */}
                {chapter.directoryGuide && (
                  <div className="min-w-0">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      <FolderOpen className="h-4 w-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                      <span>{chapter.directoryGuide.title}</span>
                    </div>

                    <div className="overflow-hidden rounded-2xl bg-[#F5F5F7]/80 ring-1 ring-black/[0.06] dark:bg-[#262629]/80 dark:ring-white/[0.08]">
                      <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                        {chapter.directoryGuide.items.map((item) => {
                          const copyId = `dir-${item.os}`
                          const isCopied = copiedKey === copyId
                          return (
                            <div key={item.os} className="min-w-0 p-4 sm:px-5 sm:py-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-[#1D1D1F] shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:ring-white/[0.1]">
                                    {item.os === 'macos' ? (
                                      <AppleIcon className="h-3.5 w-3.5" />
                                    ) : item.os === 'windows' ? (
                                      <WindowsIcon className="h-3.5 w-3.5" />
                                    ) : (
                                      <LinuxIcon className="h-3.5 w-3.5" />
                                    )}
                                  </span>
                                  <span>{item.label}</span>
                                </div>
                                <kbd className="inline-flex items-center rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#6E6E73] ring-1 ring-black/[0.08] dark:bg-[#1D1D1F] dark:text-[#A1A1A6] dark:ring-white/[0.1]">
                                  {item.shortcut}
                                </kbd>
                              </div>

                              {/* Copyable Path Pill */}
                              <div className="mt-2.5 flex min-w-0 items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-black/[0.06] dark:bg-[#19191B] dark:ring-white/[0.08]">
                                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11.5px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                                  {item.path}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(copyId, item.path)}
                                  aria-label={`Copy ${item.label} path`}
                                  className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#F5F5F7] text-[#6E6E73] transition-colors hover:bg-[#E8E8ED] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-[#0071E3] dark:bg-[#2C2C2E] dark:text-[#A1A1A6] dark:hover:bg-[#3A3A3C] dark:hover:text-[#F5F5F7]"
                                >
                                  {isCopied ? (
                                    <Check className="h-3.5 w-3.5 text-[#28C840]" aria-hidden="true" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                </button>
                              </div>

                              {item.altPath && (
                                <p className="mt-1.5 break-words [overflow-wrap:anywhere] font-mono text-[11px] text-[#86868B]">
                                  {item.altPath}
                                </p>
                              )}

                              <p className="mt-2 text-xs leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                                {item.howToOpen}
                              </p>
                            </div>
                          )
                        })}
                      </div>

                      {/* File Naming & Custom Directory Footer */}
                      <div className="border-t border-black/[0.06] bg-black/[0.02] px-4 py-3 text-xs leading-[1.6] text-[#6E6E73] sm:px-5 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-[#A1A1A6]">
                        <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {chapter.directoryGuide.namingLabel}：
                        </span>
                        {chapter.directoryGuide.namingDetail}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sample Excel Table Preview */}
                {chapter.sampleTable && (
                  <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                        <span>{chapter.sampleTable.title}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                        <span className="rounded-md bg-[#F5F5F7] px-2 py-0.5 ring-1 ring-black/[0.06] dark:bg-[#262629] dark:ring-white/[0.08]">
                          {chapter.sampleTable.fileName}
                        </span>
                        <span className="rounded-md bg-[#0071E3]/10 px-2 py-0.5 text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                          {chapter.sampleTable.sheetName}
                        </span>
                        <span className="rounded-md bg-[#F5F5F7] px-2 py-0.5 text-[#86868B] dark:bg-[#262629]">
                          {chapter.sampleTable.columns.length} cols
                        </span>
                      </div>
                    </div>

                    {chapter.sampleTable.subtitle && (
                      <p className="mb-3 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                        {chapter.sampleTable.subtitle}
                      </p>
                    )}

                    <div className="min-w-0 overflow-hidden rounded-2xl ring-1 ring-black/[0.08] dark:ring-white/[0.1]">
                      <div className="w-full max-w-full overflow-x-auto bg-white dark:bg-[#19191B]">
                        <table className="w-max min-w-full border-collapse text-left text-xs">
                          <thead>
                            <tr className="border-b border-black/[0.08] bg-[#F5F5F7] dark:border-white/[0.08] dark:bg-[#262629]">
                              {chapter.sampleTable.columns.map((col) => (
                                <th
                                  key={col}
                                  scope="col"
                                  className="whitespace-nowrap border-r border-black/[0.05] px-3 py-2.5 text-[11.5px] font-semibold text-[#1D1D1F] last:border-r-0 dark:border-white/[0.06] dark:text-[#F5F5F7]"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {chapter.sampleTable.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="border-b border-black/[0.05] transition-colors hover:bg-[#F5F5F7]/50 last:border-b-0 dark:border-white/[0.06] dark:hover:bg-white/[0.03]"
                              >
                                {row.map((cell, cIdx) => {
                                  const isJsonCell = cell.startsWith('{')
                                  return (
                                    <td
                                      key={cIdx}
                                      className="whitespace-nowrap border-r border-black/[0.05] px-3 py-2.5 font-mono text-[11px] tabular-nums text-[#3A3A3C] last:border-r-0 dark:border-white/[0.06] dark:text-[#D1D1D6]"
                                    >
                                      {isJsonCell ? (
                                        <div className="flex items-center gap-2">
                                          <span className="max-w-[200px] truncate text-[#6E6E73] dark:text-[#A1A1A6]">
                                            {cell}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setExpandedJson((prev) => (prev === cell ? null : cell))
                                            }
                                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#0071E3]/10 px-2 py-0.5 font-sans text-[11px] font-medium text-[#0066CC] transition-colors hover:bg-[#0071E3]/15 dark:bg-[#2997FF]/15 dark:text-[#2997FF] dark:hover:bg-[#2997FF]/25"
                                          >
                                            <Code2 className="h-3 w-3" aria-hidden="true" />
                                            <span>{expandedJson === cell ? 'Hide JSON' : 'JSON'}</span>
                                          </button>
                                        </div>
                                      ) : (
                                        cell || <span className="text-[#86868B]/60">—</span>
                                      )}
                                    </td>
                                  )
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Expandable Formatted JSON Viewer */}
                      {expandedJson && (
                        <div className="border-t border-black/[0.08] bg-[#FAFAFC] p-4 dark:border-white/[0.08] dark:bg-[#141416]">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#6E6E73] dark:text-[#A1A1A6]">
                              完整DeviceInfo(JSON)
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyText('sample-json', formatJsonPreview(expandedJson))}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-medium text-[#1D1D1F] ring-1 ring-black/[0.08] transition-colors hover:bg-[#F5F5F7] dark:bg-[#262629] dark:text-[#F5F5F7] dark:ring-white/[0.1] dark:hover:bg-[#2C2C2E]"
                            >
                              {copiedKey === 'sample-json' ? (
                                <Check className="h-3 w-3 text-[#28C840]" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{copiedKey === 'sample-json' ? 'Copied' : 'Copy JSON'}</span>
                            </button>
                          </div>
                          <pre className="max-h-64 overflow-auto rounded-xl bg-white p-3 font-mono text-[11px] leading-relaxed text-[#1D1D1F] ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:text-[#E5E5EA] dark:ring-white/[0.08]">
                            {formatJsonPreview(expandedJson)}
                          </pre>
                        </div>
                      )}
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
                        const capture = resolveChapterCapture(shot)

                        return (
                          <figure
                            key={shot.src}
                            className={`group ${
                              isCompact && screenshots.length % 2 === 1 ? 'md:col-span-2' : ''
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setLightboxIndex(idx)}
                              className={`relative block w-full cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-[#0071E3] ${
                                isCompact
                                  ? 'bg-[#F5F5F7] p-4 dark:bg-[#262629]'
                                  : isMobile
                                    ? 'flex justify-center bg-[#F5F5F7] p-4 dark:bg-[#262629]'
                                    : 'ring-1 ring-black/[0.06] shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] dark:ring-white/[0.08] dark:shadow-[0_12px_36px_-12px_rgba(0,0,0,0.65)]'
                              }`}
                            >
                              {capture ? (
                                <ThemedScreenshot
                                  platform={capture.platform}
                                  file={capture.file}
                                  locale={locale}
                                  theme={theme}
                                  fallbackSrc={shot.src}
                                  alt={caption}
                                  loading="lazy"
                                  className={`transition-transform duration-300 ${
                                    isCompact
                                      ? 'mx-auto max-h-36 w-auto rounded-lg group-hover:scale-[1.015]'
                                      : isMobile
                                        ? 'max-h-96 w-auto rounded-2xl shadow-md group-hover:scale-[1.015]'
                                        : 'block w-full object-cover group-hover:scale-[1.02]'
                                  }`}
                                />
                              ) : (
                                <img
                                  src={shot.src}
                                  alt={caption}
                                  loading="lazy"
                                  className={`transition-transform duration-300 ${
                                    isCompact
                                      ? 'mx-auto max-h-36 w-auto rounded-lg group-hover:scale-[1.015]'
                                      : isMobile
                                        ? 'max-h-96 w-auto rounded-2xl shadow-md group-hover:scale-[1.015]'
                                        : 'block w-full scale-[1.018] object-cover group-hover:scale-[1.03]'
                                  }`}
                                />
                              )}
                              <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white opacity-80 backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            </button>

                            <figcaption className="mt-2.5 px-1 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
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
              <div className="mx-auto mt-10 flex w-full max-w-[880px] items-center justify-between gap-2 border-t border-black/[0.06] pt-5 dark:border-white/[0.08]">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => handleChapterChange(Math.max(0, safeIndex - 1))}
                  className="apple-btn-secondary px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-35 sm:px-4 sm:py-1.5"
                >
                  <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{manual.prevChapter}</span>
                </button>

                <span className="shrink-0 font-mono text-xs text-[#86868B]">
                  {safeIndex + 1} / {book.chapters.length}
                </span>

                <button
                  type="button"
                  disabled={safeIndex === book.chapters.length - 1}
                  onClick={() => handleChapterChange(Math.min(book.chapters.length - 1, safeIndex + 1))}
                  className="apple-btn-primary px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-35 sm:px-4 sm:py-1.5"
                >
                  <span>{manual.nextChapter}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
          </div>
        </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && lightboxIndex !== null && (() => {
        const lightboxCapture = resolveChapterCapture(activeLightboxItem)
        const lightboxCaption = activeLightboxItem.captions[locale] || activeLightboxItem.captions.en
        return (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2.5 backdrop-blur-xl sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[20px] bg-[#1D1D1F] shadow-2xl ring-1 ring-white/15 sm:rounded-[24px]"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-[#A1A1A6] sm:px-5 sm:py-3.5">
                <span className="font-mono">
                  {lightboxIndex + 1} / {screenshots.length}
                </span>
                <button
                  type="button"
                  aria-label={screenshotLabels.closePreview}
                  onClick={() => setLightboxIndex(null)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-[#2997FF] sm:h-8 sm:w-8"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-auto bg-black/40 p-3 sm:p-6">
                {screenshots.length > 1 && (
                  <button
                    type="button"
                    aria-label={manual.prevChapter}
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + screenshots.length) % screenshots.length)
                    }
                    className="hidden sm:flex sm:absolute sm:left-3 z-10 h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-[#2997FF]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}

                {lightboxCapture ? (
                  <ThemedScreenshot
                    platform={lightboxCapture.platform}
                    file={lightboxCapture.file}
                    locale={locale}
                    theme={theme}
                    fallbackSrc={activeLightboxItem.src}
                    alt={lightboxCaption}
                    className="max-h-[68dvh] w-auto max-w-full rounded-xl object-contain shadow-xl sm:max-h-[72vh]"
                  />
                ) : (
                  <img
                    src={activeLightboxItem.src}
                    alt={lightboxCaption}
                    className="max-h-[68dvh] w-auto max-w-full rounded-xl object-contain shadow-xl sm:max-h-[72vh]"
                  />
                )}

                {screenshots.length > 1 && (
                  <button
                    type="button"
                    aria-label={manual.nextChapter}
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % screenshots.length)}
                    className="hidden sm:flex sm:absolute sm:right-3 z-10 h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-[#2997FF]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="border-t border-white/10 px-4 py-3 sm:px-6 sm:py-4">
                <p className="text-center text-xs leading-relaxed text-[#F5F5F7] sm:text-sm">
                  {lightboxCaption}
                </p>
                {screenshots.length > 1 && (
                  <div className="mt-3 flex items-center justify-center gap-3 sm:hidden">
                    <button
                      type="button"
                      aria-label={manual.prevChapter}
                      onClick={() =>
                        setLightboxIndex((lightboxIndex - 1 + screenshots.length) % screenshots.length)
                      }
                      className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-white/10 text-xs font-medium text-white active:bg-white/20"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>{manual.prevChapter}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={manual.nextChapter}
                      onClick={() => setLightboxIndex((lightboxIndex + 1) % screenshots.length)}
                      className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-white/10 text-xs font-medium text-white active:bg-white/20"
                    >
                      <span>{manual.nextChapter}</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })()}
    </section>
  )
}
