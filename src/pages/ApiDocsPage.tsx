import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileSearch,
  Menu,
} from 'lucide-react'
import type { ApiPageCopy } from '../i18n/reportAndApi'
import { apiActivationCopy } from '../i18n/apiActivation'
import { apiDetectionCopy } from '../i18n/apiDetection'
import { apiMappingCopy } from '../i18n/apiMappings'
import type { Locale } from '../i18n/types'
import { ApiActivationSection, type ActivationSectionType } from '../components/ApiActivationSection'
import { ApiDetectionSection, type DetectionSectionType } from '../components/ApiDetectionSection'
import { ApiMappingSection, type MappingSectionType } from '../components/ApiMappingSection'

interface ApiDocsPageProps {
  copy: ApiPageCopy
  locale: Locale
}

type ApiSectionId =
  | 'quickstart'
  | 'encryption'
  | 'errors'
  | 'rsa-public'
  | 'report-query'
  | 'python'
  | MappingSectionType
  | ActivationSectionType
  | DetectionSectionType

interface NavItem {
  id: ApiSectionId
  label: string
  method?: 'GET' | 'POST'
  badge?: string
}

interface NavGroup {
  key: string
  title: string
  items: NavItem[]
}

function getNavGroups(locale: Locale): NavGroup[] {
  const isZh = locale === 'zh-CN' || locale === 'zh-TW'
  const mCopy = apiMappingCopy[locale]
  const aCopy = apiActivationCopy[locale]
  const dCopy = apiDetectionCopy[locale]
  return [
    {
      key: 'guides',
      title: isZh ? '指南' : 'Guides',
      items: [
        { id: 'quickstart', label: isZh ? '快速开始' : 'Quickstart' },
        { id: 'encryption', label: isZh ? 'RSA 加密与防重放' : 'RSA Encryption' },
        { id: 'errors', label: isZh ? '错误码与限制' : 'Errors & Limits' },
      ],
    },
    {
      key: 'report-api',
      title: isZh ? '质检报告 API' : 'Inspection Report API',
      items: [
        { id: 'rsa-public', label: isZh ? '获取 RSA 公钥' : 'Get RSA Public Key', method: 'GET' },
        { id: 'report-query', label: isZh ? '批量查询质检报告' : 'Query Inspection Reports', method: 'POST' },
      ],
    },
    {
      key: 'examples',
      title: isZh ? '代码示例' : 'Examples',
      items: [
        { id: 'python', label: isZh ? 'Python 完整用例' : 'Python Example', badge: 'PY' },
      ],
    },
    {
      key: 'mappings',
      title: mCopy.groupTitle,
      items: [
        { id: 'device-mapping', label: mCopy.navDevice, badge: 'SKU' },
        { id: 'color-mapping', label: mCopy.navColor, badge: 'CLR' },
        { id: 'region-mapping', label: mCopy.navRegion, badge: 'REG' },
      ],
    },
    {
      key: 'activation-reset',
      title: aCopy.groupTitle,
      items: [
        { id: 'device-activation', label: aCopy.navActivation, badge: 'ACT' },
        { id: 'device-reset', label: aCopy.navReset, badge: 'RST' },
      ],
    },
    {
      key: 'device-detection',
      title: dCopy.groupTitle,
      items: [
        { id: 'icloud-detection', label: dCopy.navIcloud, badge: 'FMI' },
        { id: 'mdm-detection', label: dCopy.navMdm, badge: 'MDM' },
        { id: 'oem-detection', label: dCopy.navOem, badge: 'OEM' },
      ],
    },
  ]
}

const VALID_SECTION_IDS = new Set<string>([
  'quickstart',
  'encryption',
  'errors',
  'rsa-public',
  'report-query',
  'python',
  'device-mapping',
  'color-mapping',
  'region-mapping',
  'device-activation',
  'device-reset',
  'icloud-detection',
  'mdm-detection',
  'oem-detection',
])

const MAPPING_SECTION_IDS = new Set<string>([
  'device-mapping',
  'color-mapping',
  'region-mapping',
])

const ACTIVATION_SECTION_IDS = new Set<string>([
  'device-activation',
  'device-reset',
])

const DETECTION_SECTION_IDS = new Set<string>([
  'icloud-detection',
  'mdm-detection',
  'oem-detection',
])

const CURL_PUBLIC_KEY = `curl https://oms.gigglefone.com/api/v1/utils/rsa/public`

const PUBLIC_KEY_RESPONSE = `{
  "code": 200,
  "message": "success",
  "data": {
    "rsa_public": "-----BEGIN PUBLIC KEY-----\\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A...\\n-----END PUBLIC KEY-----"
  }
}`

const PLAINTEXT_EXAMPLE = `{
  "devices": [
    { "ime": "350210434528734", "sn": "LPKQD24QGF" }
  ],
  "timestamp": 1765350000000
}`

