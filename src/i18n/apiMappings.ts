import type { Locale } from './types'

export interface ApiMappingCopy {
  groupTitle: string
  navDevice: string
  navColor: string
  navRegion: string

  // Common UI
  searchPlaceholderDevice: string
  searchPlaceholderColor: string
  searchPlaceholderRegion: string
  allOption: string
  copyJson: string
  downloadCsv: string
  copied: string
  totalRecords: string
  showingRecords: string
  noMatches: string
  resetFilters: string
  deviceCountSuffix: string

  // Device Mapping page
  deviceTitle: string
  deviceSubtitle: string
  statDevices: string
  statColors: string
  statRegions: string
  colBdid: string
  colBoard: string
  colCpid: string
  colDeviceSku: string
  colMarketingName: string
  colSeries: string
  colMarketsCount: string
  colColorsCount: string
  seriesFilterLabel: string

  // Color Mapping page
  colorTitle: string
  colorSubtitle: string
  colorDictHeading: string
  colorTableHeading: string
  colColorCode: string
  colColor: string
  colColorAttr: string
  colorFilterLabel: string

  // Sales Model / Region Mapping page
  regionTitle: string
  regionSubtitle: string
  regionSummaryHeading: string
  regionTableHeading: string
  colHardwareModel: string
  colMarket: string
  colRegionCode: string
  regionFilterLabel: string
  noRegionCodeLabel: string
}

const zhCN: ApiMappingCopy = {
  groupTitle: '数据字典与映射表',
  navDevice: '设备映射表',
  navColor: '颜色映射表',
  navRegion: '销售型号映射表',

  searchPlaceholderDevice: '搜索 SKU、机型名称、Board、BDID 或 Series…',
  searchPlaceholderColor: '搜索机型、SKU、Color Code（如 17、#e1ccb7）、颜色名称或属性值…',
  searchPlaceholderRegion: '搜索机型、SKU、硬件型号、销售地区或地区码（如 CH/A）…',
  allOption: '全部',
  copyJson: '复制 JSON',
  downloadCsv: '导出 CSV',
  copied: '已复制',
  totalRecords: '总计',
  showingRecords: '当前筛选',
  noMatches: '没有找到匹配的映射记录，请尝试其他关键词或重置筛选条件。',
  resetFilters: '重置筛选',
  deviceCountSuffix: '款机型',

  deviceTitle: '设备映射表',
  deviceSubtitle:
    'iPhone 硬件标识（BDID / Board / CPID）与 Device SKU、市场营销名称及产品系列的标准对照关系，用于 ERP 建档与质检报告字段归一化。',
  statDevices: '支持机型记录',
  statColors: '标准颜色数',
  statRegions: '销售型号映射条数',
  colBdid: 'BDID',
  colBoard: 'Board',
  colCpid: 'CPID',
  colDeviceSku: 'Device SKU',
  colMarketingName: 'Marketing Name',
  colSeries: 'Series',
  colMarketsCount: '地区版本',
  colColorsCount: '颜色数',
  seriesFilterLabel: '系列筛选',

  colorTitle: '颜色映射表',
  colorSubtitle:
    '根据设备读取到的 Color Code（机身颜色编码）与机型 SKU 映射到具体的外观颜色及 ERP 属性值（Color Attribute Value），点击上方色卡可快速筛选对应机型。',
  colorDictHeading: '标准颜色字典（点击筛选）',
  colorTableHeading: '机型 × 颜色明细表',
  colColorCode: 'Color Code',
  colColor: 'Color',
  colColorAttr: 'Color Attribute Value',
  colorFilterLabel: '颜色筛选',

  regionTitle: '销售型号映射表',
  regionSubtitle:
    '硬件型号（Hardware Model）与销售地区（Market）及苹果销售地区码（Region Code，如 CH/A、LL/A、J/A、ZA/A）的完整映射关系。',
  regionSummaryHeading: '常用销售地区码（点击筛选）',
  regionTableHeading: '机型 × 销售地区明细表',
  colHardwareModel: 'Hardware Model',
  colMarket: 'Market',
  colRegionCode: 'Region Code',
  regionFilterLabel: '地区码筛选',
  noRegionCodeLabel: '无地区码 / 通用',
}

