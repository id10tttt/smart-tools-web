import { useState } from 'react'
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileArchive,
  Info,
  RefreshCw,
} from 'lucide-react'
import type { DesktopManifest } from '../hooks/useManifests'
import type { DesktopTabKey } from '../hooks/usePlatformDetect'
import type { Translations } from '../i18n/types'
import { AppleIcon, LinuxIcon, WindowsIcon } from './PlatformIcons'

interface DesktopCardProps {
  t: Translations
  manifest: DesktopManifest | null
  loading: boolean
  error: boolean
  onRetry: () => void
  initialTab: DesktopTabKey
}

// Default platform order: Linux -> macOS (Apple Silicon / Intel) -> Windows
const ORDERED_PLATFORMS: DesktopTabKey[] = ['linux', 'macos_arm64', 'macos_x86_64', 'win']

export function DesktopCard({
  t,
  manifest,
  loading,
  error,
  onRetry,
  initialTab,
}: DesktopCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const buildDate = manifest?.build_time
    ? new Date(manifest.build_time).toISOString().slice(0, 10)
    : null

  const handleCopy = async (key: string, hash: string) => {
    if (!hash) return
    try {
      await navigator.clipboard.writeText(hash)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(null), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  const renderPlatformIcon = (key: DesktopTabKey) => {
    if (key === 'win') return <WindowsIcon className="h-5 w-5" />
    if (key === 'linux') return <LinuxIcon className="h-5 w-5" />
    return <AppleIcon className="h-5 w-5" />
  }

  return (
    <section
      id="desktop"
      className="scroll-mt-12 bg-[#F5F5F7] py-20 sm:py-28 dark:bg-[#161617]"
    >
      <div className="mx-auto max-w-[1024px] px-4 sm:px-6">
        {/* Centered Apple Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
            {t.desktop.badge}
          </p>
          <h2 className="mt-2.5 text-balance text-3xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
            {t.desktop.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.5] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {t.desktop.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            {t.desktop.features.map((feat) => (
              <span key={feat} className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#86868B]" aria-hidden="true" />
                <span>{feat}</span>
              </span>
            ))}
            {buildDate && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <span className="h-1 w-1 rounded-full bg-[#86868B]" aria-hidden="true" />
                <span>
                  {t.desktop.buildTimeLabel}: {buildDate}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Platform Download Cards */}
        <div className="mt-12">
          {error ? (
            <div className="apple-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">
                <AlertCircle className="h-5 w-5 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                <span>{t.desktop.manifestError}</span>
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="apple-btn-secondary px-4 py-2 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.desktop.retry}
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {ORDERED_PLATFORMS.map((key) => (
                <div key={key} className="apple-card animate-pulse space-y-4 p-7">
                  <div className="h-5 w-40 rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
                  <div className="h-10 w-44 rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
                  <div className="h-4 w-56 rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {ORDERED_PLATFORMS.map((key) => {
                const entry = manifest?.[key]
                const installer = entry?.installer
                const activeHash = installer?.sha256 || entry?.sha256 || ''
                const activeVersion = installer?.version || entry?.version || manifest?.version || ''
                const isDetected = key === initialTab

                return (
                  <div
                    key={key}
                    className={`apple-card flex flex-col justify-between p-6 transition-all duration-300 sm:p-7 ${
                      isDetected
                        ? 'ring-2 ring-[#0071E3] dark:ring-[#2997FF]'
                        : 'hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F5F5F7] text-[#1D1D1F] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]">
                            {renderPlatformIcon(key)}
                          </div>
                          <div>
                            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                              {t.platforms[key]}
                            </h3>
                            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                              {t.platforms[`${key}_sub`]}
                            </p>
                          </div>
                        </div>

                        {activeVersion && (
                          <span className="shrink-0 rounded-full bg-[#F5F5F7] px-2.5 py-1 font-mono text-[11px] font-medium text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#A1A1A6]">
                            v{activeVersion}
                          </span>
                        )}
                      </div>

                      {!entry ? (
                        <p className="mt-5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                          {t.desktop.unavailable}
                        </p>
                      ) : (
                        <>
                          <div className="mt-6 flex flex-wrap items-center gap-2.5">
                            {installer ? (
                              <>
                                <a
                                  href={installer.download_url}
                                  className="apple-btn-primary px-4 py-2 text-xs"
                                >
                                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{t.desktop.downloadInstaller}</span>
                                </a>
                                <a
                                  href={entry.download_url}
                                  className="apple-btn-secondary px-4 py-2 text-xs"
                                >
                                  <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{t.desktop.downloadZip}</span>
                                </a>
                              </>
                            ) : (
                              <a
                                href={entry.download_url}
                                className="apple-btn-primary px-4 py-2 text-xs"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t.desktop.downloadZip}</span>
                              </a>
                            )}
                          </div>

                          {activeHash && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[10px] uppercase tracking-wider text-[#86868B]">
                                SHA-256
                              </span>
                              <code className="max-w-[170px] truncate rounded-md bg-[#F5F5F7] px-2 py-0.5 font-mono text-[11px] text-[#6E6E73] dark:bg-white/[0.06] dark:text-[#A1A1A6]">
                                {activeHash}
                              </code>
                              <button
                                type="button"
                                onClick={() => handleCopy(key, activeHash)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-[#0066CC] transition-colors hover:bg-[#0071E3]/10 focus-visible:outline-2 focus-visible:outline-[#0071E3] dark:text-[#2997FF] dark:hover:bg-[#2997FF]/15"
                              >
                                {copiedKey === key ? (
                                  <>
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    <span>{t.desktop.copied}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                    <span>{t.desktop.copySha256}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {key === 'linux' && (
                      <p className="mt-5 flex items-start gap-2 border-t border-black/[0.06] pt-3.5 text-xs leading-relaxed text-[#6E6E73] dark:border-white/[0.08] dark:text-[#A1A1A6]">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86868B]" aria-hidden="true" />
                        <span>{t.desktop.linuxTip}</span>
                      </p>
                    )}

                    {key === 'macos_arm64' && (
                      <p className="mt-5 flex items-start gap-2 border-t border-black/[0.06] pt-3.5 text-xs leading-relaxed text-[#6E6E73] dark:border-white/[0.08] dark:text-[#A1A1A6]">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86868B]" aria-hidden="true" />
                        <span>{t.desktop.macChipTip}</span>
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