const POST_REQUEST_EXAMPLE = `POST https://oms.gigglefone.com/api/v1/giggle/check/report/query
Content-Type: application/json

{
  "data": "<Base64 RSA PKCS#1 v1.5 Ciphertext>"
}`

function getResponseExample(locale: Locale): string {
  const remarkMap: Record<Locale, string> = {
    'zh-CN': '机身轻微划痕',
    'zh-TW': '機身輕微刮痕',
    en: 'Light scratch on frame',
    ja: 'フレームに軽微な傷あり',
    fr: 'Légère rayure sur le châssis',
    es: 'Ligero rasguño en el marco',
    it: 'Leggero graffio sul telaio',
  }
  const rawDescMap: Record<Locale, string> = {
    'zh-CN': '完整 Giggle Check 原始报告对象',
    'zh-TW': '完整 Giggle Check 原始報告物件',
    en: 'Full raw Giggle Check report object',
    ja: 'Giggle Check の完全な生レポートオブジェクト',
    fr: 'Objet complet du rapport brut Giggle Check',
    es: 'Objeto completo del informe original de Giggle Check',
    it: 'Oggetto completo del report originale Giggle Check',
  }
  return `{
  "code": 200,
  "message": "success",
  "data": [
    {
      "grade": "A",
      "remark": "${remarkMap[locale]}",
      "completed_at": "2026-12-10 10:25:18",
      "items": [
        {
          "title": "LCD / Screen",
          "status": "pass",
          "details": []
        },
        {
          "title": "Frame",
          "status": "inspected",
          "details": ["Light scratch"]
        }
      ],
      "report_json": { "...": "${rawDescMap[locale]}" },
      "content": {
        "IMEI": "350210434528734",
        "SerialNumber": "LPKQD24QGF",
        "BatteryCapacity": 99
      }
    },
    null
  ]
}`
}

const INSTALL_CMD = 'pip install requests cryptography'

interface PythonCommentStrings {
  chunkComment: string
  fetchDoc: string
  fetchErr: string
  encryptDoc: string
  queryDoc1: string
  queryDoc2: string
  queryDoc3: string
  imeNote: string
  queryErr: string
  notFound: string
  summaryGrade: string
  summaryCompleted: string
  summaryRemark: string
  summaryFailed: string
  noneLabel: string
}

