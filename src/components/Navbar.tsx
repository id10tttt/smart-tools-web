import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Globe, Menu, Moon, Sun, X } from 'lucide-react'
import type { ProductPageCopy } from '../i18n/productPage'
import { LOCALES, type Locale, type Translations } from '../i18n/types'
import { GiggleLogo } from './PlatformIcons'

const HOME_URL = 'https://giggletrade.com/'

interface NavbarProps {
  t: Translations
  navCopy: ProductPageCopy['nav']
  locale: Locale
  onLocaleChange: (locale: Locale) => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}

export function Navbar({
  t,
  navCopy,
  locale,
  onLocaleChange,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [langOpen, setLangOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentLocaleMeta = LOCALES.find((item) => item.code === locale) || LOCALES[0]

  const navItems = [
    { href: '#desktop-tools', label: navCopy.desktopTools },
    { href: '#giggle-check', label: navCopy.mobileCheck },
    { href: '#giggle-pda', label: navCopy.warehousePda },
    { href: '#downloads', label: navCopy.downloads },
    { href: '#guide', label: t.nav.guide },
    { href: '#docs', label: navCopy.manual },
  ]

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setLangOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangOpen(false)
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl backdrop-saturate-[180%] dark:border-white/[0.08] dark:bg-[#161617]/85">
      <div className="mx-auto flex h-13 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        <a
          href={HOME_URL}
          className="flex items-center gap-2 text-[#1D1D1F] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:text-[#F5F5F7]"
        >
          <GiggleLogo className="h-6 w-6 shrink-0" />
          <span className="text-[15px] font-semibold tracking-[-0.015em]">GiggleTech</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-5 text-[13px] font-normal text-[#1D1D1F]/80 dark:text-[#F5F5F7]/85 md:flex lg:gap-7"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap transition-colors hover:text-[#0066CC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071E3] dark:hover:text-[#2997FF]"
            >
              {item.label}
            </a>
          ))}
          <a
            href={HOME_URL}
            className="whitespace-nowrap text-[#0066CC] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071E3] dark:text-[#2997FF]"
          >
            {t.nav.home}
          </a>
        </nav>

        <div className="flex items-center gap-1.5">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-label={t.nav.selectLanguage}
              aria-expanded={langOpen}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-normal text-[#1D1D1F]/85 transition-colors hover:bg-black/[0.05] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-[#0071E3] sm:h-8 sm:px-2.5 dark:text-[#F5F5F7]/85 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <Globe className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
              <span className="hidden sm:inline">{currentLocaleMeta.label}</span>
              <span className="sm:hidden">{currentLocaleMeta.shortLabel}</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3 w-3 opacity-60 transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {langOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-40 overflow-hidden rounded-2xl border border-black/[0.08] bg-white/95 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#1D1D1F]/95 dark:shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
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
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#0071E3] ${
                        active
                          ? 'bg-[#0071E3] font-medium text-white'
                          : 'text-[#1D1D1F] hover:bg-black/[0.05] dark:text-[#F5F5F7] dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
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
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1D1D1F]/85 transition-colors hover:bg-black/[0.05] hover:text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-[#0071E3] sm:h-8 sm:w-8 dark:text-[#F5F5F7]/85 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? navCopy.menuClose : navCopy.menuOpen}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1D1D1F]/85 transition-colors hover:bg-black/[0.05] focus-visible:outline-2 focus-visible:outline-[#0071E3] md:hidden dark:text-[#F5F5F7]/85 dark:hover:bg-white/[0.08]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-black/[0.06] bg-white/95 px-4 py-3 backdrop-blur-xl md:hidden dark:border-white/[0.08] dark:bg-[#161617]/95"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-[#0071E3] dark:text-[#F5F5F7] dark:hover:bg-white/[0.06]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={HOME_URL}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#0066CC] transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-[#0071E3] dark:text-[#2997FF] dark:hover:bg-white/[0.06]"
            >
              {t.nav.home}
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
