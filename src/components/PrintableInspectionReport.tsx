import { CheckCircle2, XCircle } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import type { ReportPageCopy } from '../i18n/reportAndApi'
import { translateReportDetail, translateReportItemTitle } from '../i18n/reportTranslator'
import type { Locale } from '../i18n/types'
import type { InspectionReport, InspectionReportItem } from '../services/inspectionReportApi'
import {
  formatLocalizedDateTime,
  type DeviceBasicInfo,
  type NormalizedSecurityChecks,
} from '../utils/inspectionReportHelpers'
import { SecurityCheckSection } from './SecurityCheckSection'

interface PrintableInspectionReportProps {
  imei: string
  sn: string
  report: InspectionReport
  deviceInfo: DeviceBasicInfo
  checks: NormalizedSecurityChecks
  sortedItems: InspectionReportItem[]
  stats: {
    total: number
    pass: number
    fail: number
    inspected: number
    skipped: number
  }
  copy: ReportPageCopy
  locale: Locale
}

function getPrintBadgeClass(status: string): string {
  switch (status) {
    case 'pass':
      return 'bg-[#34C759]/14 text-[#1E8E3E]'
    case 'fail':
      return 'bg-[#FF3B30]/14 text-[#D70015]'
    case 'inspected':
      return 'bg-[#0071E3]/12 text-[#0066CC]'
    default:
      return 'bg-black/[0.06] text-[#6E6E73]'
  }
}