const PYTHON_COMMENTS: Record<Locale, PythonCommentStrings> = {
  'zh-CN': {
    chunkComment: '与服务端 RSAUtils.default_split_size 保持一致',
    fetchDoc: '1. 获取 ERP 公开 RSA 公钥（PEM 格式，可缓存复用）',
    fetchErr: '获取公钥失败',
    encryptDoc: '2. 将 JSON 明文按 128 字节分块进行 RSA PKCS#1 v1.5 加密并 Base64 编码',
    queryDoc1: '3. 批量查询质检报告（建议单次 <= 200 台）',
    queryDoc2: ':param devices: [(15位IMEI, 序列号), ...]',
    queryDoc3: ':return: 与入参顺序一致的报告列表，未查到的设备返回 None',
    imeNote: '注意：IMEI 字段名为 "ime"（非 "imei"），timestamp 为毫秒级时间戳',
    queryErr: '查询失败',
    notFound: '未查到质检报告',
    summaryGrade: '等级',
    summaryCompleted: '完成时间',
    summaryRemark: '备注',
    summaryFailed: '异常项',
    noneLabel: '无',
  },
  'zh-TW': {
    chunkComment: '與伺服器端 RSAUtils.default_split_size 保持一致',
    fetchDoc: '1. 取得 ERP 公開 RSA 公鑰（PEM 格式，可快取重複使用）',
    fetchErr: '取得公鑰失敗',
    encryptDoc: '2. 將 JSON 明文依 128 位元組分塊進行 RSA PKCS#1 v1.5 加密並 Base64 編碼',
    queryDoc1: '3. 批次查詢質檢報告（建議單次 <= 200 台）',
    queryDoc2: ':param devices: [(15位IMEI, 序號), ...]',
    queryDoc3: ':return: 與傳入順序一致的報告清單，未查到的裝置回傳 None',
    imeNote: '注意：IMEI 欄位名為 "ime"（非 "imei"），timestamp 為毫秒級時間戳',
    queryErr: '查詢失敗',
    notFound: '查無質檢報告',
    summaryGrade: '等級',
    summaryCompleted: '完成時間',
    summaryRemark: '備註',
    summaryFailed: '異常項',
    noneLabel: '無',
  },
  en: {
    chunkComment: 'Matches server-side RSAUtils.default_split_size',
    fetchDoc: '1. Fetch the public ERP RSA key (PEM format, safe to cache)',
    fetchErr: 'Failed to fetch RSA public key',
    encryptDoc: '2. Split UTF-8 JSON into 128-byte chunks, encrypt with RSA PKCS#1 v1.5, and Base64-encode',
    queryDoc1: '3. Batch-query inspection reports (recommended <= 200 devices per call)',
    queryDoc2: ':param devices: [(imei_15_digits, serial_number), ...]',
    queryDoc3: ':return: Report list aligned with input order; None if a device has no report',
    imeNote: 'Note: IMEI key is "ime" (not "imei"), and timestamp is Unix time in milliseconds',
    queryErr: 'Query failed',
    notFound: 'No inspection report found',
    summaryGrade: 'grade',
    summaryCompleted: 'completed_at',
    summaryRemark: 'remark',
    summaryFailed: 'failed_items',
    noneLabel: 'none',
  },
  ja: {
    chunkComment: 'サーバー側の RSAUtils.default_split_size (128) と一致させる',
    fetchDoc: '1. ERP の公開 RSA キー（PEM 形式・キャッシュ可）を取得',
    fetchErr: 'RSA 公開キーの取得に失敗しました',
    encryptDoc: '2. JSON 明文を 128 バイト単位で分割し、RSA PKCS#1 v1.5 で暗号化して Base64 エンコード',
    queryDoc1: '3. 検品レポートを一括照会（1 回あたり 200 台以下を推奨）',
    queryDoc2: ':param devices: [(15桁IMEI, シリアル番号), ...]',
    queryDoc3: ':return: 入力順に対応するレポート一覧（該当なしは None）',
    imeNote: '注意: IMEI のキー名は "ime"（"imei" ではない）、timestamp はミリ秒単位の Unix 時刻',
    queryErr: '照会に失敗しました',
    notFound: '検品レポートが見つかりません',
    summaryGrade: '等級',
    summaryCompleted: '完了時刻',
    summaryRemark: '備考',
    summaryFailed: '異常項目',
    noneLabel: 'なし',
  },
  fr: {
    chunkComment: 'Correspond à RSAUtils.default_split_size côté serveur',
    fetchDoc: '1. Récupérer la clé publique RSA ERP (format PEM, mise en cache possible)',
    fetchErr: 'Échec de récupération de la clé publique RSA',
    encryptDoc: '2. Découper le JSON UTF-8 en blocs de 128 octets, chiffrer en RSA PKCS#1 v1.5 puis encoder en Base64',
    queryDoc1: '3. Interroger les rapports en lot (<= 200 appareils recommandés par appel)',
    queryDoc2: ':param devices: [(imei_15_chiffres, numero_de_serie), ...]',
    queryDoc3: ':return: Liste alignée sur l’entrée ; None si aucun rapport trouvé',
    imeNote: 'Remarque : la clé IMEI est "ime" (pas "imei") et timestamp est en millisecondes',
    queryErr: 'Échec de la requête',
    notFound: 'Aucun rapport trouvé',
    summaryGrade: 'grade',
    summaryCompleted: 'terminé_le',
    summaryRemark: 'remarque',
    summaryFailed: 'anomalies',
    noneLabel: 'aucune',
  },
  es: {
    chunkComment: 'Coincide con RSAUtils.default_split_size en el servidor',
    fetchDoc: '1. Obtener la clave pública RSA del ERP (formato PEM, se puede cachear)',
    fetchErr: 'Error al obtener la clave pública RSA',
    encryptDoc: '2. Dividir el JSON UTF-8 en bloques de 128 bytes, cifrar con RSA PKCS#1 v1.5 y codificar en Base64',
    queryDoc1: '3. Consultar informes por lote (recomendado <= 200 dispositivos por solicitud)',
    queryDoc2: ':param devices: [(imei_15_digitos, numero_de_serie), ...]',
    queryDoc3: ':return: Lista en el mismo orden de entrada; None si no existe informe',
    imeNote: 'Nota: la clave IMEI es "ime" (no "imei") y timestamp está en milisegundos',
    queryErr: 'Error en la consulta',
    notFound: 'No se encontró informe de inspección',
    summaryGrade: 'grado',
    summaryCompleted: 'completado',
    summaryRemark: 'nota',
    summaryFailed: 'fallos',
    noneLabel: 'ninguno',
  },
  it: {
    chunkComment: 'Corrisponde a RSAUtils.default_split_size sul server',
    fetchDoc: '1. Recupera la chiave pubblica RSA ERP (formato PEM, memorizzabile in cache)',
    fetchErr: 'Impossibile ottenere la chiave pubblica RSA',
    encryptDoc: '2. Dividi il JSON UTF-8 in blocchi da 128 byte, cifra con RSA PKCS#1 v1.5 e codifica in Base64',
    queryDoc1: '3. Interroga i report in blocco (consigliati <= 200 dispositivi per chiamata)',
    queryDoc2: ':param devices: [(imei_15_cifre, numero_di_serie), ...]',
    queryDoc3: ':return: Lista nello stesso ordine della richiesta; None se non trovato',
    imeNote: 'Nota: il campo IMEI è "ime" (non "imei") e timestamp è in millisecondi',
    queryErr: 'Richiesta fallita',
    notFound: 'Nessun report trovato',
    summaryGrade: 'grado',
    summaryCompleted: 'completato',
    summaryRemark: 'note',
    summaryFailed: 'anomalie',
    noneLabel: 'nessuna',
  },
}

