import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Cpu,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import type { ReportPageCopy } from '../i18n/reportAndApi'
import {
  translateOemPart,
  translateOemReason,
  translateOemStatus,
} from '../i18n/reportTranslator'
import type { Locale } from '../i18n/types'
import type {
  NormalizedSecurityChecks,
  SecurityLevel,
} from '../utils/inspectionReportHelpers'

interface SecurityCheckSectionProps {
  checks: NormalizedSecurityChecks
  copy: ReportPageCopy
  locale: Locale
  printable?: boolean
}

function getLevelBadgeClass(level: SecurityLevel, printable: boolean): string {
  if (level === 'danger') {
    return printable
      ? 'bg-[#FF3B30]/12 text-[#D70015]'
      : 'bg-[#FF3B30]/12 text-[#D70015] dark:bg-[#FF453A]/15 dark:text-[#FF6961]'
  }
  if (level === 'warning') {
    return printable
      ? 'bg-[#EC921A]/15 text-[#B4690E]'
      : 'bg-[#EC921A]/12 text-[#B4690E] dark:bg-[#F5A623]/15 dark:text-[#F5A623]'
  }
  return printable
    ? 'bg-[#34C759]/14 text-[#1E8E3E]'
    : 'bg-[#34C759]/12 text-[#1E8E3E] dark:bg-[#30D158]/15 dark:text-[#30D158]'
}

function getCardBorderClass(level: SecurityLevel, printable: boolean): string {
  if (level === 'danger') {
    return printable
      ? 'border-[#FF3B30]/35 bg-[#FF3B30]/[0.04]'
      : 'border-[#FF3B30]/25 bg-[#FF3B30]/[0.04] dark:border-[#FF453A]/30 dark:bg-[#FF453A]/[0.08]'
  }
  if (level === 'warning') {
    return printable
      ? 'border-[#EC921A]/40 bg-[#EC921A]/[0.05]'
      : 'border-[#EC921A]/30 bg-[#EC921A]/[0.05] dark:border-[#F5A623]/30 dark:bg-[#F5A623]/[0.08]'
  }
  return printable
    ? 'border-black/[0.08] bg-[#FAFAFC]'
    : 'border-black/[0.06] bg-[#FAFAFC] dark:border-white/[0.08] dark:bg-[#262629]/70'
}

function getPartStatusBadgeClass(status: string | undefined, printable: boolean): string {
  if (status === 'Abnormal' || status === 'Mismatch') {
    return getLevelBadgeClass('danger', printable)
  }
  if (status === 'Repaired' || status === 'Warning') {
    return getLevelBadgeClass('warning', printable)
  }
  if (status === 'Match') {
    return getLevelBadgeClass('ok', printable)
  }
  return printable
    ? 'bg-black/[0.06] text-[#6E6E73]'
    : 'bg-black/[0.06] text-[#6E6E73] dark:bg-white/[0.1] dark:text-[#A1A1A6]'
}

function LevelIcon({ level, className }: { level: SecurityLevel; className?: string }) {
  if (level === 'danger') return <XCircle className={className} aria-hidden="true" />
  if (level === 'warning') return <AlertTriangle className={className} aria-hidden="true" />
  return <CheckCircle2 className={className} aria-hidden="true" />
}

