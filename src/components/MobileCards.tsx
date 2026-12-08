import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe2,
  Info,
  QrCode,
  RefreshCw,
  Smartphone,
} from 'lucide-react'
import type { AppStoreResolution } from '../config/releases'
import type { AndroidManifest } from '../hooks/useManifests'
import type { Translations } from '../i18n/types'
import { AndroidIcon, AppleIcon } from './PlatformIcons'

interface MobileCardsProps {
  t: Translations
  android: AndroidManifest | null
  loading: boolean
  androidError: boolean
  onRetry: () => void
  iosStore: AppStoreResolution
  isWeChat: boolean
}

export function MobileCards({
  t,
  android,
  loading,
  androidError,
  onRetry,
  iosStore,
  isWeChat,
}: MobileCardsProps) {
  const [copiedHash, setCopiedHash] = useState(false)

  const androidEntry = android?.android
  const hasDirectApk = Boolean(androidEntry?.apk_download_url)
  const androidDownloadUrl = androidEntry?.apk_download_url || androidEntry?.download_url || ''
  const androidVersion = androidEntry?.version || android?.version || ''
  const androidHash = androidEntry?.archive_sha256 || androidEntry?.sha256 || ''

  const handleCopyAndroidHash = async () => {
    if (!androidHash) return
    try {
      await navigator.clipboard.writeText(androidHash)
      setCopiedHash(true)
      window.setTimeout(() => setCopiedHash(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <section id="mobile" className="scroll-mt-24">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Android PDA Card */}
        <article className="surface-card relative flex flex-col justify-between overflow-hidden p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-300">
                <AndroidIcon className="h-3.5 w-3.5" />
                <span>{t.android.badge}</span>
              </div>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {t.android.requirement}
              </span>
            </div>

            <h3 className="mt-4 text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
              {t.android.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.android.subtitle}
            </p>

            {isWeChat && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>{t.android.wechatWarning}</span>
              </div>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-zinc-200/90 bg-zinc-50/90 p-4 dark:border-white/[0.08] dark:bg-[#0A0A0D]">
            {androidError ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{t.android.manifestError}</span>
                </div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t.android.retry}
                </button>
              </div>
            ) : loading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-36 rounded bg-zinc-200 dark:bg-white/10" />
                <div className="h-10 w-full rounded-xl bg-zinc-200 dark:bg-white/10" />
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  {androidVersion && (
                    <div className="inline-flex items-center gap-2">
                      <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-amber-800 dark:text-amber-300">
                        v{androidVersion}
                      </span>
                    </div>
                  )}

                  {androidDownloadUrl && (
                    <div>
                      <a
                        href={androidDownloadUrl}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm shadow-amber-500/15 transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-amber-500 sm:w-auto"
                      >
                        <Download className="h-4 w-4" />
                        <span>{hasDirectApk ? t.android.downloadApk : t.android.downloadZip}</span>
                      </a>
                    </div>
                  )}

                  {androidHash && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="max-w-[180px] truncate rounded bg-zinc-200/70 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-white/5 dark:text-zinc-300">
                        {androidHash}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyAndroidHash}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-300 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                      >
                        {copiedHash ? (
                          <>
                            <Check className="h-3 w-3 text-amber-500" />
                            <span>{t.desktop.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>SHA-256</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {!hasDirectApk && (
                    <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {t.android.zipNote}
                    </p>
                  )}
                </div>

                {androidDownloadUrl && (
                  <div className="flex shrink-0 flex-col items-center rounded-xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-white/10 dark:bg-white">
                    <QRCodeSVG
                      value={androidDownloadUrl}
                      size={104}
                      level="M"
                      bgColor="#FFFFFF"
                      fgColor="#18181B"
                    />
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700">
                      <QrCode className="h-3 w-3 text-amber-600" />
                      {t.android.scanQr}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </article>

        {/* iOS Quality Inspection Card */}
        <article className="surface-card relative flex flex-col justify-between overflow-hidden p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200">
                <Smartphone className="h-3.5 w-3.5 text-amber-500" />
                <span>{t.ios.badge}</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
                <Globe2 className="h-3 w-3 text-amber-500" />
                {t.ios.storefrontLabel}: {iosStore.storefrontCode}
              </span>
            </div>

            <h3 className="mt-4 text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
              {t.ios.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.ios.subtitle}
            </p>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-zinc-200/90 bg-zinc-100/80 p-3 text-xs leading-relaxed text-zinc-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span>{t.ios.desktopPairNote}</span>
            </div>

            {iosStore.isChinaMainlandFallback && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <div>
                  <p className="font-semibold">{t.ios.cnNoticeTitle}</p>
                  <p className="mt-0.5 leading-relaxed opacity-90">{t.ios.cnNoticeBody}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-zinc-200/90 bg-zinc-50/90 p-4 dark:border-white/[0.08] dark:bg-[#0A0A0D]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-3">
                <span className="inline-block font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {t.ios.requirement}
                </span>

                <div>
                  <a
                    href={iosStore.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-amber-500 sm:w-auto dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <AppleIcon className="h-4 w-4" />
                    <span>{t.ios.downloadOnAppStore}</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-75" />
                  </a>
                </div>

                <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {t.ios.scanHint}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-center rounded-xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-white/10 dark:bg-white">
                <QRCodeSVG
                  value={iosStore.url}
                  size={104}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#18181B"
                />
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700">
                  <QrCode className="h-3 w-3 text-amber-600" />
                  {t.ios.scanQr}
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