function getPythonExample(locale: Locale): string {
  const c = PYTHON_COMMENTS[locale]
  return `import base64
import json
import time
import requests
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import padding

BASE_URL = "https://oms.gigglefone.com"
RSA_CHUNK_SIZE = 128  # ${c.chunkComment}


def fetch_rsa_public_key(base_url: str = BASE_URL) -> str:
    """${c.fetchDoc}"""
    resp = requests.get(f"{base_url}/api/v1/utils/rsa/public", timeout=10)
    resp.raise_for_status()
    body = resp.json()
    if body.get("code") != 200:
        raise RuntimeError(f"${c.fetchErr}: {body}")
    return body["data"]["rsa_public"]


def encrypt_payload(public_key_pem: str, payload: dict) -> str:
    """${c.encryptDoc}"""
    public_key = serialization.load_pem_public_key(public_key_pem.encode("utf-8"))
    raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    encrypted_chunks = []
    for offset in range(0, len(raw), RSA_CHUNK_SIZE):
        chunk = raw[offset : offset + RSA_CHUNK_SIZE]
        encrypted_chunks.append(public_key.encrypt(chunk, padding.PKCS1v15()))

    return base64.b64encode(b"".join(encrypted_chunks)).decode("ascii")


def query_inspection_reports(
    devices: list[tuple[str, str]],
    base_url: str = BASE_URL,
) -> list[dict | None]:
    """
    ${c.queryDoc1}
    ${c.queryDoc2}
    ${c.queryDoc3}
    """
    public_key_pem = fetch_rsa_public_key(base_url)

    # ${c.imeNote}
    plaintext = {
        "devices": [
            {"ime": imei.strip(), "sn": sn.strip().upper()}
            for imei, sn in devices
        ],
        "timestamp": int(time.time() * 1000),
    }
    ciphertext = encrypt_payload(public_key_pem, plaintext)

    resp = requests.post(
        f"{base_url}/api/v1/giggle/check/report/query",
        json={"data": ciphertext},
        timeout=15,
    )
    resp.raise_for_status()
    body = resp.json()
    if body.get("code") != 200:
        raise RuntimeError(f"${c.queryErr}: {body.get('message') or body}")
    return body["data"]


if __name__ == "__main__":
    targets = [
        ("350210434528734", "LPKQD24QGF"),
    ]
    reports = query_inspection_reports(targets)

    for (imei, sn), report in zip(targets, reports):
        if report is None:
            print(f"[{imei} / {sn}] ${c.notFound}")
            continue

        failed_items = [
            item["title"] for item in report.get("items", []) if item.get("status") == "fail"
        ]
        print(
            f"[{imei} / {sn}] ${c.summaryGrade}={report['grade']} "
            f"${c.summaryCompleted}={report['completed_at']} "
            f"${c.summaryRemark}={report['remark'] or '-'} "
            f"${c.summaryFailed}={failed_items or '${c.noneLabel}'}"
        )
`
}

