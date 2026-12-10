import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Check, CheckCircle2, Copy, ExternalLink, QrCode, Smartphone, Wrench } from 'lucide-react'
import { WhatsAppIcon } from '../components/PlatformIcons'
import { Reveal } from '../components/Reveal'
import { WHATSAPP_GROUPS, type ContactGroupCopy, type ContactPageCopy } from '../i18n/contact'

interface ContactPageProps {
  copy: ContactPageCopy
}

interface GroupCardProps {
  groupKey: 'software' | 'trade'
  url: string
  group: ContactGroupCopy
  whatsappGroupTag: string
  scanQr: string
  scanHint: string
  copyLink: string
  copiedLabel: string
  copied: boolean
  onCopy: () => void
}

function GroupCard({
  groupKey,
  url,
  group,
  whatsappGroupTag,
  scanQr,
  scanHint,
  copyLink,
  copiedLabel,
  copied,
  onCopy,
}: GroupCardProps) {
  const isSoftware = groupKey === 'software'

  return (
    <article className="apple-card-alt flex flex-col justify-between p-6 sm:p-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                isSoftware
                  ? 'bg-[#0071E3]/10 text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
                  : 'bg-[#EC921A]/12 text-[#B4690E] dark:bg-[#F5A623]/15 dark:text-[#F5A623]'
              }`}
            >
              {isSoftware ? (
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{group.badge}</span>
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
            <WhatsAppIcon className="h-3.5 w-3.5" />
            <span>{whatsappGroupTag}</span>
          </span>
        </div>

        <h2 className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-[28px] sm:leading-[1.15] dark:text-[#F5F5F7]">
          {group.name}
        </h2>
        {group.officialLabel !== group.name && (
          <p className="mt-1 font-mono text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            {group.officialLabel}
          </p>
        )}

        <p className="mt-3 text-sm leading-[1.65] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
          {group.description}
        </p>

        <ul className="mt-5 space-y-2.5">
          {group.highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-sm text-[#1D1D1F]/85 dark:text-[#F5F5F7]/85"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-7 rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1D1D1F] dark:shadow-none dark:ring-white/[0.08]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] sm:w-auto"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>{group.joinBtn}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onCopy}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 px-4 py-2.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] sm:w-auto dark:border-white/15 dark:text-[#F5F5F7] dark:hover:bg-white/[0.08]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                    <span>{copyLink}</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
              {scanHint}
            </p>
          </div>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${group.joinBtn} — ${scanQr}`}
            className="group flex shrink-0 flex-col items-center self-center rounded-2xl bg-[#F5F5F7] p-3 text-center transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] dark:bg-white"
          >
            <QRCodeSVG
              value={url}
              size={108}
              level="M"
              bgColor="transparent"
              fgColor="#1D1D1F"
            />
            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#1D1D1F]">
              <QrCode className="h-3 w-3 text-[#16A34A]" aria-hidden="true" />
              {scanQr}
            </span>
          </a>
        </div>
      </div>
    </article>
  )
}

export function ContactPage({ copy }: ContactPageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev))
      }, 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="bg-white dark:bg-black">
      {/* Header */}
      <section className="border-b border-black/[0.06] bg-[#F5F5F7] py-16 sm:py-24 dark:border-white/[0.08] dark:bg-[#111113]">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
            <WhatsAppIcon className="h-3.5 w-3.5" />
            <span>{copy.eyebrow}</span>
          </p>
          <h1 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl dark:text-[#F5F5F7]">
            {copy.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-[1.7] text-[#6E6E73] sm:text-base dark:text-[#A1A1A6]">
            {copy.subtitle}
          </p>
        </Reveal>
      </section>

      {/* Two WhatsApp Group Cards */}
      <section className="py-14 sm:py-20">
        <Reveal className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GroupCard
              groupKey="software"
              url={WHATSAPP_GROUPS.software.url}
              group={copy.groups.software}
              whatsappGroupTag={copy.whatsappGroupTag}
              scanQr={copy.scanQr}
              scanHint={copy.scanHint}
              copyLink={copy.copyLink}
              copiedLabel={copy.copied}
              copied={copiedId === WHATSAPP_GROUPS.software.id}
              onCopy={() => handleCopy(WHATSAPP_GROUPS.software.id, WHATSAPP_GROUPS.software.url)}
            />

            <GroupCard
              groupKey="trade"
              url={WHATSAPP_GROUPS.trade.url}
              group={copy.groups.trade}
              whatsappGroupTag={copy.whatsappGroupTag}
              scanQr={copy.scanQr}
              scanHint={copy.scanHint}
              copyLink={copy.copyLink}
              copiedLabel={copy.copied}
              copied={copiedId === WHATSAPP_GROUPS.trade.id}
              onCopy={() => handleCopy(WHATSAPP_GROUPS.trade.id, WHATSAPP_GROUPS.trade.url)}
            />
          </div>
        </Reveal>
      </section>
    </div>
  )
}
