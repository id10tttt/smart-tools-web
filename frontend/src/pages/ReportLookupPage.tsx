import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FileDown,
  FileSearch,
  Info,
  Loader2,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react'
import { PrintableInspectionReport } from '../components/PrintableInspectionReport'
import { SecurityCheckSection } from '../components/SecurityCheckSection'
import type { ReportPageCopy } from '../i18n/reportAndApi'
import { translateReportDetail, translateReportItemTitle } from '../i18n/reportTranslator'
import type { Locale } from '../i18n/types'
import {
  IMEI_REGEX,
  SERIAL_REGEX,
  queryInspectionReport,
  type InspectionReport,
  type InspectionReportItem,
} from '../services/inspectionReportApi'
import {
  extractDeviceBasicInfo,
  normalizeSecurityChecks,
} from '../utils/inspectionReportHelpers'

interface ReportLookupPageProps {
  copy: ReportPageCopy
  locale: Locale
}

type ItemFilter = 'all' | 'fail' | 'pass' | 'inspected' | 'skip'

const STATUS_PRIORITY: Record<string, number> = {
  fail: 0,
  inspected: 1,
  pending: 2,
  skip: 3,
  pass: 4,
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'pass':
      return 'bg-[#34C759]/12 text-[#1E8E3E] dark:bg-[#30D158]/15 dark:text-[#30D158]'
    case 'fail':
      return 'bg-[#FF3B30]/12 text-[#D70015] dark:bg-[#FF453A]/15 dark:text-[#FF6961]'
    case 'inspected':
      return 'bg-[#0071E3]/10 text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
    default:
      return 'bg-black/[0.06] text-[#6E6E73] dark:bg-white/[0.1] dark:text-[#A1A1A6]'
  }
}

function formatSummaryText(
  imei: string,
  sn: string,
  report: InspectionReport,
  copy: ReportPageCopy,
  locale: Locale
): string {
  const checks = normalizeSecurityChecks(report)
  const icloudText =
    checks.icloud.code === 'associated'
      ? copy.securityStatus.icloudAssociated
      : copy.securityStatus.ok
  const mdmText =
    checks.mdm.code === 'detected'
      ? copy.securityStatus.mdmDetected
      : checks.mdm.code === 'incomplete'
        ? copy.securityStatus.mdmIncomplete
        : checks.mdm.code === 'failed'
          ? copy.securityStatus.mdmFailed
          : copy.securityStatus.ok
  const oemText =
    checks.oem.code === 'abnormal'
      ? copy.securityStatus.oemAbnormal
      : checks.oem.code === 'mismatch'
        ? copy.securityStatus.oemMismatch
        : checks.oem.code === 'repaired'
          ? copy.securityStatus.oemRepaired
          : checks.oem.code === 'warning'
            ? copy.securityStatus.oemWarning
            : copy.securityStatus.ok
  const header = [
    `IMEI: ${imei}`,
    `SN: ${sn}`,
    `${copy.gradeLabel}: ${report.grade || '-'}`,
    `${copy.completedAtLabel}: ${report.completed_at || '-'}`,
    `${copy.icloudLabel}: ${icloudText} | ${copy.mdmLabel}: ${mdmText} | ${copy.oemLabel}: ${oemText}`,
    `${copy.remarkLabel}: ${report.remark ? translateReportDetail(report.remark, locale) : copy.noRemark}`,
  ]
  const itemLines = report.items.map((item) => {
    const label = copy.statusLabels[item.status] || item.status
    const title = translateReportItemTitle(item.title, locale)
    const details = item.details.map((d) => translateReportDetail(d, locale))
    const base = `- ${title}: ${label}`
    return details.length > 0 ? `${base} (${details.join('; ')})` : base
  })
  return [...header, '', ...itemLines].join('\n')
}