const zhTW: ApiMappingCopy = {
  groupTitle: '資料字典與映射表',
  navDevice: '裝置映射表',
  navColor: '顏色映射表',
  navRegion: '銷售型號映射表',

  searchPlaceholderDevice: '搜尋 SKU、機型名稱、Board、BDID 或 Series…',
  searchPlaceholderColor: '搜尋機型、SKU、Color Code（如 17、#e1ccb7）、顏色名稱或屬性值…',
  searchPlaceholderRegion: '搜尋機型、SKU、硬體型號、銷售地區或地區碼（如 CH/A）…',
  allOption: '全部',
  copyJson: '複製 JSON',
  downloadCsv: '匯出 CSV',
  copied: '已複製',
  totalRecords: '總計',
  showingRecords: '目前篩選',
  noMatches: '找不到相符的映射紀錄，請嘗試其他關鍵字或重設篩選條件。',
  resetFilters: '重設篩選',
  deviceCountSuffix: '款機型',

  deviceTitle: '裝置映射表',
  deviceSubtitle:
    'iPhone 硬體識別（BDID / Board / CPID）與 Device SKU、行銷名稱及產品系列的標準對照表，適用於 ERP 建檔與質檢報告欄位標準化。',
  statDevices: '支援機型紀錄',
  statColors: '標準顏色數',
  statRegions: '銷售型號映射筆數',
  colBdid: 'BDID',
  colBoard: 'Board',
  colCpid: 'CPID',
  colDeviceSku: 'Device SKU',
  colMarketingName: 'Marketing Name',
  colSeries: 'Series',
  colMarketsCount: '地區版本',
  colColorsCount: '顏色數',
  seriesFilterLabel: '系列篩選',

  colorTitle: '顏色映射表',
  colorSubtitle:
    '依據裝置讀取到的 Color Code（機身顏色編碼）與機型 SKU 對應至具體外觀顏色及 ERP 屬性值（Color Attribute Value），點選上方色卡即可快速篩選。',
  colorDictHeading: '標準顏色字典（點選篩選）',
  colorTableHeading: '機型 × 顏色明細表',
  colColorCode: 'Color Code',
  colColor: 'Color',
  colColorAttr: 'Color Attribute Value',
  colorFilterLabel: '顏色篩選',

  regionTitle: '銷售型號映射表',
  regionSubtitle:
    '硬體型號（Hardware Model）與銷售市場（Market）及 Apple 地區碼（Region Code，如 CH/A、LL/A、J/A、ZA/A）的完整映射關係。',
  regionSummaryHeading: '常用銷售地區碼（點選篩選）',
  regionTableHeading: '機型 × 銷售地區明細表',
  colHardwareModel: 'Hardware Model',
  colMarket: 'Market',
  colRegionCode: 'Region Code',
  regionFilterLabel: '地區碼篩選',
  noRegionCodeLabel: '無地區碼 / 通用',
}

