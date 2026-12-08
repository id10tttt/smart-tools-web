import { useState } from 'react'
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileArchive,
  Info,
  Monitor,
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

// 按要求默认排序：Linux -> macOS (Apple Silicon / Intel) -> Windows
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
    <section id="desktop" className="scroll-mt-24">
      <div className="surface-card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-300">
                <Monitor className="h-3.5 w-3.5" />
                <span>{t.desktop.badge}</span>
              </div>
              {buildDate && (
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {t.desktop.buildTimeLabel}: {buildDate}
                </span>
              )}
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              {t.desktop.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.desktop.subtitle}
            </p>
          </div>

          <ul className="flex flex-col gap-1.5 text-xs text-zinc-600 lg:items-end dark:text-zinc-300">
            {t.desktop.features.map((feat) => (
              <li key={feat} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7">
          {error ? (
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-zinc-200/90 bg-zinc-50/90 p-5 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#0A0A0D]">
              <div className="flex items-center gap-2.5 text-sm text-amber-800 dark:text-amber-300">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{t.desktop.manifestError}</span>
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t.desktop.retry}
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ORDERED_PLATFORMS.map((key) => (
                <div
                  key={key}
                  className="animate-pulse space-y-3 rounded-xl border border-zinc-200/90 bg-zinc-50/90 p-5 dark:border-white/[0.08] dark:bg-[#0A0A0D]"
                >
                  <div className="h-5 w-40 rounded bg-zinc-200 dark:bg-white/10" />
                  <div className="h-10 w-48 rounded-xl bg-zinc-200 dark:bg-white/10" />
                  <div className="h-4 w-56 rounded bg-zinc-200 dark:bg-white/10" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ORDERED_PLATFORMS.map((key) => {
                const entry = manifest?.[key]
                const installer = entry?.installer
                const activeHash = installer?.sha256 || entry?.sha256 || ''
                const activeVersion = installer?.version || entry?.version || manifest?.version || ''
                const isDetected = key === initialTab

                return (
                  <div
                    key={key}
                    className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                      isDetected
                        ? 'border-amber-400/70 bg-amber-50/40 dark:border-amber-400/40 dark:bg-amber-500/[0.05]'
                        : 'border-zinc-200/90 bg-zinc-50/80 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#0A0A0D] dark:hover:border-white/15'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-800 shadow-xs dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-100">
                            {renderPlatformIcon(key)}
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-zinc-950 dark:text-white">
                              {t.platforms[key]}
                            </h3>
                            <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                              {t.platforms[`${key}_sub`]}
                            </p>
                          </div>
                        </div>

                        {activeVersion && (
                          <span className="shrink-0 rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-800 dark:text-amber-300">
                            v{activeVersion}
                          </span>
                        )}
                      </div>

                      {!entry ? (
                        <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
                          {t.desktop.unavailable}
                        </p>
                      ) : (
                        <>
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {installer ? (
                              <>
                                <a
                                  href={installer.download_url}
                                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 shadow-xs transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-amber-500"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>{t.desktop.downloadInstaller}</span>
                                </a>
                                <a
                                  href={entry.download_url}
                                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
                                >
                                  <FileArchive className="h-3.5 w-3.5" />
                                  <span>{t.desktop.downloadZip}</span>
                                </a>
                              </>
                            ) : (
                              <a
                                href={entry.download_url}
                                className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 shadow-xs transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-amber-500"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>{t.desktop.downloadZip}</span>
                              </a>
                            )}
                          </div>

                          {activeHash && (
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                                SHA-256:
                              </span>
                              <code className="max-w-[180px] truncate rounded bg-zinc-200/70 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-white/5 dark:text-zinc-300">
                                {activeHash}
                              </code>
                              <button
                                type="button"
                                onClick={() => handleCopy(key, activeHash)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                              >
                                {copiedKey === key ? (
                                  <>
                                    <Check className="h-3 w-3 text-amber-500" />
                                    <span>{t.desktop.copied}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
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
                      <p className="mt-3 flex items-start gap-1.5 border-t border-zinc-200/70 pt-2.5 text-[11px] leading-relaxed text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{t.desktop.linuxTip}</span>
                      </p>
                    )}

                    {key === 'macos_arm64' && (
                      <p className="mt-3 flex items-start gap-1.5 border-t border-zinc-200/70 pt-2.5 text-[11px] leading-relaxed text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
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