function CodeBlock({
  code,
  codeKey,
  copiedKey,
  onCopy,
  copyLabel,
  copiedLabel,
  title,
}: {
  code: string
  codeKey: string
  copiedKey: string | null
  onCopy: (key: string, text: string) => void
  copyLabel: string
  copiedLabel: string
  title?: string
}) {
  const isCopied = copiedKey === codeKey
  return (
    <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-[#FAFAFC] dark:border-white/[0.1] dark:bg-[#161617]">
      {title && (
        <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-2 text-[11px] font-medium text-[#6E6E73] dark:border-white/[0.08] dark:text-[#A1A1A6]">
          <span className="font-mono">{title}</span>
          <button
            type="button"
            onClick={() => onCopy(codeKey, code)}
            aria-label={copyLabel}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[#6E6E73] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
                <span>{copiedLabel}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copyLabel}</span>
              </>
            )}
          </button>
        </div>
      )}
      <div className="relative">
        {!title && (
          <button
            type="button"
            onClick={() => onCopy(codeKey, code)}
            aria-label={copyLabel}
            className="absolute right-3 top-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-black/[0.06] bg-white/90 text-[#6E6E73] transition-colors hover:text-[#1D1D1F] dark:border-white/[0.1] dark:bg-[#1D1D1F]/90 dark:text-[#A1A1A6] dark:hover:text-white"
          >
            {isCopied ? (
              <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        )}
        <pre className="whitespace-pre-wrap break-words p-4 pr-12 font-mono text-xs leading-[1.7] text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  )
}

export function ApiDocsPage({ copy, locale }: ApiDocsPageProps) {
  const { section: sectionParam } = useParams<{ section?: string }>()
  const navigate = useNavigate()
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isZh = locale === 'zh-CN' || locale === 'zh-TW'
  const navGroups = getNavGroups(locale)
  const flatSections = navGroups.flatMap((g) => g.items)
  const activeSection: ApiSectionId =
    sectionParam && VALID_SECTION_IDS.has(sectionParam)
      ? (sectionParam as ApiSectionId)
      : 'quickstart'
  const isMappingSection = MAPPING_SECTION_IDS.has(activeSection)
  const isActivationSection = ACTIVATION_SECTION_IDS.has(activeSection)
  const isDetectionSection = DETECTION_SECTION_IDS.has(activeSection)

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [activeSection])

  const activeIndex = flatSections.findIndex((s) => s.id === activeSection)
  const activeNav = flatSections[activeIndex] || flatSections[0]
  const prevNav = activeIndex > 0 ? flatSections[activeIndex - 1] : null
  const nextNav = activeIndex < flatSections.length - 1 ? flatSections[activeIndex + 1] : null

  const goSection = (id: ApiSectionId) => {
    navigate(id === 'quickstart' ? '/api' : `/api/${id}`)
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

  const renderMethodPill = (method: 'GET' | 'POST') => (
    <span
      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
        method === 'GET'
          ? 'bg-[#34C759]/12 text-[#1E8E3E] dark:bg-[#30D158]/15 dark:text-[#30D158]'
          : 'bg-[#0071E3]/12 text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
      }`}
    >
      {method}
    </span>
  )

  const renderSidebar = () => (
    <nav aria-label="API Reference" className="space-y-6">
      {navGroups.map((group) => (
        <div key={group.key}>
          <p className="px-2.5 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {group.title}
          </p>
          <ul className="mt-2 space-y-0.5">
            {group.items.map((item) => {
              const isActive = item.id === activeSection
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => goSection(item.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[#0071E3] ${
                      isActive
                        ? 'bg-[#0071E3]/10 font-medium text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]'
                        : 'text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    {item.method && renderMethodPill(item.method)}
                    {item.badge && (
                      <span className="shrink-0 rounded bg-[#0071E3]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0066CC] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )

  return (
    <section className="bg-white dark:bg-black">
      {/* Mobile Sticky Sub-Bar */}
      <div className="sticky top-13 z-30 border-b border-black/[0.06] bg-white/95 px-4 py-2.5 backdrop-blur-xl lg:hidden dark:border-white/[0.08] dark:bg-[#161617]/95">
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Menu className="h-4 w-4 shrink-0 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
            <span className="font-semibold">API</span>
            <span aria-hidden="true" className="opacity-40">/</span>
            <span className="truncate text-[#6E6E73] dark:text-[#A1A1A6]">
              {activeNav.label}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-[#86868B] transition-transform duration-200 ${
              mobileMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {mobileMenuOpen && (
          <div className="mt-3 max-h-[65dvh] overflow-y-auto border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
            {renderSidebar()}
          </div>
        )}
      </div>

      {/* Dify / Mintlify Style Two-Column API Reference */}
      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[264px_1fr]">
        {/* Left Sticky Navigation */}
        <aside className="hidden border-r border-black/[0.06] bg-white px-5 py-7 lg:sticky lg:top-13 lg:block lg:h-[calc(100dvh-3.25rem)] lg:overflow-y-auto dark:border-white/[0.08] dark:bg-black">
          {renderSidebar()}
        </aside>

        {/* Right Content Pane */}
        <div className="min-w-0 px-4 py-7 sm:px-8 sm:py-10 lg:px-14 lg:py-12">
          <div className={`mx-auto ${isMappingSection ? 'max-w-[1040px]' : 'max-w-[820px]'}`}>
            {/* SECTION 1: Quickstart */}
            {activeSection === 'quickstart' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    {isZh ? '指南' : 'Guides'}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
                    {isZh ? '快速开始' : 'Quickstart'}
                  </h1>
                  <p className="mt-3 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                    {copy.subtitle}
                  </p>
                </div>

                {/* Fastest way to test without writing code (Dify-style intro) */}
                <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] p-5 dark:border-white/[0.1] dark:bg-[#161617]">
                  <p className="text-sm leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? (
                      <>
                        最快的第一次查询无需写代码：打开{' '}
                        <Link to="/report" className="font-semibold text-[#0066CC] underline underline-offset-4 dark:text-[#2997FF]">
                          质检报告查询
                        </Link>
                        ，输入 15 位 <strong>IMEI</strong> 与 <strong>序列号（SN）</strong> 即可实时测试，它与桌面端和本文档调用的是同一个生产接口。
                      </>
                    ) : (
                      <>
                        The fastest first request requires no code: open{' '}
                        <Link to="/report" className="font-semibold text-[#0066CC] underline underline-offset-4 dark:text-[#2997FF]">
                          Report Lookup
                        </Link>
                        , enter a 15-digit <strong>IMEI</strong> and <strong>SN</strong>, and inspect the live response from the same production endpoint.
                      </>
                    )}
                  </p>
                  <div className="mt-4">
                    <Link to="/report" className="apple-btn-primary px-5 py-2 text-xs">
                      <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.tryOnlineBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '验证接口连通性' : 'Verify connectivity'}
                  </h2>
                  <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                    {isZh
                      ? '在终端中发起第一个请求，拉取服务端用于加密的 2048 位 RSA 公钥：'
                      : 'Run your first command in the terminal to fetch the 2048-bit RSA public key:'}
                  </p>
                  <CodeBlock
                    code={CURL_PUBLIC_KEY}
                    codeKey="curl-rsa"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                  />
                  <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                    {isZh ? '收到如下响应即说明网络连通且公钥可用：' : 'A response like this confirms connectivity:'}
                  </p>
                  <CodeBlock
                    code={PUBLIC_KEY_RESPONSE}
                    codeKey="resp-rsa"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <h2 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '三步完成质检报告接入' : 'Three steps to integrate'}
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => goSection('rsa-public')}
                      className="cursor-pointer rounded-2xl border border-black/[0.08] p-4 text-left transition-colors hover:border-[#0071E3] dark:border-white/[0.1] dark:hover:border-[#2997FF]"
                    >
                      <p className="font-mono text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">01 · GET</p>
                      <p className="mt-1 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {isZh ? '获取 RSA 公钥' : 'Fetch Public Key'}
                      </p>
                      <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        /api/v1/utils/rsa/public
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => goSection('encryption')}
                      className="cursor-pointer rounded-2xl border border-black/[0.08] p-4 text-left transition-colors hover:border-[#0071E3] dark:border-white/[0.1] dark:hover:border-[#2997FF]"
                    >
                      <p className="font-mono text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">02 · RSA</p>
                      <p className="mt-1 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {isZh ? '分段加密明文' : 'Encrypt Payload'}
                      </p>
                      <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        PKCS1v15 · 128B · Base64
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => goSection('python')}
                      className="cursor-pointer rounded-2xl border border-black/[0.08] p-4 text-left transition-colors hover:border-[#0071E3] dark:border-white/[0.1] dark:hover:border-[#2997FF]"
                    >
                      <p className="font-mono text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">03 · POST</p>
                      <p className="mt-1 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {isZh ? '查看 Python 用例' : 'Run Python Example'}
                      </p>
                      <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                        /api/v1/giggle/check/report/query
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: Encryption */}
            {activeSection === 'encryption' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    {isZh ? '指南' : 'Guides'}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
                    {isZh ? 'RSA 加密与防重放' : 'RSA Encryption & Replay Protection'}
                  </h1>
                  <p className="mt-3 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                    {copy.step2Desc}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#0071E3]/20 bg-[#0071E3]/[0.05] px-4 py-3.5 text-xs leading-relaxed text-[#1D1D1F] sm:text-sm dark:border-[#2997FF]/25 dark:bg-[#2997FF]/10 dark:text-[#F5F5F7]">
                  {copy.step2Note}
                </div>

                <div className="space-y-3">
                  <h2 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '加密算法规范' : 'Encryption Specification'}
                  </h2>
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                    <li>{isZh ? '密钥格式：SubjectPublicKeyInfo PEM（2048-bit RSA 公钥，单块密文 256 字节）。' : 'Key format: SubjectPublicKeyInfo PEM (2048-bit RSA, 256-byte cipher block).'}</li>
                    <li>{isZh ? '填充方式：PKCS#1 v1.5（cryptography 中为 padding.PKCS1v15()）。' : 'Padding: PKCS#1 v1.5 (padding.PKCS1v15() in Python cryptography).'}</li>
                    <li>{isZh ? '分段规则：将明文 JSON 的 UTF-8 字节流按每 128 字节切分，逐块加密后顺序拼接，再整体做 Base64 编码。' : 'Chunking: Split UTF-8 JSON bytes into 128-byte chunks, encrypt each chunk, concatenate raw bytes, then Base64-encode.'}</li>
                    <li>{isZh ? '防重放校验：明文顶层必须携带毫秒级 Unix 时间戳 timestamp，服务端校验时间差在 ±10 秒以内。' : 'Replay protection: Include millisecond Unix timestamp; server checks within ±10 seconds.'}</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h2 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '加密前明文 JSON 示例' : 'Plaintext JSON Example'}
                  </h2>
                  <CodeBlock
                    code={PLAINTEXT_EXAMPLE}
                    codeKey="plaintext-json"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                    title="plaintext.json"
                  />
                </div>
              </div>
            )}

            {/* SECTION 3: Errors & Limits */}
            {activeSection === 'errors' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    {isZh ? '指南' : 'Guides'}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
                    {isZh ? '错误码与批量限制' : 'Errors & Batch Limits'}
                  </h1>
                  <p className="mt-3 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                    {isZh
                      ? '接口统一返回 JSON 信封 { code, message, data }，业务成功时 code 固定为 200。'
                      : 'All endpoints return a JSON envelope { code, message, data } with code === 200 on success.'}
                  </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-black/[0.08] dark:border-white/[0.1]">
                  <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                    <thead className="bg-[#FAFAFC] text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{isZh ? '情况' : 'Condition'}</th>
                        <th className="px-4 py-3 font-semibold">{isZh ? '表现' : 'Behavior'}</th>
                        <th className="px-4 py-3 font-semibold">{isZh ? '排查建议' : 'Resolution'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                      <tr>
                        <td className="px-4 py-3 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {isZh ? '设备未查到报告' : 'Device not found'}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#0066CC] dark:text-[#2997FF]">code: 200, data[i]: null</td>
                        <td className="px-4 py-3 text-[#6E6E73] dark:text-[#A1A1A6]">
                          {isZh ? '核对 IMEI 与 SN 是否匹配，或确认手机端已上传报告。' : 'Check IMEI/SN match or confirm upload from Giggle Check.'}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {isZh ? '参数校验失败' : 'Invalid parameters'}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#D70015] dark:text-[#FF6961]">code != 200</td>
                        <td className="px-4 py-3 text-[#6E6E73] dark:text-[#A1A1A6]">
                          {isZh ? '确认字段名是 ime（15 位数字）与 sn（8–20 位字母数字）。' : 'Verify field is "ime" (15 digits) and "sn" (8–20 alphanumeric).'}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {isZh ? '密文或时间戳过期' : 'Ciphertext / timestamp error'}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#D70015] dark:text-[#FF6961]">code != 200</td>
                        <td className="px-4 py-3 text-[#6E6E73] dark:text-[#A1A1A6]">
                          {isZh ? '同步本机时钟，确保 timestamp 为毫秒级且使用 128B PKCS1v15 分段加密。' : 'Sync clock, use millisecond timestamp and 128B PKCS1v15 chunks.'}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {isZh ? '大批量查询' : 'Large batch'}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">≤ 200 / req</td>
                        <td className="px-4 py-3 text-[#6E6E73] dark:text-[#A1A1A6]">
                          {isZh ? '与桌面端一致，超过 200 台请分批请求，避免单次密文过大超时。' : 'Split batches larger than 200 devices into multiple requests.'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION 4: GET /api/v1/utils/rsa/public */}
            {activeSection === 'rsa-public' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    {isZh ? '质检报告 API' : 'Inspection Report API'}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
                    {isZh ? '获取 RSA 公钥' : 'Get RSA Public Key'}
                  </h1>
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-black/[0.08] bg-[#FAFAFC] px-3.5 py-2.5 font-mono text-xs sm:text-[13px] dark:border-white/[0.1] dark:bg-[#161617]">
                    {renderMethodPill('GET')}
                    <span className="break-all text-[#1D1D1F] dark:text-[#F5F5F7]">
                      https://oms.gigglefone.com/api/v1/utils/rsa/public
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                    {copy.step1Desc}
                  </p>
                </div>

                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '请求示例' : 'Request'}
                  </h2>
                  <CodeBlock
                    code={CURL_PUBLIC_KEY}
                    codeKey="ep-rsa-curl"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                    title="cURL"
                  />
                </div>

                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '响应示例' : 'Response'}
                  </h2>
                  <CodeBlock
                    code={PUBLIC_KEY_RESPONSE}
                    codeKey="ep-rsa-resp"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                    title="200 OK · application/json"
                  />
                </div>
              </div>
            )}

            {/* SECTION 5: POST /api/v1/giggle/check/report/query */}
            {activeSection === 'report-query' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    {isZh ? '质检报告 API' : 'Inspection Report API'}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
                    {isZh ? '批量查询质检报告' : 'Query Inspection Reports'}
                  </h1>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.08] bg-[#FAFAFC] px-3.5 py-2.5 font-mono text-xs sm:text-[13px] dark:border-white/[0.1] dark:bg-[#161617]">
                    <div className="flex items-center gap-2 min-w-0">
                      {renderMethodPill('POST')}
                      <span className="break-all text-[#1D1D1F] dark:text-[#F5F5F7]">
                        https://oms.gigglefone.com/api/v1/giggle/check/report/query
                      </span>
                    </div>
                    <Link
                      to="/report"
                      className="shrink-0 font-sans text-xs font-medium text-[#0066CC] hover:underline dark:text-[#2997FF]"
                    >
                      {isZh ? '在线试一试 →' : 'Try it →'}
                    </Link>
                  </div>
                  <p className="mt-4 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                    {copy.step3Desc}
                  </p>
                </div>

                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {copy.paramsTitle}
                  </h2>
                  <div className="overflow-x-auto rounded-2xl border border-black/[0.08] dark:border-white/[0.1]">
                    <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                      <thead className="bg-[#FAFAFC] text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">{copy.paramColName}</th>
                          <th className="px-4 py-2.5 font-semibold">{copy.paramColType}</th>
                          <th className="px-4 py-2.5 font-semibold">{copy.paramColRule}</th>
                          <th className="px-4 py-2.5 font-semibold">{copy.paramColDesc}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                        <tr>
                          <td className="px-4 py-2.5 font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">devices[].ime</td>
                          <td className="px-4 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">string</td>
                          <td className="px-4 py-2.5 font-mono text-[#0066CC] dark:text-[#2997FF]">^[0-9]&#123;15&#125;$</td>
                          <td className="px-4 py-2.5 text-[#6E6E73] dark:text-[#A1A1A6]">
                            {isZh ? '15 位 IMEI（注意字段名为 ime）' : '15-digit IMEI (key is "ime")'}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2.5 font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">devices[].sn</td>
                          <td className="px-4 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">string</td>
                          <td className="px-4 py-2.5 font-mono text-[#0066CC] dark:text-[#2997FF]">^[A-Za-z0-9]&#123;8,20&#125;$</td>
                          <td className="px-4 py-2.5 text-[#6E6E73] dark:text-[#A1A1A6]">
                            {isZh ? '设备序列号（自动转大写）' : 'Serial number (case-insensitive)'}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2.5 font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">timestamp</td>
                          <td className="px-4 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">integer</td>
                          <td className="px-4 py-2.5 font-mono text-[#0066CC] dark:text-[#2997FF]">Unix ms (±10s)</td>
                          <td className="px-4 py-2.5 text-[#6E6E73] dark:text-[#A1A1A6]">
                            {isZh ? '当前毫秒级时间戳' : 'Current Unix timestamp in ms'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '加密请求体' : 'Encrypted Request'}
                  </h2>
                  <CodeBlock
                    code={POST_REQUEST_EXAMPLE}
                    codeKey="ep-query-req"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                    title="HTTP"
                  />
                </div>

                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {copy.responseTitle}
                  </h2>
                  <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">{copy.responseDesc}</p>
                  <CodeBlock
                    code={getResponseExample(locale)}
                    codeKey="ep-query-resp"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                    title="200 OK · application/json"
                  />
                </div>
              </div>
            )}

            {/* SECTION 6: Device / Color / Sales Region Mapping Tables */}
            {isMappingSection && (
              <ApiMappingSection
                section={activeSection as MappingSectionType}
                locale={locale}
              />
            )}

            {/* SECTION 7: Activation & Reset */}
            {isActivationSection && (
              <ApiActivationSection
                section={activeSection as ActivationSectionType}
                locale={locale}
              />
            )}

            {/* SECTION 8: Lock & OEM Detection */}
            {isDetectionSection && (
              <ApiDetectionSection
                section={activeSection as DetectionSectionType}
                locale={locale}
              />
            )}

            {/* SECTION 7: Python Example */}
            {activeSection === 'python' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    {isZh ? '代码示例' : 'Examples'}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
                    {copy.pythonTitle}
                  </h1>
                  <p className="mt-3 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
                    {copy.pythonSubtitle}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {copy.installCmdLabel}
                  </h2>
                  <CodeBlock
                    code={INSTALL_CMD}
                    codeKey="pip-install"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                    title="Shell"
                  />
                </div>

                <div className="space-y-2.5">
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {isZh ? '完整脚本（支持单查与批量查询）' : 'Full Script (Single & Batch Query)'}
                  </h2>
                  <CodeBlock
                    code={getPythonExample(locale)}
                    codeKey="python-full"
                    copiedKey={copiedKey}
                    onCopy={(k, v) => void handleCopy(k, v)}
                    copyLabel={copy.copyCode}
                    copiedLabel={copy.copied}
                    title="query_inspection_report.py"
                  />
                </div>
              </div>
            )}

            {/* Prev / Next Section Navigation */}
            <div className="mt-12 flex items-center justify-between gap-3 border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
              {prevNav ? (
                <button
                  type="button"
                  onClick={() => goSection(prevNav.id)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-black/[0.08] px-4 py-2.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#0071E3] hover:text-[#0066CC] dark:border-white/[0.1] dark:text-[#F5F5F7] dark:hover:border-[#2997FF] dark:hover:text-[#2997FF]"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{prevNav.label}</span>
                </button>
              ) : (
                <span />
              )}

              {nextNav ? (
                <button
                  type="button"
                  onClick={() => goSection(nextNav.id)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-black/[0.08] px-4 py-2.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#0071E3] hover:text-[#0066CC] dark:border-white/[0.1] dark:text-[#F5F5F7] dark:hover:border-[#2997FF] dark:hover:text-[#2997FF]"
                >
                  <span>{nextNav.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <span />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
