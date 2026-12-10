import { useMemo, useState } from 'react'
import { Check, Copy, Download, RotateCcw, Search } from 'lucide-react'
import {
  BRAND_MAPPING_ROWS,
  COLOR_MAPPING_ROWS,
  COLOR_SWATCH_HEX,
  DEVICE_MAPPINGS,
  REGION_CODE_SUMMARIES,
  UNIQUE_COLORS,
} from '../data/deviceMappings'
import { apiMappingCopy, localizeMarket } from '../i18n/apiMappings'
import type { Locale } from '../i18n/types'

export type MappingSectionType = 'device-mapping' | 'color-mapping' | 'region-mapping'

interface ApiMappingSectionProps {
  section: MappingSectionType
  locale: Locale
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

function triggerCsvDownload(filename: string, headers: string[], rows: string[][]) {
  const bom = '\uFEFF'
  const csvBody = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\n')
  const blob = new Blob([bom + csvBody], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function ApiMappingSection({ section, locale }: ApiMappingSectionProps) {
  const mCopy = apiMappingCopy[locale]
  const [query, setQuery] = useState('')
  const [selectedSeries, setSelectedSeries] = useState<string>('ALL')
  const [selectedColor, setSelectedColor] = useState<string>('ALL')
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL')
  const [copiedJson, setCopiedJson] = useState(false)

  // Reset local search/filters when switching between the 3 mapping sections
  const [lastSection, setLastSection] = useState<MappingSectionType>(section)
  if (lastSection !== section) {
    setLastSection(section)
    setQuery('')
    setSelectedSeries('ALL')
    setSelectedColor('ALL')
    setSelectedRegion('ALL')
    setCopiedJson(false)
  }

  const seriesOptions = useMemo(() => {
    const set = new Set<string>()
    for (const d of DEVICE_MAPPINGS) {
      if (d.series) {
        const topSeries = d.series.split('/')[0].trim()
        if (topSeries) set.add(topSeries)
      }
    }
    return Array.from(set)
  }, [])

  const normalizedQuery = query.trim().toLowerCase()

  const filteredDevices = useMemo(() => {
    return DEVICE_MAPPINGS.filter((d) => {
      if (selectedSeries !== 'ALL') {
        const topSeries = d.series ? d.series.split('/')[0].trim() : ''
        if (topSeries !== selectedSeries) return false
      }
      if (!normalizedQuery) return true
      return (
        d.deviceSku.toLowerCase().includes(normalizedQuery) ||
        d.marketingName.toLowerCase().includes(normalizedQuery) ||
        d.board.toLowerCase().includes(normalizedQuery) ||
        d.bdid.toLowerCase().includes(normalizedQuery) ||
        d.cpid.toLowerCase().includes(normalizedQuery) ||
        d.series.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [normalizedQuery, selectedSeries])

  const filteredColors = useMemo(() => {
    return COLOR_MAPPING_ROWS.filter((row) => {
      if (selectedColor !== 'ALL' && row.color !== selectedColor) return false
      if (!normalizedQuery) return true
      return (
        row.deviceSku.toLowerCase().includes(normalizedQuery) ||
        row.marketingName.toLowerCase().includes(normalizedQuery) ||
        row.colorCode.toLowerCase().includes(normalizedQuery) ||
        row.color.toLowerCase().includes(normalizedQuery) ||
        row.attributeValue.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [normalizedQuery, selectedColor])

  const filteredRegions = useMemo(() => {
    return BRAND_MAPPING_ROWS.filter((row) => {
      if (selectedRegion === '__NONE__' && row.regionCode !== '') return false
      if (selectedRegion !== 'ALL' && selectedRegion !== '__NONE__' && row.regionCode !== selectedRegion) {
        return false
      }
      if (!normalizedQuery) return true
      const localizedMkt = localizeMarket(row.market, locale).toLowerCase()
      return (
        row.deviceSku.toLowerCase().includes(normalizedQuery) ||
        row.marketingName.toLowerCase().includes(normalizedQuery) ||
        row.hardwareModel.toLowerCase().includes(normalizedQuery) ||
        row.market.toLowerCase().includes(normalizedQuery) ||
        localizedMkt.includes(normalizedQuery) ||
        row.regionCode.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [normalizedQuery, selectedRegion, locale])

  const handleCopyJson = async () => {
    let payload: unknown
    if (section === 'device-mapping') {
      payload = filteredDevices.map((d) => ({
        bdid: d.bdid,
        board: d.board,
        cpid: d.cpid,
        device_sku: d.deviceSku,
        marketing_name: d.marketingName,
        series: d.series,
      }))
    } else if (section === 'color-mapping') {
      payload = filteredColors.map((c) => ({
        device_sku: c.deviceSku,
        marketing_name: c.marketingName,
        color_code: c.colorCode,
        color: c.color,
        color_attribute_value: c.attributeValue,
      }))
    } else {
      payload = filteredRegions.map((r) => ({
        device_sku: r.deviceSku,
        marketing_name: r.marketingName,
        hardware_model: r.hardwareModel,
        market: r.market,
        region_code: r.regionCode,
      }))
    }

    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
      setCopiedJson(true)
      window.setTimeout(() => setCopiedJson(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleDownloadCsv = () => {
    if (section === 'device-mapping') {
      triggerCsvDownload(
        'giggletech-device-mapping.csv',
        ['BDID', 'Board', 'CPID', 'Device SKU', 'Marketing Name', 'Series'],
        filteredDevices.map((d) => [d.bdid, d.board, d.cpid, d.deviceSku, d.marketingName, d.series])
      )
    } else if (section === 'color-mapping') {
      triggerCsvDownload(
        'giggletech-color-mapping.csv',
        ['Device SKU', 'Marketing Name', 'Color Code', 'Color', 'Color Attribute Value'],
        filteredColors.map((c) => [
          c.deviceSku,
          c.marketingName,
          c.colorCode,
          c.color,
          c.attributeValue,
        ])
      )
    } else {
      triggerCsvDownload(
        'giggletech-sales-region-mapping.csv',
        ['Device SKU', 'Marketing Name', 'Hardware Model', 'Market', 'Region Code'],
        filteredRegions.map((r) => [r.deviceSku, r.marketingName, r.hardwareModel, r.market, r.regionCode])
      )
    }
  }

  const hasActiveFilter =
    normalizedQuery.length > 0 ||
    (section === 'device-mapping' && selectedSeries !== 'ALL') ||
    (section === 'color-mapping' && selectedColor !== 'ALL') ||
    (section === 'region-mapping' && selectedRegion !== 'ALL')

  const resetAllFilters = () => {
    setQuery('')
    setSelectedSeries('ALL')
    setSelectedColor('ALL')
    setSelectedRegion('ALL')
  }

  const title =
    section === 'device-mapping'
      ? mCopy.deviceTitle
      : section === 'color-mapping'
        ? mCopy.colorTitle
        : mCopy.regionTitle

  const subtitle =
    section === 'device-mapping'
      ? mCopy.deviceSubtitle
      : section === 'color-mapping'
        ? mCopy.colorSubtitle
        : mCopy.regionSubtitle

  const searchPlaceholder =
    section === 'device-mapping'
      ? mCopy.searchPlaceholderDevice
      : section === 'color-mapping'
        ? mCopy.searchPlaceholderColor
        : mCopy.searchPlaceholderRegion

  const showingCount =
    section === 'device-mapping'
      ? filteredDevices.length
      : section === 'color-mapping'
        ? filteredColors.length
        : filteredRegions.length

  const totalCount =
    section === 'device-mapping'
      ? DEVICE_MAPPINGS.length
      : section === 'color-mapping'
        ? COLOR_MAPPING_ROWS.length
        : BRAND_MAPPING_ROWS.length

  const noCodeRegionCount = useMemo(
    () => BRAND_MAPPING_ROWS.filter((r) => !r.regionCode).length,
    []
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
          {mCopy.groupTitle}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
          {subtitle}
        </p>
      </div>

      {/* Summary Stats on Device Mapping */}
      {section === 'device-mapping' && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] px-4 py-3.5 dark:border-white/[0.1] dark:bg-[#161617]">
            <p className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
              {mCopy.statDevices}
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-[#1D1D1F] sm:text-2xl dark:text-[#F5F5F7]">
              {DEVICE_MAPPINGS.length}
            </p>
          </div>
          <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] px-4 py-3.5 dark:border-white/[0.1] dark:bg-[#161617]">
            <p className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
              {mCopy.statColors}
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-[#1D1D1F] sm:text-2xl dark:text-[#F5F5F7]">
              {UNIQUE_COLORS.length}
            </p>
          </div>
          <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] px-4 py-3.5 dark:border-white/[0.1] dark:bg-[#161617]">
            <p className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
              {mCopy.statRegions}
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-[#1D1D1F] sm:text-2xl dark:text-[#F5F5F7]">
              {BRAND_MAPPING_ROWS.length}
            </p>
          </div>
        </div>
      )}

      {/* Color Dictionary Quick Filter on Color Mapping */}
      {section === 'color-mapping' && (
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {mCopy.colorDictHeading}
          </h2>
          <div className="flex flex-wrap gap-2">
            {UNIQUE_COLORS.map((item) => {
              const active = selectedColor === item.color
              return (
                <button
                  key={item.color}
                  type="button"
                  onClick={() => setSelectedColor(active ? 'ALL' : item.color)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? 'border-[#0071E3] bg-[#0071E3]/10 font-medium text-[#0066CC] dark:border-[#2997FF] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
                      : 'border-black/[0.08] bg-[#FAFAFC] text-[#1D1D1F] hover:border-black/[0.2] dark:border-white/[0.1] dark:bg-[#161617] dark:text-[#F5F5F7] dark:hover:border-white/[0.25]'
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-black/15 dark:border-white/25"
                    style={{ backgroundColor: item.swatch }}
                    aria-hidden="true"
                  />
                  <span>{item.color}</span>
                  <span className="font-mono text-[10px] text-[#6E6E73] dark:text-[#A1A1A6]">
                    {item.deviceCount}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Region Code Quick Filter on Region Mapping */}
      {section === 'region-mapping' && (
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {mCopy.regionSummaryHeading}
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {REGION_CODE_SUMMARIES.map((item) => {
              const active = selectedRegion === item.regionCode
              return (
                <button
                  key={item.regionCode}
                  type="button"
                  onClick={() => setSelectedRegion(active ? 'ALL' : item.regionCode)}
                  className={`cursor-pointer rounded-2xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#0071E3] bg-[#0071E3]/10 dark:border-[#2997FF] dark:bg-[#2997FF]/15'
                      : 'border-black/[0.08] bg-[#FAFAFC] hover:border-black/[0.2] dark:border-white/[0.1] dark:bg-[#161617] dark:hover:border-white/[0.25]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-sm font-semibold text-[#0066CC] dark:text-[#2997FF]">
                      {item.regionCode}
                    </span>
                    <span className="font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                      {item.deviceCount} {mCopy.deviceCountSuffix}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {localizeMarket(item.market, locale)}
                  </p>
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setSelectedRegion(selectedRegion === '__NONE__' ? 'ALL' : '__NONE__')}
              className={`cursor-pointer rounded-2xl border p-3 text-left transition-colors ${
                selectedRegion === '__NONE__'
                  ? 'border-[#0071E3] bg-[#0071E3]/10 dark:border-[#2997FF] dark:bg-[#2997FF]/15'
                  : 'border-black/[0.08] bg-[#FAFAFC] hover:border-black/[0.2] dark:border-white/[0.1] dark:bg-[#161617] dark:hover:border-white/[0.25]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-sm font-semibold text-[#6E6E73] dark:text-[#A1A1A6]">
                  —
                </span>
                <span className="font-mono text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                  {noCodeRegionCount}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-[#1D1D1F] dark:text-[#F5F5F7]">
                {mCopy.noRegionCodeLabel}
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Search & Export Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-xl border border-black/[0.1] bg-white py-2 pl-9 pr-3 text-xs text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#0071E3] focus:outline-none sm:text-[13px] dark:border-white/[0.12] dark:bg-[#161617] dark:text-[#F5F5F7] dark:focus:border-[#2997FF]"
            />
          </div>

          {section === 'device-mapping' && (
            <select
              aria-label={mCopy.seriesFilterLabel}
              value={selectedSeries}
              onChange={(e) => setSelectedSeries(e.target.value)}
              className="rounded-xl border border-black/[0.1] bg-white px-3 py-2 text-xs text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none sm:text-[13px] dark:border-white/[0.12] dark:bg-[#161617] dark:text-[#F5F5F7] dark:focus:border-[#2997FF]"
            >
              <option value="ALL">
                {mCopy.seriesFilterLabel}: {mCopy.allOption}
              </option>
              {seriesOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyJson()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-3 py-2 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#0071E3] hover:text-[#0066CC] dark:border-white/[0.12] dark:bg-[#161617] dark:text-[#F5F5F7] dark:hover:border-[#2997FF] dark:hover:text-[#2997FF]"
          >
            {copiedJson ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
                <span>{mCopy.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{mCopy.copyJson}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-3 py-2 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#0071E3] hover:text-[#0066CC] dark:border-white/[0.12] dark:bg-[#161617] dark:text-[#F5F5F7] dark:hover:border-[#2997FF] dark:hover:text-[#2997FF]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mCopy.downloadCsv}</span>
          </button>
        </div>
      </div>

      {/* Result Counter + Reset */}
      <div className="flex items-center justify-between text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
        <span>
          {mCopy.showingRecords}{' '}
          <strong className="font-mono text-[#1D1D1F] dark:text-[#F5F5F7]">{showingCount}</strong> /{' '}
          <span className="font-mono">{totalCount}</span>
        </span>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#0066CC] hover:underline dark:text-[#2997FF]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{mCopy.resetFilters}</span>
          </button>
        )}
      </div>

      {/* Data Table */}
      {showingCount === 0 ? (
        <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] px-6 py-10 text-center text-sm text-[#6E6E73] dark:border-white/[0.1] dark:bg-[#161617] dark:text-[#A1A1A6]">
          <p>{mCopy.noMatches}</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0071E3] px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mCopy.resetFilters}</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-black/[0.08] dark:border-white/[0.1]">
          {section === 'device-mapping' && (
            <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
              <thead className="bg-[#FAFAFC] text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                <tr>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">{mCopy.colDeviceSku}</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">{mCopy.colMarketingName}</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">{mCopy.colBoard}</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">{mCopy.colBdid}</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">{mCopy.colCpid}</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">{mCopy.colSeries}</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold">{mCopy.colMarketsCount}</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold">{mCopy.colColorsCount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {filteredDevices.map((d) => (
                  <tr
                    key={`${d.deviceSku}-${d.board}`}
                    className="transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                  >
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-medium text-[#0066CC] dark:text-[#2997FF]">
                      {d.deviceSku}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {d.marketingName}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                      {d.board || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                      {d.bdid || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                      {d.cpid || '—'}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#6E6E73] dark:text-[#A1A1A6]">
                      {d.series || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                      {d.brandMaps.length}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                      {d.colorMaps.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {section === 'color-mapping' && (
            <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
              <thead className="bg-[#FAFAFC] text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                <tr>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colDeviceSku}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colMarketingName}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colColorCode}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colColor}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colColorAttr}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {filteredColors.map((row, idx) => (
                  <tr
                    key={`${row.deviceSku}-${row.board}-${row.colorCode}-${row.color}-${idx}`}
                    className="transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                  >
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono font-medium text-[#0066CC] dark:text-[#2997FF]">
                      {row.deviceSku}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {row.marketingName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <span className="inline-block rounded-md bg-black/[0.05] px-2 py-0.5 font-mono text-xs font-semibold text-[#1D1D1F] dark:bg-white/[0.08] dark:text-[#F5F5F7]">
                        {row.colorCode}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <span className="inline-flex items-center gap-2 text-[#1D1D1F] dark:text-[#F5F5F7]">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-black/15 dark:border-white/25"
                          style={{ backgroundColor: COLOR_SWATCH_HEX[row.color] || '#86868B' }}
                          aria-hidden="true"
                        />
                        <span>{row.color}</span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                      {row.attributeValue || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {section === 'region-mapping' && (
            <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
              <thead className="bg-[#FAFAFC] text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                <tr>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colDeviceSku}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colMarketingName}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colHardwareModel}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colMarket}</th>
                  <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{mCopy.colRegionCode}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {filteredRegions.map((row, idx) => (
                  <tr
                    key={`${row.deviceSku}-${row.hardwareModel}-${row.market}-${idx}`}
                    className="transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                  >
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono font-medium text-[#0066CC] dark:text-[#2997FF]">
                      {row.deviceSku}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {row.marketingName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {row.hardwareModel || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-[#6E6E73] dark:text-[#A1A1A6]">
                      {localizeMarket(row.market, locale)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      {row.regionCode ? (
                        <span className="inline-block rounded-md bg-[#0071E3]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                          {row.regionCode}
                        </span>
                      ) : (
                        <span className="font-mono text-[#86868B]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