const en: ApiMappingCopy = {
  groupTitle: 'Reference Tables',
  navDevice: 'Device Mapping',
  navColor: 'Color Mapping',
  navRegion: 'Sales Region Mapping',

  searchPlaceholderDevice: 'Search SKU, model name, Board, BDID, or Series…',
  searchPlaceholderColor: 'Search model, SKU, Color Code (e.g. 17, #e1ccb7), color name, or attribute…',
  searchPlaceholderRegion: 'Search model, SKU, hardware model, market, or region code (e.g. LL/A)…',
  allOption: 'All',
  copyJson: 'Copy JSON',
  downloadCsv: 'Export CSV',
  copied: 'Copied',
  totalRecords: 'Total',
  showingRecords: 'Showing',
  noMatches: 'No matching records found. Try another keyword or reset your filters.',
  resetFilters: 'Reset filters',
  deviceCountSuffix: 'models',

  deviceTitle: 'Device Mapping Table',
  deviceSubtitle:
    'Canonical mapping between Apple hardware identifiers (BDID, Board, CPID), Device SKU, Marketing Name, and Product Series for ERP cataloging and report normalization.',
  statDevices: 'Device Records',
  statColors: 'Standard Colors',
  statRegions: 'Region Mappings',
  colBdid: 'BDID',
  colBoard: 'Board',
  colCpid: 'CPID',
  colDeviceSku: 'Device SKU',
  colMarketingName: 'Marketing Name',
  colSeries: 'Series',
  colMarketsCount: 'Markets',
  colColorsCount: 'Colors',
  seriesFilterLabel: 'Series',

  colorTitle: 'Color Mapping Table',
  colorSubtitle:
    'Maps each device’s raw Color Code (paired with Device SKU) to its canonical finish name and ERP attribute value. Select a color chip below to filter compatible models.',
  colorDictHeading: 'Standard Color Dictionary (click to filter)',
  colorTableHeading: 'Device × Color Breakdown',
  colColorCode: 'Color Code',
  colColor: 'Color',
  colColorAttr: 'Color Attribute Value',
  colorFilterLabel: 'Color',

  regionTitle: 'Sales Model & Region Mapping',
  regionSubtitle:
    'Mapping between Apple Hardware Model codes, target Markets, and regional sales codes (such as LL/A, CH/A, J/A, and ZA/A).',
  regionSummaryHeading: 'Common Region Codes (click to filter)',
  regionTableHeading: 'Device × Sales Market Breakdown',
  colHardwareModel: 'Hardware Model',
  colMarket: 'Market',
  colRegionCode: 'Region Code',
  regionFilterLabel: 'Region Code',
  noRegionCodeLabel: 'No code / General',
}

const ja: ApiMappingCopy = {
  groupTitle: 'リファレンス辞書',
  navDevice: 'デバイス対応表',
  navColor: 'カラー対応表',
  navRegion: '販売モデル・地域対応表',

  searchPlaceholderDevice: 'SKU、機種名、Board、BDID、シリーズで検索…',
  searchPlaceholderColor: '機種名、SKU、Color Code（例: 17、#e1ccb7）、カラー名、属性値で検索…',
  searchPlaceholderRegion: '機種名、SKU、ハードウェアモデル、市場、地域コード（例: J/A）で検索…',
  allOption: 'すべて',
  copyJson: 'JSON をコピー',
  downloadCsv: 'CSV を出力',
  copied: 'コピー済み',
  totalRecords: '合計',
  showingRecords: '表示中',
  noMatches: '一致するマッピングが見つかりません。別のキーワードを試すかフィルタをリセットしてください。',
  resetFilters: 'フィルタをリセット',
  deviceCountSuffix: '機種',

  deviceTitle: 'デバイス対応表',
  deviceSubtitle:
    'Apple ハードウェア識別子（BDID / Board / CPID）と Device SKU、マーケティング名、製品シリーズの標準対応表です。ERP 登録や検品レポートの正規化に利用できます。',
  statDevices: '登録機種数',
  statColors: '標準カラー数',
  statRegions: '地域マッピング件数',
  colBdid: 'BDID',
  colBoard: 'Board',
  colCpid: 'CPID',
  colDeviceSku: 'Device SKU',
  colMarketingName: 'Marketing Name',
  colSeries: 'Series',
  colMarketsCount: '地域版',
  colColorsCount: 'カラー数',
  seriesFilterLabel: 'シリーズ',

  colorTitle: 'カラー対応表',
  colorSubtitle:
    'デバイスから取得した Color Code と機種 SKU の組み合わせから、具体的なカラー名および ERP 属性値（Color Attribute Value）へ変換する対応表です。',
  colorDictHeading: '標準カラー一覧（クリックで絞り込み）',
  colorTableHeading: '機種 × カラー詳細',
  colColorCode: 'Color Code',
  colColor: 'Color',
  colColorAttr: 'Color Attribute Value',
  colorFilterLabel: 'カラー',

  regionTitle: '販売モデル・地域対応表',
  regionSubtitle:
    'ハードウェアモデル（Hardware Model）と販売市場（Market）、Apple 地域コード（J/A、LL/A、CH/A、ZA/A など）の対応一覧です。',
  regionSummaryHeading: '主な販売地域コード（クリックで絞り込み）',
  regionTableHeading: '機種 × 販売市場詳細',
  colHardwareModel: 'Hardware Model',
  colMarket: 'Market',
  colRegionCode: 'Region Code',
  regionFilterLabel: '地域コード',
  noRegionCodeLabel: 'コードなし / 汎用',
}

