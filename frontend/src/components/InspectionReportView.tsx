import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Eye,
  EyeOff,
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

type ItemFilter = 'all' | 'fail' | 'pass' | 'skip'
type NormalizedItemStatus = 'fail' | 'pass' | 'skip' | 'pending'

const STATUS_PRIORITY: Record<NormalizedItemStatus, number> = {
  fail: 0,
  pending: 1,
  skip: 2,
  pass: 3,
}

function normalizeStatus(status: string): NormalizedItemStatus {
  const s = (status || '').trim().toLowerCase()
  if (s === 'fail' || s === 'failed' || s === 'error' || s === 'ng' || s === 'abnormal') {
    return 'fail'
  }
  if (s === 'skip' || s === 'skipped') return 'skip'
  if (s === 'pass' || s === 'passed' || s === 'inspected') return 'pass'
  return 'pending'
}

function getStatusBadgeClass(status: NormalizedItemStatus): string {
  switch (status) {
    case 'pass':
      return 'bg-[#34C759]/12 text-[#1E8E3E] dark:bg-[#30D158]/15 dark:text-[#30D158]'
    case 'fail':
      return 'bg-[#FF3B30]/12 text-[#D70015] dark:bg-[#FF453A]/15 dark:text-[#FF6961]'
    default:
      return 'bg-black/[0.06] text-[#6E6E73] dark:bg-white/[0.1] dark:text-[#A1A1A6]'
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

/**
 * 合并 `item.details` 与 `report.report_json`（tests / grading_items）中的采集明细（notes、remark、defect_ids），
 * 确保点击「显示明细」时能完整还原 iOS 客户端采集到的真实检测依据。
 */
function buildItemDetailsLookup(report: InspectionReport): Map<string, string[]> {
  const map = new Map<string, string[]>()
  const rawReport = asRecord(report.report_json)
  if (!rawReport) return map

  const collect = (entry: Record<string, unknown>, fallbackKey?: string) => {
    const title =
      (typeof entry.title === 'string' && entry.title.trim()) ||
      (typeof entry.name === 'string' && entry.name.trim()) ||
      fallbackKey ||
      ''
    if (!title) return
    const list: string[] = []
    for (const field of ['notes', 'note', 'detail', 'remark', 'summary'] as const) {
      const val = entry[field]
      if (typeof val === 'string' && val.trim()) {
        list.push(val.trim())
      }
    }
    if (Array.isArray(entry.defect_ids)) {
      for (const d of entry.defect_ids) {
        const rec = asRecord(d)
        if (rec && typeof rec.name === 'string' && rec.name.trim()) {
          list.push(rec.name.trim())
        }
      }
    }
    if (list.length > 0) {
      const existing = map.get(title) || []
      map.set(title, Array.from(new Set([...existing, ...list])))
    }
  }

  const tests = asRecord(rawReport.tests)
  if (tests) {
    for (const [k, v] of Object.entries(tests)) {
      const rec = asRecord(v)
      if (rec) collect(rec, k)
    }
  }
  if (Array.isArray(rawReport.grading_items)) {
    for (const entry of rawReport.grading_items) {
      const rec = asRecord(entry)
      if (rec) collect(rec)
    }
  }
  return map
}

function formatSummaryText(
  imei: string,
  sn: string,
  report: InspectionReport,
  items: InspectionReportItem[],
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
  const itemLines = items.map((item) => {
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
  /** 控制台卡片模式：隐藏顶部重复的 PDF 按钮 */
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
  const [showDetails, setShowDetails] = useState(false)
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

  const normalizedItems: InspectionReportItem[] = useMemo(() => {
    const rawLookup = buildItemDetailsLookup(report)
    return (report.items || []).map((item) => {
      const mergedDetails = Array.from(
        new Set(
          [...(item.details || []), ...(rawLookup.get(item.title) || [])]
            .map((d) => (typeof d === 'string' ? d.trim() : ''))
            .filter((d) => d.length > 0 && d !== '-' && d !== '—')
        )
      )
      return {
        ...item,
        status: normalizeStatus(item.status),
        details: mergedDetails,
      }
    })
  }, [report])

  const stats = useMemo(() => {
    let pass = 0
    let fail = 0
    let skipped = 0
    for (const item of normalizedItems) {
      if (item.status === 'pass') pass++
      else if (item.status === 'fail') fail++
      else if (item.status === 'skip') skipped++
    }
    return { total: normalizedItems.length, pass, fail, skipped }
  }, [normalizedItems])

  const sortedItems: InspectionReportItem[] = useMemo(() => {
    return [...normalizedItems].sort(
      (a, b) =>
        (STATUS_PRIORITY[a.status as NormalizedItemStatus] ?? 9) -
        (STATUS_PRIORITY[b.status as NormalizedItemStatus] ?? 9)
    )
  }, [normalizedItems])

  const filteredItems: InspectionReportItem[] = useMemo(() => {
    if (filter === 'all') return sortedItems
    return sortedItems.filter((item) => item.status === filter)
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
                    formatSummaryText(imei, sn, report, normalizedItems, copy, locale)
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

          {/* Remarks + 4 Stats (总项目 / 通过 / 异常 / 跳过) */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="rounded-2xl bg-[#F5F5F7] p-4 sm:col-span-6 dark:bg-[#262629]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86868B]">
                {copy.remarkLabel}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7]">
                {report.remark ? translateReportDetail(report.remark, locale) : copy.noRemark}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:col-span-6">
              <div className="rounded-2xl bg-[#F5F5F7] px-2 py-2.5 text-center dark:bg-[#262629]">
                <p className="font-mono text-base font-semibold text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                  {stats.total}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                  {copy.statsTotal}
                </p>
              </div>
              <div className="rounded-2xl bg-[#34C759]/10 px-2 py-2.5 text-center dark:bg-[#30D158]/12">
                <p className="font-mono text-base font-semibold text-[#1E8E3E] sm:text-lg dark:text-[#30D158]">
                  {stats.pass}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[11px] text-[#1E8E3E]/85 dark:text-[#30D158]/85">
                  {copy.statsPass}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FF3B30]/10 px-2 py-2.5 text-center dark:bg-[#FF453A]/12">
                <p className="font-mono text-base font-semibold text-[#D70015] sm:text-lg dark:text-[#FF6961]">
                  {stats.fail}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[11px] text-[#D70015]/85 dark:text-[#FF6961]/85">
                  {copy.statsFail}
                </p>
              </div>
              <div className="rounded-2xl bg-black/[0.04] px-2 py-2.5 text-center dark:bg-white/[0.06]">
                <p className="font-mono text-base font-semibold text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
                  {stats.skipped}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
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
                  ['skip', `${copy.filterSkipped} (${stats.skipped})`],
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

              <button
                type="button"
                aria-pressed={showDetails}
                onClick={() => setShowDetails((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  showDetails
                    ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0066CC] dark:border-[#2997FF] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
                    : 'border-black/[0.1] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7] dark:border-white/[0.14] dark:bg-[#262629] dark:text-[#F5F5F7] dark:hover:bg-white/[0.1]'
                }`}
              >
                {showDetails ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{showDetails ? copy.hideDetails : copy.showDetails}</span>
              </button>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
              {copy.noFilteredItems}
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredItems.map((item, idx) => {
                const status = item.status as NormalizedItemStatus
                const shouldShowItemDetails =
                  item.details.length > 0 && (showDetails || status === 'fail')
                return (
                  <div
                    key={`${item.title}-${idx}`}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      status === 'fail'
                        ? 'border-[#FF3B30]/25 bg-[#FF3B30]/[0.03] dark:border-[#FF453A]/30 dark:bg-[#FF453A]/[0.06]'
                        : 'border-black/[0.06] bg-[#FAFAFC] dark:border-white/[0.08] dark:bg-[#262629]/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {status === 'pass' ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34C759]" aria-hidden="true" />
                        ) : status === 'fail' ? (
                          <XCircle className="h-4 w-4 shrink-0 text-[#FF3B30]" aria-hidden="true" />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 shrink-0 rounded-full bg-[#86868B]"
                          />
                        )}
                        <span className="text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {translateReportItemTitle(item.title, locale)}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                          status
                        )}`}
                      >
                        {copy.statusLabels[status] || status}
                      </span>
                    </div>

                    {shouldShowItemDetails && (
                      <div className="mt-2 space-y-1 pl-6 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                        {item.details.map((detail, detailIdx) => (
                          <p key={detailIdx}>{translateReportDetail(detail, locale)}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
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
            showDetails={showDetails}
            copy={copy}
            locale={locale}
          />,
          document.body
        )}
    </>
  )
}