export function ReportLookupPage({ copy, locale }: ReportLookupPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialImei = (searchParams.get('imei') || '').replace(/\s+/g, '')
  const initialSn = (searchParams.get('sn') || '').replace(/\s+/g, '').toUpperCase()

  const [imei, setImei] = useState(initialImei)
  const [sn, setSn] = useState(initialSn)
  const [touched, setTouched] = useState({ imei: false, sn: false })
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [queriedPair, setQueriedPair] = useState<{ imei: string; sn: string } | null>(null)
  const [report, setReport] = useState<InspectionReport | null>(null)
  const [filter, setFilter] = useState<ItemFilter>('all')
  const [showRawJson, setShowRawJson] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const autoQueriedRef = useRef(false)

  const cleanImei = imei.trim()
  const cleanSn = sn.trim().toUpperCase()
  const imeiValid = IMEI_REGEX.test(cleanImei)
  const snValid = SERIAL_REGEX.test(cleanSn)

  const runQuery = useCallback(
    async (targetImei: string, targetSn: string) => {
      setLoading(true)
      setErrorMessage(null)
      setFilter('all')
      setShowRawJson(false)
      try {
        const result = await queryInspectionReport(targetImei, targetSn)
        setReport(result)
        setQueriedPair({ imei: targetImei, sn: targetSn })
        setHasSearched(true)
      } catch (err) {
        const raw = err instanceof Error ? err.message : ''
        if (raw === 'INVALID_IMEI') {
          setErrorMessage(copy.imeiError)
        } else if (raw === 'INVALID_SERIAL') {
          setErrorMessage(copy.snError)
        } else {
          setErrorMessage(raw || copy.errorTitle)
        }
        setReport(null)
        setHasSearched(true)
      } finally {
        setLoading(false)
      }
    },
    [copy.errorTitle, copy.imeiError, copy.snError]
  )

  // Auto-query once if opened via a shared URL like /report?imei=...&sn=...
  useEffect(() => {
    if (autoQueriedRef.current) return
    if (IMEI_REGEX.test(initialImei) && SERIAL_REGEX.test(initialSn)) {
      autoQueriedRef.current = true
      void runQuery(initialImei, initialSn)
    }
  }, [initialImei, initialSn, runQuery])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setTouched({ imei: true, sn: true })
    if (!imeiValid || !snValid) return
    setSearchParams({ imei: cleanImei, sn: cleanSn }, { replace: true })
    void runQuery(cleanImei, cleanSn)
  }

  const handleClear = () => {
    setImei('')
    setSn('')
    setTouched({ imei: false, sn: false })
    setErrorMessage(null)
    setReport(null)
    setHasSearched(false)
    setQueriedPair(null)
    setSearchParams({}, { replace: true })
  }

  const handleCopy = async (key: string, text: string) => {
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

  const stats = useMemo(() => {
    const items = report?.items || []
    let pass = 0
    let fail = 0
    let inspected = 0
    let skipped = 0
    for (const item of items) {
      if (item.status === 'pass') pass++
      else if (item.status === 'fail') fail++
      else if (item.status === 'inspected') inspected++
      else if (item.status === 'skip') skipped++
    }
    return { total: items.length, pass, fail, inspected, skipped }
  }, [report])

  const sortedItems: InspectionReportItem[] = useMemo(() => {
    if (!report) return []
    return [...report.items].sort(
      (a, b) => (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9)
    )
  }, [report])

  const filteredItems: InspectionReportItem[] = useMemo(() => {
    if (filter === 'all') return sortedItems
    return sortedItems.filter((item) => item.status === filter)
  }, [sortedItems, filter])

  const deviceInfo = useMemo(() => {
    if (!report || !queriedPair) return null
    return extractDeviceBasicInfo(queriedPair.imei, queriedPair.sn, report, copy, locale)
  }, [report, queriedPair, copy, locale])

  const securityChecks = useMemo(() => {
    if (!report) return null
    return normalizeSecurityChecks(report)
  }, [report])

  const handleExportPdf = useCallback(() => {
    if (!queriedPair) return
    const previousTitle = document.title
    document.title = `GiggleCheck-Report-${queriedPair.imei}-${queriedPair.sn}-${locale}`
    const restore = () => {
      document.title = previousTitle
      window.removeEventListener('afterprint', restore)
    }
    window.addEventListener('afterprint', restore)
    window.print()
    // Fallback for browsers that do not reliably fire afterprint
    window.setTimeout(restore, 2000)
  }, [queriedPair, locale])

  return (
    <>
      <section className="min-h-[calc(100dvh-10rem)] bg-[#F5F5F7] py-10 sm:py-16 dark:bg-[#161617] print:hidden">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2.5 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
            {copy.title}
          </h1>
          <p className="mt-3.5 text-pretty text-base leading-[1.55] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {copy.subtitle}
          </p>
        </div>

        {/* Search Card: Inline single-row on desktop, stacked full-width on mobile */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="apple-card mt-8 p-5 sm:mt-10 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-[1fr_1fr_auto] md:items-start md:gap-4">
            <div>
              <label
                htmlFor="report-imei"
                className="block text-xs font-semibold leading-4 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                {copy.imeiLabel}
              </label>
              <input
                id="report-imei"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={15}
                value={imei}
                onChange={(e) => setImei(e.target.value.replace(/\s+/g, ''))}
                onBlur={() => setTouched((prev) => ({ ...prev, imei: true }))}
                placeholder={copy.imeiPlaceholder}
                aria-invalid={touched.imei && !imeiValid}
                className={`mt-2 block h-11 w-full rounded-xl border bg-[#F5F5F7]/70 px-3.5 font-mono text-sm text-[#1D1D1F] placeholder:font-sans placeholder:text-[#86868B] focus:bg-white focus:outline-2 focus:outline-offset-0 focus:outline-[#0071E3] dark:bg-[#262629] dark:text-[#F5F5F7] dark:focus:bg-[#1D1D1F] ${
                  touched.imei && !imeiValid
                    ? 'border-[#FF3B30] dark:border-[#FF453A]'
                    : 'border-black/[0.08] dark:border-white/[0.12]'
                }`}
              />
              {touched.imei && !imeiValid && (
                <p className="mt-1.5 text-xs text-[#D70015] dark:text-[#FF6961]">
                  {copy.imeiError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="report-sn"
                className="block text-xs font-semibold leading-4 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                {copy.snLabel}
              </label>
              <input
                id="report-sn"
                type="text"
                autoComplete="off"
                maxLength={20}
                value={sn}
                onChange={(e) => setSn(e.target.value.replace(/\s+/g, '').toUpperCase())}
                onBlur={() => setTouched((prev) => ({ ...prev, sn: true }))}
                placeholder={copy.snPlaceholder}
                aria-invalid={touched.sn && !snValid}
                className={`mt-2 block h-11 w-full rounded-xl border bg-[#F5F5F7]/70 px-3.5 font-mono text-sm uppercase text-[#1D1D1F] placeholder:font-sans placeholder:normal-case placeholder:text-[#86868B] focus:bg-white focus:outline-2 focus:outline-offset-0 focus:outline-[#0071E3] dark:bg-[#262629] dark:text-[#F5F5F7] dark:focus:bg-[#1D1D1F] ${
                  touched.sn && !snValid
                    ? 'border-[#FF3B30] dark:border-[#FF453A]'
                    : 'border-black/[0.08] dark:border-white/[0.12]'
                }`}
              />
              {touched.sn && !snValid && (
                <p className="mt-1.5 text-xs text-[#D70015] dark:text-[#FF6961]">
                  {copy.snError}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1 md:pt-6">
              <button
                type="submit"
                disabled={loading}
                className="apple-btn-primary h-11 w-full rounded-xl px-6 text-sm disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{copy.submittingBtn}</span>
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.submitBtn}</span>
                  </>
                )}
              </button>

              {(imei || sn || hasSearched) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-black/[0.12] bg-white px-4 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:border-white/[0.16] dark:bg-[#262629] dark:text-[#F5F5F7] dark:hover:bg-white/[0.1]"
                >
                  <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{copy.clearBtn}</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-black/[0.06] pt-4 text-xs text-[#6E6E73] sm:flex-row sm:items-start dark:border-white/[0.08] dark:text-[#A1A1A6]">
            <div className="space-y-1.5">
              <p className="flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
                <span>{copy.securityHint}</span>
              </p>
              <p className="flex items-start gap-1.5">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86868B]" aria-hidden="true" />
                <span>{copy.iosOnlyHint}</span>
              </p>
            </div>
            <Link to="/api" className="apple-link shrink-0 text-xs font-medium">
              <span>{copy.apiCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </form>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-[#FF3B30]/25 bg-[#FF3B30]/[0.06] p-4 text-sm text-[#D70015] dark:border-[#FF453A]/30 dark:bg-[#FF453A]/10 dark:text-[#FF6961]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">{copy.errorTitle}</p>
              <p className="mt-0.5 text-xs opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Not Found State */}
        {hasSearched && !loading && !errorMessage && !report && (
          <div className="apple-card mt-6 px-6 py-12 text-center sm:px-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F5F7] text-[#6E6E73] dark:bg-[#262629] dark:text-[#A1A1A6]">
              <FileSearch className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {copy.notFoundTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
              {copy.notFoundBody}
            </p>
            {queriedPair && (
              <p className="mt-4 font-mono text-xs text-[#86868B]">
                IMEI {queriedPair.imei} · SN {queriedPair.sn}
              </p>
            )}
          </div>
        )}

        {/* Report Result */}
        {report && queriedPair && deviceInfo && securityChecks && (
          <div className="mt-6 space-y-6">
            {/* Summary Card */}
            <div className="apple-card p-5 sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] pb-6 sm:flex-row sm:items-start dark:border-white/[0.08]">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 min-w-14 items-center justify-center rounded-2xl bg-[#0071E3] px-3 text-xl font-bold tracking-tight text-white shadow-sm">
                    {report.grade || '-'}
                  </div>
                  <div>
                    <p className="text-base font-semibold text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                      {deviceInfo.headline}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-medium text-[#1D1D1F] sm:text-sm dark:text-[#F5F5F7]">
                      IMEI {queriedPair.imei} · SN {queriedPair.sn}
                    </p>
                    {deviceInfo.completedAtText && (
                      <p className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        {copy.completedAtLabel}: {deviceInfo.completedAtText}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0077ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.exportPdf}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        'summary',
                        formatSummaryText(queriedPair.imei, queriedPair.sn, report, copy, locale)
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
                  >
                    {copiedKey === 'summary' ? (
                      <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'summary' ? copy.copied : copy.copySummary}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy('json', JSON.stringify(report, null, 2))
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
                  >
                    {copiedKey === 'json' ? (
                      <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
                    ) : (
                      <Code2 className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'json' ? copy.copied : copy.copyJson}</span>
                  </button>
                </div>
              </div>

              {/* Remarks + Device Metadata */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="rounded-2xl bg-[#F5F5F7] p-4 sm:col-span-7 dark:bg-[#262629]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86868B]">
                    {copy.remarkLabel}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {report.remark ? translateReportDetail(report.remark, locale) : copy.noRemark}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:col-span-5 sm:grid-cols-5">
                  <div className="rounded-2xl bg-[#F5F5F7] p-2.5 text-center dark:bg-[#262629]">
                    <p className="font-mono text-base font-semibold text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                      {stats.total}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6E6E73] sm:text-[11px] dark:text-[#A1A1A6]">
                      {copy.statsTotal}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#34C759]/10 p-2.5 text-center dark:bg-[#30D158]/12">
                    <p className="font-mono text-base font-semibold text-[#1E8E3E] sm:text-lg dark:text-[#30D158]">
                      {stats.pass}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#1E8E3E]/80 sm:text-[11px] dark:text-[#30D158]/80">
                      {copy.statsPass}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FF3B30]/10 p-2.5 text-center dark:bg-[#FF453A]/12">
                    <p className="font-mono text-base font-semibold text-[#D70015] sm:text-lg dark:text-[#FF6961]">
                      {stats.fail}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#D70015]/80 sm:text-[11px] dark:text-[#FF6961]/80">
                      {copy.statsFail}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#0071E3]/10 p-2.5 text-center dark:bg-[#2997FF]/12">
                    <p className="font-mono text-base font-semibold text-[#0066CC] sm:text-lg dark:text-[#2997FF]">
                      {stats.inspected}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#0066CC]/80 sm:text-[11px] dark:text-[#2997FF]/80">
                      {copy.statsInspected}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-black/[0.04] p-2.5 text-center dark:bg-white/[0.06]">
                    <p className="font-mono text-base font-semibold text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
                      {stats.skipped}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6E6E73] sm:text-[11px] dark:text-[#A1A1A6]">
                      {copy.statsSkipped}
                    </p>
                  </div>
                </div>
              </div>

              {deviceInfo.fields.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-4 sm:grid-cols-3 dark:border-white/[0.08] dark:bg-[#262629]/60">
                  {deviceInfo.fields.map((entry) => (
                    <div key={entry.key}>
                      <p className="text-[11px] font-medium text-[#86868B] dark:text-[#A1A1A6]">
                        {entry.label}
                      </p>
                      <p
                        className={`mt-0.5 text-xs font-medium text-[#1D1D1F] sm:text-sm dark:text-[#F5F5F7] ${
                          entry.mono ? 'font-mono' : ''
                        }`}
                      >
                        {entry.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Security & OEM Verification */}
            <SecurityCheckSection checks={securityChecks} copy={copy} locale={locale} />

            {/* Inspection Items List */}
            <div className="apple-card p-5 sm:p-8">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h2 className="text-base font-semibold text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                  {copy.itemsTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['all', `${copy.filterAll} (${stats.total})`],
                      ['fail', `${copy.filterFail} (${stats.fail})`],
                      ['pass', `${copy.filterPass} (${stats.pass})`],
                      ['inspected', `${copy.filterInspected} (${stats.inspected})`],
                      ...(stats.skipped > 0
                        ? ([['skip', `${copy.filterSkipped} (${stats.skipped})`]] as Array<
                            [ItemFilter, string]
                          >)
                        : []),
                    ] as Array<[ItemFilter, string]>
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilter(key)}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        filter === key
                          ? 'bg-[#0071E3] text-white'
                          : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] dark:bg-[#262629] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                  {copy.noFilteredItems}
                </p>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {filteredItems.map((item, idx) => (
                    <div
                      key={`${item.title}-${idx}`}
                      className="rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-3.5 dark:border-white/[0.08] dark:bg-[#262629]/70"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          {item.status === 'pass' ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34C759]" aria-hidden="true" />
                          ) : item.status === 'fail' ? (
                            <XCircle className="h-4 w-4 shrink-0 text-[#FF3B30]" aria-hidden="true" />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 shrink-0 rounded-full bg-[#0071E3] dark:bg-[#2997FF]"
                            />
                          )}
                          <span className="text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                            {translateReportItemTitle(item.title, locale)}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                            item.status
                          )}`}
                        >
                          {copy.statusLabels[item.status] || item.status}
                        </span>
                      </div>

                      {item.details.length > 0 && (
                        <ul className="mt-2 space-y-1 pl-6 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                          {item.details.map((detail, detailIdx) => (
                            <li key={detailIdx} className="list-disc">
                              {translateReportDetail(detail, locale)}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Expandable Raw JSON */}
              <div className="mt-6 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setShowRawJson((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#0066CC] hover:underline dark:text-[#2997FF]"
                >
                  {showRawJson ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{showRawJson ? copy.hideRawJson : copy.showRawJson}</span>
                </button>

                {showRawJson && (
                  <pre className="mt-3 max-h-[420px] overflow-auto rounded-2xl bg-[#1D1D1F] p-4 font-mono text-xs leading-relaxed text-[#F5F5F7] dark:bg-black">
                    {JSON.stringify(report, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>

      {report && queriedPair && deviceInfo && securityChecks && (
        <PrintableInspectionReport
          imei={queriedPair.imei}
          sn={queriedPair.sn}
          report={report}
          deviceInfo={deviceInfo}
          checks={securityChecks}
          sortedItems={sortedItems}
          stats={stats}
          copy={copy}
          locale={locale}
        />
      )}
    </>
  )
}
