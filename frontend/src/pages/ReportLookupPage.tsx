import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  FileSearch,
  Info,
  Loader2,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { InspectionReportView } from '../components/InspectionReportView'
import type { ReportPageCopy } from '../i18n/reportAndApi'
import type { Locale } from '../i18n/types'
import {
  IMEI_REGEX,
  SERIAL_REGEX,
  queryInspectionReport,
  type InspectionReport,
} from '../services/inspectionReportApi'

interface ReportLookupPageProps {
  copy: ReportPageCopy
  locale: Locale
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
  const autoQueriedRef = useRef(false)

  const cleanImei = imei.trim()
  const cleanSn = sn.trim().toUpperCase()
  const imeiValid = IMEI_REGEX.test(cleanImei)
  const snValid = SERIAL_REGEX.test(cleanSn)

  const runQuery = useCallback(
    async (targetImei: string, targetSn: string) => {
      setLoading(true)
      setErrorMessage(null)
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

  return (
    <section className="min-h-[calc(100dvh-10rem)] bg-[#F5F5F7] py-10 sm:py-16 dark:bg-[#161617] print:min-h-0 print:bg-white print:py-0">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
        {/* Page Header */}
        <div className="mx-auto max-w-2xl text-center print:hidden">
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

        {/* Search Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="apple-card mt-8 p-5 sm:mt-10 sm:p-7 print:hidden"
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
            className="mt-6 flex items-start gap-3 rounded-2xl border border-[#FF3B30]/25 bg-[#FF3B30]/[0.06] p-4 text-sm text-[#D70015] dark:border-[#FF453A]/30 dark:bg-[#FF453A]/10 dark:text-[#FF6961] print:hidden"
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
          <div className="apple-card mt-6 px-6 py-12 text-center sm:px-10 print:hidden">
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

        {/* Unified Report Result (Screen + Printable PDF) */}
        {report && queriedPair && (
          <InspectionReportView
            imei={queriedPair.imei}
            sn={queriedPair.sn}
            report={report}
            copy={copy}
            locale={locale}
          />
        )}
      </div>
    </section>
  )
}