export function SecurityCheckSection({
  checks,
  copy,
  locale,
  printable = false,
}: SecurityCheckSectionProps) {
  const { icloud, mdm, oem } = checks

  const icloudStatusLabel =
    icloud.code === 'associated'
      ? copy.securityStatus.icloudAssociated
      : icloud.code === 'not_associated'
        ? copy.securityStatus.icloudNotAssociated
        : copy.securityStatus.ok
  const icloudSub =
    icloud.code === 'associated' ? copy.securitySub.icloudAssociated : copy.securitySub.icloudOk

  const mdmStatusLabel =
    mdm.code === 'detected'
      ? copy.securityStatus.mdmDetected
      : mdm.code === 'incomplete'
        ? copy.securityStatus.mdmIncomplete
        : mdm.code === 'failed'
          ? copy.securityStatus.mdmFailed
          : mdm.code === 'not_found'
            ? copy.securityStatus.mdmNotFound
            : copy.securityStatus.ok
  const mdmSub =
    mdm.code === 'detected'
      ? copy.securitySub.mdmDetected
      : mdm.code === 'incomplete'
        ? copy.securitySub.mdmIncomplete
        : mdm.code === 'failed'
          ? copy.securitySub.mdmFailed
          : copy.securitySub.mdmOk

  const oemStatusLabel =
    oem.code === 'abnormal'
      ? copy.securityStatus.oemAbnormal
      : oem.code === 'mismatch'
        ? copy.securityStatus.oemMismatch
        : oem.code === 'repaired'
          ? copy.securityStatus.oemRepaired
          : oem.code === 'warning'
            ? copy.securityStatus.oemWarning
            : oem.code === 'match'
              ? copy.securityStatus.oemMatch
              : copy.securityStatus.ok
  const oemSub =
    oem.level === 'ok'
      ? copy.securitySub.oemOk
      : copy.securitySub.oemIssueCount.replace('{count}', String(oem.issueCount || 1))

  const showMdmDetails =
    !mdm.isDefault &&
    (mdm.supervised !== null || mdm.hasProfile !== null || mdm.isUnremovable !== null)
  const showOemTable = oem.parts.length > 0 && (oem.level !== 'ok' || !oem.isDefault)

  const formatBool = (val: boolean | null): string => {
    if (val === true) return copy.yes
    if (val === false) return copy.no
    return copy.unknown
  }

  const cards = [
    {
      key: 'icloud',
      title: copy.icloudLabel,
      status: icloudStatusLabel,
      sub: icloudSub,
      level: icloud.level,
      Icon: Cloud,
    },
    {
      key: 'mdm',
      title: copy.mdmLabel,
      status: mdmStatusLabel,
      sub: mdmSub,
      level: mdm.level,
      Icon: mdm.level === 'ok' ? ShieldCheck : ShieldAlert,
    },
    {
      key: 'oem',
      title: copy.oemLabel,
      status: oemStatusLabel,
      sub: oemSub,
      level: oem.level,
      Icon: Cpu,
    },
  ]

  return (
    <div
      className={
        printable
          ? 'space-y-3'
          : 'apple-card p-5 sm:p-8'
      }
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          className={
            printable
              ? 'text-xs font-semibold uppercase tracking-[0.06em] text-[#1D1D1F]'
              : 'text-base font-semibold text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]'
          }
        >
          {copy.securityTitle}
        </h2>
      </div>

      <div
        className={
          printable
            ? 'grid grid-cols-3 gap-2.5'
            : 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3'
        }
      >
        {cards.map(({ key, title, status, sub, level, Icon }) => (
          <div
            key={key}
            className={`break-inside-avoid rounded-xl border ${
              printable ? 'p-3' : 'rounded-2xl p-4'
            } ${getCardBorderClass(level, printable)}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    printable
                      ? 'text-[#6E6E73]'
                      : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`truncate font-semibold ${
                    printable
                      ? 'text-xs text-[#1D1D1F]'
                      : 'text-sm text-[#1D1D1F] dark:text-[#F5F5F7]'
                  }`}
                >
                  {title}
                </span>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getLevelBadgeClass(
                  level,
                  printable
                )}`}
              >
                <LevelIcon level={level} className="h-3 w-3 shrink-0" />
                <span>{status}</span>
              </span>
            </div>
            <p
              className={`mt-2 leading-snug ${
                printable
                  ? 'text-[11px] text-[#6E6E73]'
                  : 'text-xs text-[#6E6E73] dark:text-[#A1A1A6]'
              }`}
            >
              {sub}
            </p>
          </div>
        ))}
      </div>

      {showMdmDetails && (
        <div
          className={`break-inside-avoid rounded-xl border ${
            printable
              ? 'border-black/[0.08] bg-[#FAFAFC] p-3'
              : 'mt-4 rounded-2xl border-black/[0.06] bg-[#FAFAFC] p-4 dark:border-white/[0.08] dark:bg-[#262629]/50'
          }`}
        >
          <p
            className={`font-semibold ${
              printable
                ? 'text-[11px] text-[#1D1D1F]'
                : 'text-xs text-[#1D1D1F] dark:text-[#F5F5F7]'
            }`}
          >
            {copy.mdmDetailsTitle}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                [copy.mdmFields.supervised, mdm.supervised],
                [copy.mdmFields.profile, mdm.hasProfile],
                [copy.mdmFields.unremovable, mdm.isUnremovable],
              ] as Array<[string, boolean | null]>
            ).map(([label, val]) => (
              <div key={label} className="text-xs">
                <span className={printable ? 'text-[#6E6E73]' : 'text-[#6E6E73] dark:text-[#A1A1A6]'}>
                  {label}:{' '}
                </span>
                <span
                  className={`font-medium ${
                    val === true
                      ? printable
                        ? 'text-[#D70015]'
                        : 'text-[#D70015] dark:text-[#FF6961]'
                      : val === false
                        ? printable
                          ? 'text-[#1E8E3E]'
                          : 'text-[#1E8E3E] dark:text-[#30D158]'
                        : printable
                          ? 'text-[#1D1D1F]'
                          : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                  }`}
                >
                  {formatBool(val)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showOemTable && (
        <div
          className={
            printable
              ? 'overflow-hidden rounded-xl border border-black/[0.08]'
              : 'mt-4 overflow-x-auto rounded-2xl border border-black/[0.06] dark:border-white/[0.08]'
          }
        >
          <div
            className={
              printable
                ? 'border-b border-black/[0.06] bg-[#F5F5F7] px-3 py-1.5 text-[11px] font-semibold text-[#1D1D1F]'
                : 'border-b border-black/[0.06] bg-[#F5F5F7] px-4 py-2 text-xs font-semibold text-[#1D1D1F] dark:border-white/[0.08] dark:bg-[#262629] dark:text-[#F5F5F7]'
            }
          >
            {copy.oemDetailsTitle}
          </div>
          <table className="w-full border-collapse text-left">
            <thead>
              <tr
                className={
                  printable
                    ? 'border-b border-black/[0.06] bg-[#FAFAFC] text-[10px] font-semibold text-[#6E6E73]'
                    : 'border-b border-black/[0.06] bg-[#FAFAFC] text-[11px] font-semibold text-[#6E6E73] dark:border-white/[0.08] dark:bg-[#1D1D1F] dark:text-[#A1A1A6]'
                }
              >
                <th className={printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2'}>{copy.oemColumns.part}</th>
                <th className={printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2'}>{copy.oemColumns.status}</th>
                <th className={printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2'}>{copy.oemColumns.reason}</th>
                <th className={printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2'}>{copy.oemColumns.currentSerial}</th>
                <th className={printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2'}>{copy.oemColumns.factorySerial}</th>
              </tr>
            </thead>
            <tbody
              className={
                printable
                  ? 'divide-y divide-black/[0.06] bg-white text-[10px] text-[#1D1D1F]'
                  : 'divide-y divide-black/[0.06] bg-white text-xs text-[#1D1D1F] dark:divide-white/[0.08] dark:bg-[#1D1D1F] dark:text-[#F5F5F7]'
              }
            >
              {oem.parts.map((part, idx) => (
                <tr key={`${part.Name || 'part'}-${idx}`} className="break-inside-avoid">
                  <td className={`whitespace-nowrap font-medium ${printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2.5'}`}>
                    {translateOemPart(part.Name || '', locale)}
                  </td>
                  <td className={printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2.5'}>
                    <span
                      className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${getPartStatusBadgeClass(
                        part.Status,
                        printable
                      )}`}
                    >
                      {translateOemStatus(part.Status || 'Unknown', locale)}
                    </span>
                  </td>
                  <td
                    className={`${
                      printable ? 'px-2.5 py-1.5 text-[#6E6E73]' : 'px-3.5 py-2.5 text-[#6E6E73] dark:text-[#A1A1A6]'
                    }`}
                  >
                    {translateOemReason(part.Reason, locale)}
                  </td>
                  <td className={`break-all font-mono ${printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2.5'}`}>
                    {part.CurrentSerial || '—'}
                  </td>
                  <td className={`break-all font-mono ${printable ? 'px-2.5 py-1.5' : 'px-3.5 py-2.5'}`}>
                    {part.FactorySerial || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!printable && (
        <p className="mt-3 text-[11px] text-[#86868B] dark:text-[#A1A1A6]">
          {copy.securityDisclaimer}
        </p>
      )}
    </div>
  )
}
