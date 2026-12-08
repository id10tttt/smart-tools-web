import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Globe, Home, Moon, Sun } from 'lucide-react'
import { manualTranslations } from '../i18n/manual'
import { LOCALES, type Locale, type Translations } from '../i18n/types'
import { GiggleLogo } from './PlatformIcons'

const HOME_URL = 'https://giggletrade.com/'

interface NavbarProps {
  t: Translations
  locale: Locale
  onLocaleChange: (locale: Locale) => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}

export function Navbar({
  t,
  locale,
  onLocaleChange,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [langOpen, setLangOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentLocaleMeta = LOCALES.find((item) => item.code === locale) || LOCALES[0]

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setLangOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#09090B]/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href={HOME_URL}
          className="flex items-center gap-2.5 text-zinc-950 transition-opacity hover:opacity-90 dark:text-white"
        >
          <GiggleLogo className="h-8 w-8 shrink-0" />
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-extrabold tracking-tight">Giggle</span>
            <span className="text-lg font-bold tracking-tight text-amber-500">Tech</span>
          </div>
          <span className="hidden rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300 sm:inline-block">
            SUITE
          </span>
        </a>

        <nav className="hidden items-center gap-1 rounded-full border border-zinc-200/80 bg-zinc-100/70 p-1 text-xs font-medium text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300 md:flex">
          <a
            href="#desktop"
            className="whitespace-nowrap rounded-full px-2.5 py-1.5 transition-colors hover:bg-white hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white lg:px-3.5"
          >
            {t.nav.desktop}
          </a>
          <a
            href="#mobile"
            className="whitespace-nowrap rounded-full px-2.5 py-1.5 transition-colors hover:bg-white hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white lg:px-3.5"
          >
            {t.nav.mobile}
          </a>
          <a
            href="#capabilities"
            className="whitespace-nowrap rounded-full px-2.5 py-1.5 transition-colors hover:bg-white hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white lg:px-3.5"
          >
            {t.nav.capabilities}
          </a>
          <a
            href="#guide"
            className="whitespace-nowrap rounded-full px-2.5 py-1.5 transition-colors hover:bg-white hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white lg:px-3.5"
          >
            {t.nav.guide}
          </a>
          <a
            href="#docs"
            className="whitespace-nowrap rounded-full px-2.5 py-1.5 transition-colors hover:bg-white hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white lg:px-3.5"
          >
            {manualTranslations[locale].navLabel}
          </a>
          <span className="mx-0.5 h-3.5 w-px bg-zinc-300/80 dark:bg-white/10" aria-hidden="true" />
          <a
            href={HOME_URL}
            className="flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-amber-700 transition-colors hover:bg-white hover:text-amber-800 dark:text-amber-300 dark:hover:bg-white/10 dark:hover:text-amber-200 lg:px-3.5"
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            <span>{t.nav.home}</span>
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-label={t.nav.selectLanguage}
              aria-expanded={langOpen}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100/80 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-200/70 focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/20 dark:hover:bg-white/10"
            >
              <Globe className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>{currentLocaleMeta.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 opacity-60 transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {langOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-40 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1 shadow-xl shadow-black/10 dark:border-white/10 dark:bg-[#141418] dark:shadow-black/60"
              >
                {LOCALES.map((item) => {
                  const active = item.code === locale
                  return (
                    <button
                      key={item.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onLocaleChange(item.code)
                        setLangOpen(false)
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/5'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={t.nav.toggleTheme}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100/80 text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-200/70 focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/20 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}