export function PrintableInspectionReport({
  imei,
  sn,
  report,
  deviceInfo,
  checks,
  sortedItems,
  stats,
  copy,
  locale,
}: PrintableInspectionReportProps) {
  const verifyUrl = `https://apps.giggletrade.com/report?imei=${encodeURIComponent(
    imei
  )}&sn=${encodeURIComponent(sn)}`
  const generatedAt = formatLocalizedDateTime(new Date().toISOString(), locale)

  return (
    <div className="print-report hidden bg-white text-[#1D1D1F] print:block">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-black/[0.12] pb-3.5">
        <div className="flex items-center gap-3">
          <img
            src="/brand/giggle-logo.png"
            alt="GiggleTech"
            className="h-9 w-9 rounded-lg object-contain"
          />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0066CC]">
              GiggleTech · Giggle Check
            </p>
            <h1 className="text-lg font-semibold leading-tight tracking-tight text-[#1D1D1F]">
              {copy.pdfTitle}
            </h1>
            <p className="mt-0.5 text-[10px] text-[#6E6E73]">
              {copy.pdfGeneratedAt}: {generatedAt}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="rounded-lg border border-black/[0.1] bg-white p-1">
            <QRCodeSVG value={verifyUrl} size={56} level="M" />
          </div>
          <span className="mt-1 text-[9px] text-[#6E6E73]">{copy.pdfScanToVerify}</span>
        </div>
      </div>

      {/* 1. Device Basic Information */}
      <section className="mt-4 break-inside-avoid">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#1D1D1F]">
          {copy.basicInfoTitle}
        </h2>

        <div className="rounded-xl border border-black/[0.1] bg-[#FAFAFC] p-3.5">
          <div className="flex items-start justify-between gap-3 border-b border-black/[0.08] pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 min-w-12 items-center justify-center rounded-xl bg-[#0071E3] px-2.5 text-lg font-bold text-white">
                {report.grade || '-'}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1D1D1F]">{deviceInfo.headline}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#1D1D1F]">
                  IMEI {imei} · SN {sn}
                </p>
                {deviceInfo.completedAtText && (
                  <p className="text-[10px] text-[#6E6E73]">
                    {copy.completedAtLabel}: {deviceInfo.completedAtText}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5 text-center">
              <div className="rounded-lg border border-black/[0.06] bg-white px-2 py-1">
                <p className="font-mono text-xs font-semibold text-[#1D1D1F]">{stats.total}</p>
                <p className="text-[9px] text-[#6E6E73]">{copy.statsTotal}</p>
              </div>
              <div className="rounded-lg bg-[#34C759]/12 px-2 py-1">
                <p className="font-mono text-xs font-semibold text-[#1E8E3E]">{stats.pass}</p>
                <p className="text-[9px] text-[#1E8E3E]">{copy.statsPass}</p>
              </div>
              <div className="rounded-lg bg-[#FF3B30]/12 px-2 py-1">
                <p className="font-mono text-xs font-semibold text-[#D70015]">{stats.fail}</p>
                <p className="text-[9px] text-[#D70015]">{copy.statsFail}</p>
              </div>
              <div className="rounded-lg bg-[#0071E3]/10 px-2 py-1">
                <p className="font-mono text-xs font-semibold text-[#0066CC]">{stats.inspected}</p>
                <p className="text-[9px] text-[#0066CC]">{copy.statsInspected}</p>
              </div>
              <div className="rounded-lg bg-black/[0.05] px-2 py-1">
                <p className="font-mono text-xs font-semibold text-[#6E6E73]">{stats.skipped}</p>
                <p className="text-[9px] text-[#6E6E73]">{copy.statsSkipped}</p>
              </div>
            </div>
          </div>

          {deviceInfo.fields.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-x-4 gap-y-2">
              {deviceInfo.fields.map((field) => (
                <div key={field.key}>
                  <p className="text-[9px] font-medium text-[#6E6E73]">{field.label}</p>
                  <p
                    className={`mt-0.5 text-[11px] font-medium text-[#1D1D1F] ${
                      field.mono ? 'font-mono' : ''
                    }`}
                  >
                    {field.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 border-t border-black/[0.06] pt-2 text-[11px]">
            <span className="font-semibold text-[#6E6E73]">{copy.remarkLabel}: </span>
            <span className="text-[#1D1D1F]">
              {report.remark ? translateReportDetail(report.remark, locale) : copy.noRemark}
            </span>
          </div>
        </div>
      </section>

      {/* 2. iCloud / MDM / OEM */}
      <section className="mt-4">
        <SecurityCheckSection checks={checks} copy={copy} locale={locale} printable />
      </section>

      {/* 3. Full Inspection Details (always includes all items, fail-first) */}
      <section className="mt-4">
        <h2 className="mb-2 break-after-avoid text-xs font-semibold uppercase tracking-[0.06em] text-[#1D1D1F]">
          {copy.itemsTitle} ({sortedItems.length})
        </h2>

        <div className="grid grid-cols-2 gap-1.5">
          {sortedItems.map((item, idx) => (
            <div
              key={`${item.title}-${idx}`}
              className={`break-inside-avoid rounded-lg border px-2.5 py-1.5 ${
                item.status === 'fail'
                  ? 'border-[#FF3B30]/35 bg-[#FF3B30]/[0.04]'
                  : 'border-black/[0.08] bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  {item.status === 'pass' ? (
                    <CheckCircle2 className="h-3 w-3 shrink-0 text-[#1E8E3E]" aria-hidden="true" />
                  ) : item.status === 'fail' ? (
                    <XCircle className="h-3 w-3 shrink-0 text-[#D70015]" aria-hidden="true" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        item.status === 'inspected' ? 'bg-[#0066CC]' : 'bg-[#86868B]'
                      }`}
                    />
                  )}
                  <span className="truncate text-[10.5px] font-medium text-[#1D1D1F]">
                    {translateReportItemTitle(item.title, locale)}
                  </span>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${getPrintBadgeClass(
                    item.status
                  )}`}
                >
                  {copy.statusLabels[item.status] || item.status}
                </span>
              </div>

              {item.details.length > 0 && (
                <ul className="mt-1 space-y-0.5 pl-4 text-[9.5px] leading-snug text-[#6E6E73]">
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
      </section>

      {/* Footer */}
      <footer className="print-report-footer mt-5 flex items-center justify-between gap-4 border-t border-black/[0.1] pt-2 text-[9px] text-[#6E6E73]">
        <span>{copy.securityDisclaimer}</span>
        <span className="shrink-0 font-mono">
          {copy.pdfSource}: apps.giggletrade.com/report
        </span>
      </footer>
    </div>
  )
}
