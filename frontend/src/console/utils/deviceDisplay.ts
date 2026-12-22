import { DEVICE_MAPPINGS } from '../../data/deviceMappings'
import { translateColorName } from '../../i18n/reportTranslator'
import type { DeviceListItem } from '../api/types'

const SKU_MAP = new Map(DEVICE_MAPPINGS.map((d) => [d.deviceSku.toLowerCase(), d]))

export interface ResolvedDeviceDisplay {
  marketingName: string
  productType: string | null
  storageLabel: string | null
  colorLabel: string | null
  skuLabel: string | null
  specSummary: string
}

function formatCapacityBytes(raw?: number | null): string | null {
  if (!raw || !Number.isFinite(raw) || raw <= 0) return null
  const gb = Math.round(raw / 1_000_000_000)
  if (gb >= 1000 && gb % 1000 === 0) return `${gb / 1000} TB`
  if (gb >= 1024 && gb % 1024 === 0) return `${gb / 1024} TB`
  if (gb >= 1000) return `${Number((gb / 1000).toFixed(1))} TB`
  return gb > 0 ? `${gb} GB` : null
}

/**
 * 统一解析设备的对外机型名、容量、颜色与 SKU（优先后端字段，缺失时使用前端内置 DEVICE_MAPPINGS 补齐），
 * 保证设备列表与设备详情页展示一致。
 */
export function resolveDeviceDisplay(device: DeviceListItem): ResolvedDeviceDisplay {
  const productType = device.product_type?.trim() || null
  const mapping = productType ? SKU_MAP.get(productType.toLowerCase()) : undefined

  const marketingName =
    device.marketing_name?.trim() ||
    mapping?.marketingName ||
    device.product_name?.trim() ||
    productType ||
    '未映射机型'

  const storageLabel =
    device.storage_label?.trim() || formatCapacityBytes(device.total_disk_capacity)

  let colorLabel = device.color?.trim() || null
  if (!colorLabel && mapping) {
    const enclosure = device.enclosure_color_code?.trim()
    const body = device.device_color_code?.trim()
    const entry =
      (enclosure && mapping.colorMaps.find((c) => c.colorCode === enclosure)) ||
      (body && mapping.colorMaps.find((c) => c.colorCode === body)) ||
      undefined
    if (entry) {
      colorLabel = translateColorName(entry.color, 'zh-CN')
    }
  }

  const skuLabel =
    device.sku?.trim() ||
    [
      mapping?.marketingName || device.marketing_name?.trim() || null,
      storageLabel,
      colorLabel,
    ]
      .filter(Boolean)
      .join(' ') ||
    null

  const specSummary = [
    storageLabel,
    colorLabel,
    device.sku?.trim() || (productType && productType !== marketingName ? productType : null),
  ]
    .filter(Boolean)
    .join(' · ')

  return {
    marketingName,
    productType,
    storageLabel,
    colorLabel,
    skuLabel,
    specSummary,
  }
}
