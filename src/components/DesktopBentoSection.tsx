import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  FileSpreadsheet,
  Printer,
  Smartphone,
  Usb,
} from 'lucide-react'
import { DOCS_IMAGE_BASE_URL } from '../config/releases'
import type { SiteTheme } from '../config/screenshots'
import type { HomepageRedesignCopy } from '../i18n/homepageRedesign'
import type { ManualTabKey } from '../i18n/manual'
import type { Locale } from '../i18n/types'
import { Reveal } from './Reveal'

interface DesktopBentoSectionProps {
  copy: HomepageRedesignCopy['desktopBento']
  locale: Locale
  theme: SiteTheme
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

interface BatchStepItem {
  id: string
  step: string
  label: string
  type: 'image' | 'video'
  src: string
}

export function DesktopBentoSection({
  copy,
  locale,
  onJumpToManual,
}: DesktopBentoSectionProps) {
  const batchSteps: BatchStepItem[] =
    locale === 'zh-CN'
      ? [
          {
            id: 'ready',
            step: '01',
            label: '多机接入 · 自动读取 IMEI / 版本 / 电池',
            type: 'image',
            src: '/showcase/batch-activate-ready.jpg',
          },
          {
            id: 'running',
            step: '02',
            label: '一键批量激活 · 同步跳过向导',
            type: 'image',
            src: '/showcase/batch-activate-running.jpg',
          },
          {
            id: 'video-activate',
            step: '03',
            label: '真机实拍 · 三台 iPhone 同时自动激活',
            type: 'video',
            src: `${DOCS_IMAGE_BASE_URL}/videos/batch-activate-demo.mp4`,
          },
          {
            id: 'video-after',
            step: '04',
            label: '真机实拍 · 自动进桌面并装好 Giggle Check',
            type: 'video',
            src: `${DOCS_IMAGE_BASE_URL}/videos/batch-activate-after.mp4`,
          },
        ]
      : locale === 'zh-TW'
        ? [
            {
              id: 'ready',
              step: '01',
              label: '多機接入 · 自動讀取 IMEI / 版本 / 電池',
              type: 'image',
              src: '/showcase/batch-activate-ready.jpg',
            },
            {
              id: 'running',
              step: '02',
              label: '一鍵批次啟用 · 同步略過設定精靈',
              type: 'image',
              src: '/showcase/batch-activate-running.jpg',
            },
            {
              id: 'video-activate',
              step: '03',
              label: '實機拍攝 · 三台 iPhone 同步自動啟用',
              type: 'video',
              src: `${DOCS_IMAGE_BASE_URL}/videos/batch-activate-demo.mp4`,
            },
            {
              id: 'video-after',
              step: '04',
              label: '實機拍攝 · 自動進入桌面並安裝 Giggle Check',
              type: 'video',
              src: `${DOCS_IMAGE_BASE_URL}/videos/batch-activate-after.mp4`,
            },
          ]
        : [
            {
              id: 'ready',
              step: '01',
              label: 'Multi-Device Ready · IMEI, Region & Battery Readout',
              type: 'image',
              src: '/showcase/batch-activate-ready.jpg',
            },
            {
              id: 'running',
              step: '02',
              label: 'Bulk Activation · Parallel Setup Skip in Desktop',
              type: 'image',
              src: '/showcase/batch-activate-running.jpg',
            },
            {
              id: 'video-activate',
              step: '03',
              label: 'Live Bench · 3 iPhones Activating Simultaneously',
              type: 'video',
              src: `${DOCS_IMAGE_BASE_URL}/videos/batch-activate-demo.mp4`,
            },
            {
              id: 'video-after',
              step: '04',
              label: 'Live Bench · Home Screen & Giggle Check Auto-Installed',
              type: 'video',
              src: `${DOCS_IMAGE_BASE_URL}/videos/batch-activate-after.mp4`,
            },
          ]

  return (
    <section
      id="desktop-tools"
      className="scroll-mt-14 bg-white py-16 sm:py-24 lg:py-28 dark:bg-black"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Header */}
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0066CC] dark:text-[#2997FF]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-[44px] sm:leading-[1.1] dark:text-[#F5F5F7]">
            {copy.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.6] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {copy.subtitle}
          </p>
        </Reveal>

        {/* Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:mt-16 lg:grid-cols-12">
          {/* Card 1 (Full 12 cols): Bulk Activation — 2x2 Flat Visual Showcase */}
          <Reveal className="lg:col-span-12">
            <article className="overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0066CC] ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:text-[#2997FF] dark:ring-white/[0.08]">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.batchActivate.pill}</span>
                </span>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[34px] sm:leading-[1.15] dark:text-[#F5F5F7]">
                  {copy.batchActivate.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.65] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
                  {copy.batchActivate.description}
                </p>
              </div>

              {/* 2x2 Flat Grid: Software UI + Real Bench Videos side-by-side */}
              <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
                {batchSteps.map((item) => (
                  <figure
                    key={item.id}
                    className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:ring-white/[0.08]"
                  >
                    <div className="flex items-center gap-2 border-b border-black/[0.05] px-4 py-2.5 dark:border-white/[0.06]">
                      <span className="rounded-md bg-[#0071E3]/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                        {item.step}
                      </span>
                      <figcaption className="truncate text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {item.label}
                      </figcaption>
                    </div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/5 dark:bg-black">
                      {item.type === 'video' ? (
                        <video
                          src={item.src}
                          poster="/showcase/batch-activate-phones.jpg"
                          autoPlay
                          loop
                          muted
                          playsInline
                          controls
                          preload="metadata"
                          className="block h-full w-full bg-black object-cover"
                        />
                      ) : (
                        <img
                          src={item.src}
                          alt={item.label}
                          width={1280}
                          height={800}
                          loading="lazy"
                          className="block h-full w-full object-cover object-top"
                        />
                      )}
                    </div>
                  </figure>
                ))}
              </div>
            </article>
          </Reveal>

          {/* Card 2 (6 cols): 19-Column Excel Auto-Archive (tied directly to Activation) */}
          <Reveal delayMs={60} className="lg:col-span-6">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.excelArchive.title}</span>
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1D1D1F] ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:ring-white/[0.08]">
                    auto_activate/*.xlsx
                  </span>
                </div>

                <div className="mt-8 flex items-baseline gap-2.5">
                  <span className="font-mono text-[68px] font-bold leading-none tracking-[-0.04em] text-[#1D1D1F] tabular-nums sm:text-[80px] dark:text-[#F5F5F7]">
                    {copy.excelArchive.number}
                  </span>
                  <span className="text-base font-medium text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                    {copy.excelArchive.unit}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-[1.65] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
                  {copy.excelArchive.detail}
                </p>
              </div>

              {/* Clean auto-saved batch file preview */}
              <div className="mt-8 rounded-2xl bg-white p-4 ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-2.5 font-mono text-[11px] text-[#6E6E73] dark:border-white/[0.08] dark:text-[#A1A1A6]">
                  <span>2026-12-10-BATCH01.xlsx</span>
                  <span className="rounded bg-emerald-600/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                    Auto-saved
                  </span>
                </div>
                <div className="mt-3 space-y-2 font-mono text-[11px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">iPhone 13 · 128G</span>
                    <span className="text-[#6E6E73] dark:text-[#A1A1A6]">F/A · 99%</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">iPhone 16 · 256G</span>
                    <span className="text-[#6E6E73] dark:text-[#A1A1A6]">J/A · 100%</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">iPhone 14 · 128G</span>
                    <span className="text-[#6E6E73] dark:text-[#A1A1A6]">LL/A · 100%</span>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Card 3 (6 cols): USB Readout */}
          <Reveal delayMs={90} className="lg:col-span-6">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                  <Usb className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.usbReadout.pill}</span>
                </span>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#1D1D1F] sm:text-[26px] dark:text-[#F5F5F7]">
                  {copy.usbReadout.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                  {copy.usbReadout.description}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {copy.usbReadout.fields.map((field) => (
                    <li
                      key={field}
                      className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#1D1D1F] ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:ring-white/[0.08]"
                    >
                      {field}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Clean hardware telemetry readout card */}
              <div className="mt-7 rounded-2xl bg-white p-4 ring-1 ring-black/[0.05] dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-2.5 dark:border-white/[0.08]">
                  <span className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    iPhone 16 · 256G · Black
                  </span>
                  <span className="rounded-md bg-[#0071E3]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                    J/A
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div>
                    <dt className="text-[#6E6E73] dark:text-[#A1A1A6]">IMEI</dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      356451760093513
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6E6E73] dark:text-[#A1A1A6]">Battery</dt>
                    <dd className="mt-0.5 font-mono font-medium text-emerald-700 dark:text-emerald-300">
                      100% · 114 cycles
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          </Reveal>

          {/* Card 4 (Full 12 cols): Bulk Label Printing — Live UI + Physical Printed Label */}
          <Reveal delayMs={120} className="lg:col-span-12">
            <article className="overflow-hidden rounded-[24px] bg-[#F5F5F7] p-7 sm:p-9 dark:bg-[#161617] dark:ring-1 dark:ring-white/[0.08]">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Thermal Label</span>
                  </span>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[32px] sm:leading-[1.15] dark:text-[#F5F5F7]">
                    {copy.labelPrinting.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
                    {copy.labelPrinting.description}
                  </p>
                </div>

                <Link
                  to="/desktop"
                  className="apple-link inline-flex shrink-0 items-center gap-1.5 text-sm font-medium"
                >
                  <span>{copy.labelPrinting.cta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {/* Side-by-side: Desktop Live Preview (8 cols, uncropped) + Physical Printed Label Photo (4 cols, matched height) */}
              <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12">
                <figure className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06] lg:col-span-8 dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                  <div className="flex items-center gap-2 border-b border-black/[0.05] px-4 py-2.5 dark:border-white/[0.06]">
                    <span className="rounded-md bg-[#0071E3]/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                      UI
                    </span>
                    <figcaption className="truncate text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {locale === 'zh-CN'
                        ? '桌面端实时读机与热敏标签模板预览'
                        : locale === 'zh-TW'
                          ? '桌面端即時讀機與熱感標籤範本預覽'
                          : 'Desktop Live USB Readout & Thermal Template Preview'}
                    </figcaption>
                  </div>
                  <div className="overflow-hidden bg-white dark:bg-[#1D1D1F]">
                    <img
                      src="/showcase/label-printing-live.jpg"
                      alt={copy.labelPrinting.title}
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="block h-auto w-full"
                    />
                  </div>
                </figure>

                <figure className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06] lg:col-span-4 dark:bg-[#1D1D1F] dark:ring-white/[0.08]">
                  <div className="flex items-center gap-2 border-b border-black/[0.05] px-4 py-2.5 dark:border-white/[0.06]">
                    <span className="rounded-md bg-emerald-600/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                      REAL
                    </span>
                    <figcaption className="truncate text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {locale === 'zh-CN'
                        ? '实体热敏标签打印贴机实拍'
                        : locale === 'zh-TW'
                          ? '實體熱感標籤列印貼機實拍'
                          : 'Printed Thermal Label on Handset'}
                    </figcaption>
                  </div>
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/5 lg:aspect-auto lg:flex-1 dark:bg-black">
                    <img
                      src="/showcase/workflow/03-labeled-device-photo.jpg"
                      alt={
                        locale === 'zh-CN'
                          ? '实体热敏标签打印贴机实拍'
                          : 'Printed thermal barcode label applied to iPhone'
                      }
                      width={600}
                      height={800}
                      loading="lazy"
                      className="block h-full w-full object-cover object-center lg:absolute lg:inset-0"
                    />
                  </div>
                </figure>
              </div>
            </article>
          </Reveal>
        </div>

        {/* Bottom Action Row */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
          <Link to="/desktop" className="apple-link font-medium">
            <span>{copy.exploreAllCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span aria-hidden="true" className="text-black/15 dark:text-white/15">
            |
          </span>
          <button
            type="button"
            onClick={() => onJumpToManual('desktop', 'desktop-activate')}
            className="apple-link font-medium"
          >
            <span>{copy.manualCta}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