const fr: ApiMappingCopy = {
  groupTitle: 'Tables de référence',
  navDevice: 'Correspondance appareils',
  navColor: 'Correspondance couleurs',
  navRegion: 'Modèles & régions de vente',

  searchPlaceholderDevice: 'Rechercher SKU, modèle, Board, BDID ou gamme…',
  searchPlaceholderColor: 'Rechercher modèle, SKU, Color Code (ex. 17), couleur ou attribut…',
  searchPlaceholderRegion: 'Rechercher modèle, SKU, modèle matériel, marché ou code région…',
  allOption: 'Tout',
  copyJson: 'Copier JSON',
  downloadCsv: 'Exporter CSV',
  copied: 'Copié',
  totalRecords: 'Total',
  showingRecords: 'Affichés',
  noMatches: 'Aucun enregistrement correspondant. Essayez un autre mot-clé ou réinitialisez les filtres.',
  resetFilters: 'Réinitialiser',
  deviceCountSuffix: 'modèles',

  deviceTitle: 'Table de correspondance des appareils',
  deviceSubtitle:
    'Correspondance standard entre les identifiants matériels Apple (BDID, Board, CPID), le Device SKU, le nom commercial et la gamme pour normaliser vos imports ERP.',
  statDevices: 'Appareils référencés',
  statColors: 'Couleurs standard',
  statRegions: 'Entrées régionales',
  colBdid: 'BDID',
  colBoard: 'Board',
  colCpid: 'CPID',
  colDeviceSku: 'Device SKU',
  colMarketingName: 'Marketing Name',
  colSeries: 'Series',
  colMarketsCount: 'Marchés',
  colColorsCount: 'Couleurs',
  seriesFilterLabel: 'Gamme',

  colorTitle: 'Table de correspondance des couleurs',
  colorSubtitle:
    'Associe le Color Code brut de chaque appareil (combiné au Device SKU) à la couleur officielle et à sa valeur d’attribut ERP. Cliquez sur une pastille pour filtrer.',
  colorDictHeading: 'Dictionnaire des couleurs (cliquer pour filtrer)',
  colorTableHeading: 'Détail appareil × couleur',
  colColorCode: 'Color Code',
  colColor: 'Color',
  colColorAttr: 'Color Attribute Value',
  colorFilterLabel: 'Couleur',

  regionTitle: 'Table des modèles et régions de vente',
  regionSubtitle:
    'Correspondance entre les modèles matériels (Hardware Model), les marchés cibles et les codes régionaux Apple (LL/A, CH/A, J/A, ZA/A).',
  regionSummaryHeading: 'Codes régionaux courants (cliquer pour filtrer)',
  regionTableHeading: 'Détail appareil × marché',
  colHardwareModel: 'Hardware Model',
  colMarket: 'Market',
  colRegionCode: 'Region Code',
  regionFilterLabel: 'Code région',
  noRegionCodeLabel: 'Sans code / Général',
}

