import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FileDown,
  XCircle,
} from 'lucide-react'
import { PrintableInspectionReport } from './PrintableInspectionReport'
import { SecurityCheckSection } from './SecurityCheckSection'
import type { ReportPageCopy } from '../i18n/reportAndApi'
import { translateReportDetail, translateReportItemTitle } from '../i18n/reportTranslator'
import type { Locale } from '../i18n/types'
import type { InspectionReport, InspectionReportItem } from '../services/inspectionReportApi'
import {
  extractDeviceBasicInfo,
  normalizeSecurityChecks,
} from '../utils/inspectionReportHelpers'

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
    `IMEI: ${imei || '-'}`,
    `SN: ${sn || '-'}`,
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

export function triggerInspectionReportPrint(imei: string, sn: string, locale: Locale): void {
  const previousTitle = document.title
  const tag = [imei, sn].filter(Boolean).join('-') || 'report'
  document.title = `GiggleCheck-Report-${tag}-${locale}`
  const restore = () => {
    document.title = previousTitle
    window.removeEventListener('afterprint', restore)
  }
  window.addEventListener('afterprint', restore)
  window.print()
  window.setTimeout(restore, 2000)
}

interface InspectionReportViewProps {
  imei: string
  sn: string
  report: InspectionReport
  copy: ReportPageCopy
  locale: Locale
  /** 控制台卡片模式：隐藏顶部重复的 PDF 按钮与设备基础字段（已由外层卡片/设备摘要提供） */
  embedded?: boolean
  showDeviceFields?: boolean
  showExportPdfButton?: boolean
  renderPrintable?: boolean
}

export function InspectionReportView({
  imei,
  sn,
  report,
  copy,
  locale,
  embedded = false,
  showDeviceFields = true,
  showExportPdfButton = true,
  renderPrintable = true,
}: InspectionReportViewProps) {
  const [filter, setFilter] = useState<ItemFilter>('all')
  const [showRawJson, setShowRawJson] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  useEffect(() => {
    setFilter('all')
    setShowRawJson(false)
  }, [report])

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

  const handleExportPdf = useCallback(() => {
    triggerInspectionReportPrint(imei, sn, locale)
  }, [imei, sn, locale])

  const stats = useMemo(() => {
    const items = report.items || []
    let pass = 0
    let fail = 0
    let inspected = 0
    let skipped = 0
    for (const item of items) {
      if (item.status === 'pass') pass++
      else if (item.status === 'fail') fail++
      else if (item.status === 'inspected') inspected++
      else if (item.status === 'skip' || item.status === 'skipped') skipped++
    }
    return { total: items.length, pass, fail, inspected, skipped }
  }, [report])

  const sortedItems: InspectionReportItem[] = useMemo(() => {
    return [...report.items].sort(
      (a, b) => (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9)
    )
  }, [report])

  const filteredItems: InspectionReportItem[] = useMemo(() => {
    if (filter === 'all') return sortedItems
    return sortedItems.filter((item) =>
      filter === 'skip'
        ? item.status === 'skip' || item.status === 'skipped'
        : item.status === filter
    )
  }, [sortedItems, filter])

  const deviceInfo = useMemo(
    () => extractDeviceBasicInfo(imei, sn, report, copy, locale),
    [imei, sn, report, copy, locale]
  )

  const securityChecks = useMemo(() => normalizeSecurityChecks(report), [report])

  const sectionCardClass = embedded
    ? 'rounded-2xl border border-black/[0.06] bg-white p-4 sm:p-5 dark:border-white/[0.08] dark:bg-[#1D1D1F]'
    : 'apple-card p-5 sm:p-8'

  return (
    <>
      <div className={`${embedded ? 'space-y-4' : 'mt-6 space-y-6'} print:hidden`}>
        {/* Summary Card */}
        <div className={sectionCardClass}>
          <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] pb-5 sm:flex-row sm:items-start dark:border-white/[0.08]">
            <div className="flex items-start gap-4">
              <div className="flex h-14 min-w-14 items-center justify-center rounded-2xl bg-[#0071E3] px-3 text-xl font-bold tracking-tight text-white shadow-sm">
                {report.grade || '-'}
              </div>
              <div>
                <p className="text-base font-semibold text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                  {deviceInfo.headline}
                </p>
                <p className="mt-0.5 font-mono text-xs font-medium text-[#1D1D1F] sm:text-sm dark:text-[#F5F5F7]">
                  IMEI {imei || '-'} · SN {sn || '-'}
                </p>
                {deviceInfo.completedAtText && (
                  <p className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    {copy.completedAtLabel}: {deviceInfo.completedAtText}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {showExportPdfButton && (
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0077ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
                >
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.exportPdf}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    'summary',
                    formatSummaryText(imei, sn, report, copy, locale)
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
                onClick={() => void handleCopy('json', JSON.stringify(report, null, 2))}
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

          {/* Remarks + Stats */}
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

          {showDeviceFields && deviceInfo.fields.length > 0 && (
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
        <div className={sectionCardClass}>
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

      {renderPrintable &&
        typeof document !== 'undefined' &&
        createPortal(
          <PrintableInspectionReport
            imei={imei}
            sn={sn}
            report={report}
            deviceInfo={deviceInfo}
            checks={securityChecks}
            sortedItems={sortedItems}
            stats={stats}
            copy={copy}
            locale={locale}
          />,
          document.body
        )}
    </>
  )
}
