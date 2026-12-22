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
} from 'lucide-react'
import type { AppStoreResolution } from '../config/releases'
import type { AndroidManifest } from '../hooks/useManifests'
import type { Translations } from '../i18n/types'
import { AndroidIcon, AppleIcon } from './PlatformIcons'

interface MobileCardsProps {
  t: Translations
  heading: string
  pdaRequirementNote: string
  publicBadge?: string
  internalBadge?: string
  android: AndroidManifest | null
  loading: boolean
  androidError: boolean
  onRetry: () => void
  iosStore: AppStoreResolution
  isWeChat: boolean
}

export function MobileCards({
  t,
  heading,
  pdaRequirementNote,
  publicBadge,
  internalBadge,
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
    <div id="mobile" className="mt-14 scroll-mt-16 sm:mt-16">
      <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-2xl dark:text-[#F5F5F7]">
        {heading}
      </h3>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* iOS Quality Inspection Card (Giggle Check) */}
        <article className="apple-card-alt flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <AppleIcon className="h-3.5 w-3.5" />
                  <span>{t.ios.badge}</span>
                </span>
                {publicBadge && (
                  <span className="rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                    {publicBadge}
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                <Globe2 className="h-3 w-3" aria-hidden="true" />
                {t.ios.storefrontLabel}: {iosStore.storefrontCode}
              </span>
            </div>

            <h4 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[26px] sm:leading-[1.15] dark:text-[#F5F5F7]">
              {t.ios.title}
            </h4>
            <p className="mt-3 text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
              {t.ios.subtitle}
            </p>

            {iosStore.isChinaMainlandFallback && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-950 dark:bg-amber-400/10 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{t.ios.cnNoticeTitle}</p>
                  <p className="mt-0.5 opacity-90">{t.ios.cnNoticeBody}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-7 rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1D1D1F] dark:shadow-none dark:ring-white/[0.08]">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-3.5">
                <span className="inline-block font-mono text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  {t.ios.requirement}
                </span>

                <div>
                  <a
                    href={iosStore.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1D1D1F] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-black active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:w-auto dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white"
                  >
                    <AppleIcon className="h-4 w-4" />
                    <span>{t.ios.downloadOnAppStore}</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                  </a>
                </div>

                <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                  {t.ios.scanHint}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-center rounded-2xl bg-[#F5F5F7] p-3 text-center dark:bg-white">
                <QRCodeSVG
                  value={iosStore.url}
                  size={100}
                  level="M"
                  bgColor="transparent"
                  fgColor="#1D1D1F"
                />
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#1D1D1F]">
                  <QrCode className="h-3 w-3 text-[#0071E3]" aria-hidden="true" />
                  {t.ios.scanQr}
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Android PDA Card (Giggle PDA) */}
        <article className="apple-card-alt flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#0066CC] dark:text-[#2997FF]">
                  <AndroidIcon className="h-3.5 w-3.5" />
                  <span>{t.android.badge}</span>
                </span>
                {internalBadge && (
                  <span className="rounded-full bg-[#EC921A]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#B4690E] dark:bg-[#F5A623]/15 dark:text-[#F5A623]">
                    {internalBadge}
                  </span>
                )}
              </div>
              <span className="font-mono text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {t.android.requirement}
              </span>
            </div>

            <h4 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[26px] sm:leading-[1.15] dark:text-[#F5F5F7]">
              {t.android.title}
            </h4>
            <p className="mt-3 text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
              {t.android.subtitle}
            </p>

            <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-white/80 p-3.5 text-xs leading-relaxed text-[#6E6E73] ring-1 ring-black/[0.04] dark:bg-white/[0.04] dark:text-[#A1A1A6] dark:ring-white/[0.06]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
              <span>{pdaRequirementNote}</span>
            </div>

            {isWeChat && (
              <div className="mt-3.5 flex items-start gap-2.5 rounded-2xl bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-950 dark:bg-amber-400/10 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>{t.android.wechatWarning}</span>
              </div>
            )}
          </div>

          <div className="mt-7 rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1D1D1F] dark:shadow-none dark:ring-white/[0.08]">
            {androidError ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" aria-hidden="true" />
                  <span>{t.android.manifestError}</span>
                </div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="apple-btn-secondary px-3 py-1.5 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.android.retry}
                </button>
              </div>
            ) : loading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-32 rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
                <div className="h-10 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
              </div>
            ) : (
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1 space-y-3.5">
                  {androidVersion && (
                    <span className="inline-block rounded-full bg-[#F5F5F7] px-2.5 py-0.5 font-mono text-xs font-medium text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#A1A1A6]">
                      v{androidVersion}
                    </span>
                  )}

                  {androidDownloadUrl && (
                    <div>
                      <a
                        href={androidDownloadUrl}
                        className="apple-btn-primary w-full px-5 py-2.5 text-sm sm:w-auto"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>{hasDirectApk ? t.android.downloadApk : t.android.downloadZip}</span>
                      </a>
                    </div>
                  )}

                  {androidHash && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="max-w-[160px] truncate rounded-md bg-[#F5F5F7] px-2 py-0.5 font-mono text-[11px] text-[#6E6E73] dark:bg-white/[0.06] dark:text-[#A1A1A6]">
                        {androidHash}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyAndroidHash}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-[#0066CC] transition-colors hover:bg-[#0071E3]/10 focus-visible:outline-2 focus-visible:outline-[#0071E3] dark:text-[#2997FF] dark:hover:bg-[#2997FF]/15"
                      >
                        {copiedHash ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>{t.desktop.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>SHA-256</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {!hasDirectApk && (
                    <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                      {t.android.zipNote}
                    </p>
                  )}
                </div>

                {androidDownloadUrl && (
                  <div className="flex shrink-0 flex-col items-center rounded-2xl bg-[#F5F5F7] p-3 text-center dark:bg-white">
                    <QRCodeSVG
                      value={androidDownloadUrl}
                      size={100}
                      level="M"
                      bgColor="transparent"
                      fgColor="#1D1D1F"
                    />
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#1D1D1F]">
                      <QrCode className="h-3 w-3 text-[#0071E3]" aria-hidden="true" />
                      {t.android.scanQr}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  )
}