const es: ApiMappingCopy = {
  groupTitle: 'Tablas de referencia',
  navDevice: 'Mapeo de dispositivos',
  navColor: 'Mapeo de colores',
  navRegion: 'Modelos y regiones de venta',

  searchPlaceholderDevice: 'Buscar SKU, modelo, Board, BDID o serie…',
  searchPlaceholderColor: 'Buscar modelo, SKU, Color Code (ej. 17), color o atributo…',
  searchPlaceholderRegion: 'Buscar modelo, SKU, modelo de hardware, mercado o código regional…',
  allOption: 'Todos',
  copyJson: 'Copiar JSON',
  downloadCsv: 'Exportar CSV',
  copied: 'Copiado',
  totalRecords: 'Total',
  showingRecords: 'Mostrando',
  noMatches: 'No se encontraron coincidencias. Prueba otra palabra clave o restablece los filtros.',
  resetFilters: 'Restablecer filtros',
  deviceCountSuffix: 'modelos',

  deviceTitle: 'Tabla de mapeo de dispositivos',
  deviceSubtitle:
    'Correspondencia estándar entre identificadores de hardware Apple (BDID, Board, CPID), Device SKU, nombre comercial y serie para catálogos ERP e informes.',
  statDevices: 'Dispositivos',
  statColors: 'Colores estándar',
  statRegions: 'Registros regionales',
  colBdid: 'BDID',
  colBoard: 'Board',
  colCpid: 'CPID',
  colDeviceSku: 'Device SKU',
  colMarketingName: 'Marketing Name',
  colSeries: 'Series',
  colMarketsCount: 'Mercados',
  colColorsCount: 'Colores',
  seriesFilterLabel: 'Serie',

  colorTitle: 'Tabla de mapeo de colores',
  colorSubtitle:
    'Asigna el Color Code reportado por cada dispositivo (junto con su Device SKU) al nombre de color oficial y su valor de atributo ERP. Haz clic en una muestra para filtrar.',
  colorDictHeading: 'Diccionario de colores (clic para filtrar)',
  colorTableHeading: 'Detalle dispositivo × color',
  colColorCode: 'Color Code',
  colColor: 'Color',
  colColorAttr: 'Color Attribute Value',
  colorFilterLabel: 'Color',

  regionTitle: 'Mapeo de modelos y regiones de venta',
  regionSubtitle:
    'Relación entre modelos de hardware (Hardware Model), mercados de venta y códigos regionales de Apple (LL/A, CH/A, J/A, ZA/A).',
  regionSummaryHeading: 'Códigos regionales frecuentes (clic para filtrar)',
  regionTableHeading: 'Detalle dispositivo × mercado',
  colHardwareModel: 'Hardware Model',
  colMarket: 'Market',
  colRegionCode: 'Region Code',
  regionFilterLabel: 'Código regional',
  noRegionCodeLabel: 'Sin código / General',
}

const it: ApiMappingCopy = {
  groupTitle: 'Tabelle di riferimento',
  navDevice: 'Mappatura dispositivi',
  navColor: 'Mappatura colori',
  navRegion: 'Modelli e regioni di vendita',

  searchPlaceholderDevice: 'Cerca SKU, modello, Board, BDID o serie…',
  searchPlaceholderColor: 'Cerca modello, SKU, Color Code (es. 17), colore o attributo…',
  searchPlaceholderRegion: 'Cerca modello, SKU, modello hardware, mercato o codice regione…',
  allOption: 'Tutti',
  copyJson: 'Copia JSON',
  downloadCsv: 'Esporta CSV',
  copied: 'Copiato',
  totalRecords: 'Totale',
  showingRecords: 'Visualizzati',
  noMatches: 'Nessun risultato trovato. Prova un’altra parola chiave o azzera i filtri.',
  resetFilters: 'Azzera filtri',
  deviceCountSuffix: 'modelli',

  deviceTitle: 'Tabella di mappatura dispositivi',
  deviceSubtitle:
    'Corrispondenza standard tra identificativi hardware Apple (BDID, Board, CPID), Device SKU, nome commerciale e serie per catalogazione ERP e normalizzazione report.',
  statDevices: 'Dispositivi',
  statColors: 'Colori standard',
  statRegions: 'Mappature regionali',
  colBdid: 'BDID',
  colBoard: 'Board',
  colCpid: 'CPID',
  colDeviceSku: 'Device SKU',
  colMarketingName: 'Marketing Name',
  colSeries: 'Series',
  colMarketsCount: 'Mercati',
  colColorsCount: 'Colori',
  seriesFilterLabel: 'Serie',

  colorTitle: 'Tabella di mappatura colori',
  colorSubtitle:
    'Associa il Color Code rilevato dal dispositivo (insieme al Device SKU) al nome del colore ufficiale e al valore attributo ERP. Fai clic su un colore per filtrare.',
  colorDictHeading: 'Dizionario colori standard (clicca per filtrare)',
  colorTableHeading: 'Dettaglio dispositivo × colore',
  colColorCode: 'Color Code',
  colColor: 'Color',
  colColorAttr: 'Color Attribute Value',
  colorFilterLabel: 'Colore',

  regionTitle: 'Mappatura modelli e regioni di vendita',
  regionSubtitle:
    'Corrispondenza tra modelli hardware (Hardware Model), mercati di destinazione e codici regionali Apple (LL/A, CH/A, J/A, ZA/A).',
  regionSummaryHeading: 'Codici regionali principali (clicca per filtrare)',
  regionTableHeading: 'Dettaglio dispositivo × mercato',
  colHardwareModel: 'Hardware Model',
  colMarket: 'Market',
  colRegionCode: 'Region Code',
  regionFilterLabel: 'Codice regione',
  noRegionCodeLabel: 'Senza codice / Generale',
}

