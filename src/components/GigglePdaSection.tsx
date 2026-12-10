import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Gavel,
  PackageCheck,
  Repeat2,
  ScanBarcode,
  ShieldAlert,
  Store,
  Tag,
  X,
  ZoomIn,
} from 'lucide-react'
import type { ManualTabKey } from '../i18n/manual'
import type { ProductPageCopy } from '../i18n/productPage'
import type { Locale } from '../i18n/types'
import { warehouseFlowCopy, type WorkflowStageCopy, type WorkflowStageId } from '../i18n/warehouseFlow'

interface GigglePdaSectionProps {
  copy: ProductPageCopy['gigglePda']
  locale: Locale
  onJumpToManual: (tab: ManualTabKey, chapterId: string) => void
}

interface LightboxImage {
  src: string
  alt: string
  caption: string
}

const STAGE_ICONS: Record<WorkflowStageId, typeof Tag> = {
  inbound: Tag,
  qc: ScanBarcode,
  transfer: ArrowLeftRight,
  outbound: PackageCheck,
}

export function GigglePdaSection({ copy, locale, onJumpToManual }: GigglePdaSectionProps) {
  const flow = warehouseFlowCopy[locale]
  const [inboundScreenIdx, setInboundScreenIdx] = useState<0 | 1>(0)
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null)

  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox])

  const openLightbox = (src: string, caption: string) => {
    setLightbox({ src, alt: caption, caption })
  }

  const renderStageVisuals = (stage: WorkflowStageCopy) => {
    if (stage.id === 'inbound') {
      return (
        <div className="space-y-4">
          {/* Switch between Delivery List & Label Printing ERP screens */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { idx: 0 as const, label: stage.captions[0] },
              { idx: 1 as const, label: stage.captions[1] },
            ].map((tab) => (
              <button
                key={tab.idx}
                type="button"
                onClick={() => setInboundScreenIdx(tab.idx)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  inboundScreenIdx === tab.idx
                    ? 'bg-[#0071E3] text-white'
                    : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] dark:bg-[#262629] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-12">
            {/* Desktop ERP Inbound / Label Print Screen */}
            <div className="flex flex-col sm:col-span-8">
              <button
                type="button"
                onClick={() =>
                  openLightbox(
                    inboundScreenIdx === 0
                      ? '/showcase/workflow/01-inbound-delivery.jpg'
                      : '/showcase/workflow/02-inbound-label-print.jpg',
                    stage.captions[inboundScreenIdx]
                  )
                }
                className="group relative flex-1 cursor-zoom-in overflow-hidden rounded-2xl bg-[#F5F5F7] ring-1 ring-black/[0.06] dark:bg-[#161617] dark:ring-white/[0.08]"
              >
                <img
                  src={
                    inboundScreenIdx === 0
                      ? '/showcase/workflow/01-inbound-delivery.jpg'
                      : '/showcase/workflow/02-inbound-label-print.jpg'
                  }
                  alt={stage.captions[inboundScreenIdx]}
                  loading="lazy"
                  className="block h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
                />
                <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-3 w-3" aria-hidden="true" />
                  <span>{flow.clickToZoom}</span>
                </span>
              </button>
              <p className="mt-2 text-center text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {stage.captions[inboundScreenIdx]}
              </p>
            </div>

            {/* Real Labeled Handset Photo */}
            <div className="flex flex-col sm:col-span-4">
              <button
                type="button"
                onClick={() =>
                  openLightbox('/showcase/workflow/03-labeled-device-photo.jpg', stage.captions[2])
                }
                className="group relative mx-auto w-full max-w-[220px] flex-1 cursor-zoom-in overflow-hidden rounded-2xl bg-[#F5F5F7] ring-1 ring-black/[0.06] sm:max-w-none dark:bg-[#161617] dark:ring-white/[0.08]"
              >
                <img
                  src="/showcase/workflow/03-labeled-device-photo.jpg"
                  alt={stage.captions[2]}
                  loading="lazy"
                  className="block h-full max-h-[340px] w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-3 w-3" aria-hidden="true" />
                </span>
              </button>
              <p className="mt-2 text-center text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {stage.captions[2]}
              </p>
            </div>
          </div>
        </div>
      )
    }

    if (stage.id === 'qc') {
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { src: '/showcase/workflow/05-pda-qc-setup.jpg', caption: stage.captions[0] },
            { src: '/showcase/workflow/06-pda-qc-scan-ready.jpg', caption: stage.captions[1] },
            { src: '/showcase/workflow/07-pda-qc-scanned.jpg', caption: stage.captions[2] },
          ].map((shot) => (
            <figure key={shot.src} className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => openLightbox(shot.src, shot.caption)}
                className="group relative w-full max-w-[220px] cursor-zoom-in overflow-hidden rounded-[22px] bg-[#F5F5F7] shadow-[0_14px_36px_-14px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.06] dark:bg-[#161617] dark:ring-white/[0.1]"
              >
                <img
                  src={shot.src}
                  alt={shot.caption}
                  loading="lazy"
                  className="block aspect-[403/900] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/60 p-1.5 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
              <figcaption className="mt-2.5 text-center text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {shot.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )
    }

    if (stage.id === 'transfer') {
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {[
            { src: '/showcase/workflow/08-pda-bin-transfer.jpg', caption: stage.captions[0] },
            { src: '/showcase/workflow/04-pda-workbench.jpg', caption: stage.captions[1] },
          ].map((shot) => (
            <figure key={shot.src} className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => openLightbox(shot.src, shot.caption)}
                className="group relative w-full max-w-[240px] cursor-zoom-in overflow-hidden rounded-[22px] bg-[#F5F5F7] shadow-[0_14px_36px_-14px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.06] dark:bg-[#161617] dark:ring-white/[0.1]"
              >
                <img
                  src={shot.src}
                  alt={shot.caption}
                  loading="lazy"
                  className="block aspect-[403/900] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-3 w-3" aria-hidden="true" />
                  <span>{flow.clickToZoom}</span>
                </span>
              </button>
              <figcaption className="mt-2.5 text-center text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {shot.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )
    }

    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F5F5F7] px-5 py-6 sm:px-8 sm:py-8 dark:bg-[#161617]">
        <figure className="flex flex-col items-center">
          <button
            type="button"
            onClick={() =>
              openLightbox('/showcase/workflow/09-pda-outbound-packing.jpg', stage.captions[0])
            }
            className="group relative w-full max-w-[260px] cursor-zoom-in overflow-hidden rounded-[24px] bg-white shadow-[0_18px_46px_-14px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.06] dark:bg-[#1D1D1F] dark:ring-white/[0.1]"
          >
            <img
              src="/showcase/workflow/09-pda-outbound-packing.jpg"
              alt={stage.captions[0]}
              loading="lazy"
              className="block w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
            />
            <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
              <ZoomIn className="h-3 w-3" aria-hidden="true" />
              <span>{flow.clickToZoom}</span>
            </span>
          </button>
          <figcaption className="mt-3 text-center text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            {stage.captions[0]}
          </figcaption>
        </figure>
      </div>
    )
  }

  return (
    <section
      id="giggle-pda"
      className="scroll-mt-14 bg-[#F5F5F7] py-16 sm:py-24 lg:py-32 dark:bg-[#161617]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0066CC] dark:text-[#2997FF]">
            {flow.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.028em] text-[#1D1D1F] sm:text-5xl sm:leading-[1.08] dark:text-[#F5F5F7]">
            {flow.title}
          </h2>
          <p className="mt-4 text-pretty text-base leading-[1.55] text-[#6E6E73] sm:text-lg dark:text-[#A1A1A6]">
            {flow.subtitle}
          </p>
        </div>

        {/* Layer 1: Dual Procurement Tracks -> 4-Stage Pipeline Overview (with Quick Jump Anchors) */}
        <div className="apple-card mt-12 p-5 sm:mt-16 sm:p-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#A1A1A6]">
            {flow.sourcingLabel}
          </p>

          {/* Two Sourcing Tracks */}
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
            {flow.sourcingTracks.map((track) => {
              const TrackIcon = track.id === 'market' ? Store : Gavel
              return (
                <div
                  key={track.id}
                  className="rounded-2xl bg-[#F5F5F7] p-5 ring-1 ring-black/[0.05] dark:bg-[#161617] dark:ring-white/[0.08]"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    <TrackIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{track.badge}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold tracking-[-0.015em] text-[#1D1D1F] sm:text-lg dark:text-[#F5F5F7]">
                    {track.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-[1.6] text-[#6E6E73] sm:text-[13px] dark:text-[#A1A1A6]">
                    {track.summary}
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                    {track.steps.map((stepText, idx) => (
                      <div key={stepText} className="inline-flex items-center gap-1.5">
                        <span className="rounded-full bg-white px-2.5 py-1 text-[#1D1D1F] ring-1 ring-black/[0.06] dark:bg-[#262629] dark:text-[#F5F5F7] dark:ring-white/[0.08]">
                          {stepText}
                        </span>
                        {idx < track.steps.length - 1 && (
                          <ArrowRight
                            className="h-3 w-3 shrink-0 text-[#6E6E73]/60 dark:text-[#A1A1A6]/60"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Convergence Divider */}
          <div className="my-5 flex items-center justify-center gap-2 text-xs font-medium text-[#0066CC] dark:text-[#2997FF]">
            <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{flow.convergeLabel}</span>
          </div>

          {/* 4-Stage Anchor Strip (All Equal Visual Weight, Click to Jump) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {flow.stages.map((stage) => {
              const Icon = STAGE_ICONS[stage.id]
              return (
                <a
                  key={stage.id}
                  href={`#workflow-${stage.id}`}
                  className="group flex items-start gap-3 rounded-2xl bg-[#F5F5F7]/90 p-3.5 text-left text-[#1D1D1F] ring-1 ring-black/[0.05] transition-all duration-200 hover:bg-[#0071E3]/[0.06] hover:ring-[#0071E3]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] dark:bg-[#161617] dark:text-[#F5F5F7] dark:ring-white/[0.08] dark:hover:bg-[#2997FF]/[0.12] dark:hover:ring-[#2997FF]/40"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#0066CC] ring-1 ring-black/[0.06] transition-colors duration-200 group-hover:bg-[#0071E3] group-hover:text-white dark:bg-[#262629] dark:text-[#2997FF] dark:ring-white/[0.08] dark:group-hover:bg-[#2997FF] dark:group-hover:text-white">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#0066CC] dark:text-[#2997FF]">
                        {stage.step}
                      </span>
                      <span className="truncate font-mono text-[10px] text-[#86868B]">
                        {stage.terminal}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {stage.tabLabel}
                    </p>
                  </div>
                </a>
              )
            })}
          </div>
        </div>

        {/* Layer 2: All 4 Stages Expanded Vertically (Alternating Editorial Layout) */}
        <div className="mt-6 space-y-6 lg:space-y-8">
          {flow.stages.map((stage, idx) => {
            const isVisualLeft = idx % 2 === 1
            return (
              <article
                key={stage.id}
                id={`workflow-${stage.id}`}
                className="apple-card scroll-mt-20 overflow-hidden p-5 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                  {/* Narrative Column */}
                  <div
                    className={
                      isVisualLeft ? 'order-1 lg:order-2 lg:col-span-5' : 'lg:col-span-5'
                    }
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#0071E3]/10 px-3 py-1 font-mono text-xs font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                        {stage.step} · {stage.tabLabel}
                      </span>
                      <span className="rounded-full bg-[#F5F5F7] px-2.5 py-1 font-mono text-[11px] font-medium text-[#6E6E73] dark:bg-[#262629] dark:text-[#A1A1A6]">
                        {stage.terminal}
                      </span>
                    </div>

                    <h3 className="mt-4 text-2xl font-semibold tracking-[-0.022em] text-[#1D1D1F] sm:text-[28px] sm:leading-[1.18] dark:text-[#F5F5F7]">
                      {stage.title}
                    </h3>

                    <p className="mt-3.5 text-sm leading-[1.65] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                      {stage.description}
                    </p>

                    <ul className="mt-5 space-y-2.5">
                      {stage.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-xs leading-[1.6] text-[#1D1D1F] sm:text-[13.5px] dark:text-[#E5E5EA]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0066CC] dark:text-[#2997FF]"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Highlighted In-Warehouse Bin Transfer Rule on Stage 03 */}
                    {stage.id === 'transfer' && (
                      <div className="mt-6 rounded-2xl bg-[#0071E3]/[0.06] p-4 ring-1 ring-[#0071E3]/20 dark:bg-[#2997FF]/[0.1] dark:ring-[#2997FF]/25">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                          <Repeat2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{flow.transferRuleBadge}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-[1.6] text-[#1D1D1F]/80 dark:text-[#E5E5EA]">
                          {flow.transferRuleText}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Visual Column */}
                  <div
                    className={
                      isVisualLeft ? 'order-2 lg:order-1 lg:col-span-7' : 'lg:col-span-7'
                    }
                  >
                    {renderStageVisuals(stage)}
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {/* Layer 3: Account, Service & Hardware Requirements Bar */}
        <div className="apple-card mt-6 flex flex-col items-start justify-between gap-5 p-6 sm:p-7 lg:mt-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              <ShieldAlert className="h-4 w-4 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
              <span>{copy.requirementsTitle}</span>
            </div>
            <p className="mt-2 text-xs leading-[1.65] text-[#6E6E73] sm:text-[13px] dark:text-[#A1A1A6]">
              {copy.requirementsBody}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/downloads#mobile" className="apple-btn-primary px-5 py-2.5 text-xs">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.downloadCta}</span>
            </Link>
            <button
              type="button"
              onClick={() => onJumpToManual('pda', 'pda-modules')}
              className="apple-btn-secondary px-5 py-2.5 text-xs"
            >
              <span>{copy.manualCta}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Full-Resolution Screenshot Inspection */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.caption}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative flex max-h-[90dvh] max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#1D1D1F] shadow-2xl ring-1 ring-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
              <p className="truncate text-xs font-medium text-[#F5F5F7] sm:text-sm">
                {lightbox.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label={flow.closePreview}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-center overflow-auto bg-black/40 p-3 sm:p-6">
              <img
                src={lightbox.src}
                alt={lightbox.alt}
                className="max-h-[75dvh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