export const apiMappingCopy: Record<Locale, ApiMappingCopy> = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  en,
  ja,
  fr,
  es,
  it,
}

const MARKET_TRANSLATIONS: Record<string, Partial<Record<Locale, string>>> = {
  美国: {
    'zh-TW': '美國',
    en: 'United States',
    ja: 'アメリカ',
    fr: 'États-Unis',
    es: 'Estados Unidos',
    it: 'Stati Uniti',
  },
  中国大陆: {
    'zh-TW': '中國大陸',
    en: 'Mainland China',
    ja: '中国本土',
    fr: 'Chine continentale',
    es: 'China continental',
    it: 'Cina continentale',
  },
  日本: {
    'zh-TW': '日本',
    en: 'Japan',
    ja: '日本',
    fr: 'Japon',
    es: 'Japón',
    it: 'Giappone',
  },
  香港: {
    'zh-TW': '香港',
    en: 'Hong Kong',
    ja: '香港',
    fr: 'Hong Kong',
    es: 'Hong Kong',
    it: 'Hong Kong',
  },
  中国移动: {
    'zh-TW': '中國移動',
    en: 'China Mobile',
    ja: 'チャイナモバイル',
    fr: 'China Mobile',
    es: 'China Mobile',
    it: 'China Mobile',
  },
  其他国家和地区: {
    'zh-TW': '其他國家和地區',
    en: 'Other countries & regions',
    ja: 'その他の国・地域',
    fr: 'Autres pays et régions',
    es: 'Otros países y regiones',
    it: 'Altri paesi e regioni',
  },
  '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯': {
    'zh-TW': '亞美尼亞、白俄羅斯、哈薩克、吉爾吉斯、俄羅斯',
    en: 'Armenia, Belarus, Kazakhstan, Kyrgyzstan, Russia',
    ja: 'アルメニア・ベラルーシ・カザフスタン・キルギス・ロシア',
    fr: 'Arménie, Biélorussie, Kazakhstan, Kirghizistan, Russie',
    es: 'Armenia, Bielorrusia, Kazajistán, Kirguistán, Rusia',
    it: 'Armenia, Bielorussia, Kazakistan, Kirghizistan, Russia',
  },
  '加拿大, 墨西哥, 部分中东国家': {
    'zh-TW': '加拿大、墨西哥、部分中東國家',
    en: 'Canada, Mexico, selected Middle East countries',
    ja: 'カナダ・メキシコ・一部の中東諸国',
    fr: 'Canada, Mexique, certains pays du Moyen-Orient',
    es: 'Canadá, México y países seleccionados de Oriente Medio',
    it: 'Canada, Messico e alcuni paesi del Medio Oriente',
  },
  'CDMA, 中国电信': {
    'zh-TW': 'CDMA, 中國電信',
    en: 'CDMA, China Telecom',
    ja: 'CDMA / チャイナテレコム',
    fr: 'CDMA, China Telecom',
    es: 'CDMA, China Telecom',
    it: 'CDMA, China Telecom',
  },
  'LTE, 中国移动': {
    'zh-TW': 'LTE, 中國移動',
    en: 'LTE, China Mobile',
    ja: 'LTE / チャイナモバイル',
    fr: 'LTE, China Mobile',
    es: 'LTE, China Mobile',
    it: 'LTE, China Mobile',
  },
  'GSM, 中国联通': {
    'zh-TW': 'GSM, 中國聯通',
    en: 'GSM, China Unicom',
    ja: 'GSM / チャイナユニコム',
    fr: 'GSM, China Unicom',
    es: 'GSM, China Unicom',
    it: 'GSM, China Unicom',
  },
}

export function localizeMarket(market: string, locale: Locale): string {
  if (!market) return '—'
  if (locale === 'zh-CN') return market
  return MARKET_TRANSLATIONS[market]?.[locale] || market
}
