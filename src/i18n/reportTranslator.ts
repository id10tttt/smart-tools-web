import type { Locale } from './types'

type MultiLang = {
  'zh-CN': string
  'zh-TW': string
  en: string
  ja?: string
  fr?: string
  es?: string
  it?: string
}

function pick(entry: MultiLang, locale: Locale): string {
  if (locale === 'zh-CN') return entry['zh-CN']
  if (locale === 'zh-TW') return entry['zh-TW']
  if (locale === 'ja' && entry.ja) return entry.ja
  if (locale === 'fr' && entry.fr) return entry.fr
  if (locale === 'es' && entry.es) return entry.es
  if (locale === 'it' && entry.it) return entry.it
  return entry.en
}

const ITEM_TITLE_ENTRIES: Array<{ aliases: string[]; labels: MultiLang }> = [
  { aliases: ['无线网络', '無線網路', 'wi-fi', 'wifi'], labels: { 'zh-CN': '无线网络', 'zh-TW': '無線網路', en: 'Wi-Fi', ja: 'Wi-Fi', fr: 'Wi-Fi', es: 'Wi-Fi', it: 'Wi-Fi' } },
  { aliases: ['蓝牙', '藍牙', 'bluetooth'], labels: { 'zh-CN': '蓝牙', 'zh-TW': '藍牙', en: 'Bluetooth', ja: 'Bluetooth', fr: 'Bluetooth', es: 'Bluetooth', it: 'Bluetooth' } },
  { aliases: ['距离感应', '距離感應', 'proximity', 'proximity sensor'], labels: { 'zh-CN': '距离感应', 'zh-TW': '距離感應', en: 'Proximity Sensor', ja: '近接センサー', fr: 'Capteur de proximité', es: 'Sensor de proximidad', it: 'Sensore di prossimità' } },
  { aliases: ['屏幕显示', '螢幕顯示', 'lcd', 'lcd display', 'display'], labels: { 'zh-CN': '屏幕显示', 'zh-TW': '螢幕顯示', en: 'LCD Display', ja: '液晶ディスプレイ', fr: 'Écran LCD', es: 'Pantalla LCD', it: 'Display LCD' } },
  { aliases: ['屏幕玻璃', '螢幕玻璃', 'screen glass', 'glass'], labels: { 'zh-CN': '屏幕玻璃', 'zh-TW': '螢幕玻璃', en: 'Screen Glass', ja: '画面ガラス', fr: 'Verre d’écran', es: 'Cristal de pantalla', it: 'Vetro schermo' } },
  { aliases: ['电源键', '電源鍵', 'power button'], labels: { 'zh-CN': '电源键', 'zh-TW': '電源鍵', en: 'Power Button', ja: '電源ボタン', fr: 'Bouton d’alimentation', es: 'Botón de encendido', it: 'Tasto accensione' } },
  { aliases: ['音量加键', '音量加鍵', 'volume up', 'volume up button'], labels: { 'zh-CN': '音量加键', 'zh-TW': '音量加鍵', en: 'Volume Up Button', ja: '音量上ボタン', fr: 'Volume +', es: 'Subir volumen', it: 'Volume +' } },
  { aliases: ['音量减键', '音量減鍵', 'volume down', 'volume down button'], labels: { 'zh-CN': '音量减键', 'zh-TW': '音量減鍵', en: 'Volume Down Button', ja: '音量下ボタン', fr: 'Volume -', es: 'Bajar volumen', it: 'Volume -' } },
  { aliases: ['操作按钮', '動作按鈕', 'action button'], labels: { 'zh-CN': '操作按钮', 'zh-TW': '動作按鈕', en: 'Action Button', ja: 'アクションボタン', fr: 'Bouton Action', es: 'Botón Acción', it: 'Tasto Azione' } },
  { aliases: ['震动', '震動', 'vibration'], labels: { 'zh-CN': '震动', 'zh-TW': '震動', en: 'Vibration', ja: 'バイブレーション', fr: 'Vibration', es: 'Vibración', it: 'Vibrazione' } },
  { aliases: ['面容识别', 'face id'], labels: { 'zh-CN': '面容识别', 'zh-TW': 'Face ID', en: 'Face ID', ja: 'Face ID', fr: 'Face ID', es: 'Face ID', it: 'Face ID' } },
  { aliases: ['前置相机', '前置相機', 'front camera'], labels: { 'zh-CN': '前置相机', 'zh-TW': '前置相機', en: 'Front Camera', ja: '前面カメラ', fr: 'Caméra avant', es: 'Cámara frontal', it: 'Fotocamera anteriore' } },
  { aliases: ['前置相机画质', '前置相機畫質', 'front camera quality'], labels: { 'zh-CN': '前置相机画质', 'zh-TW': '前置相機畫質', en: 'Front Camera Quality', ja: '前面カメラ画質', fr: 'Qualité caméra avant', es: 'Calidad cámara frontal', it: 'Qualità fotocamera anteriore' } },
  { aliases: ['后置相机', '後置相機', 'rear camera'], labels: { 'zh-CN': '后置相机', 'zh-TW': '後置相機', en: 'Rear Camera', ja: '背面カメラ', fr: 'Caméra arrière', es: 'Cámara trasera', it: 'Fotocamera posteriore' } },
  { aliases: ['后置相机画质', '後置相機畫質', 'rear camera quality'], labels: { 'zh-CN': '后置相机画质', 'zh-TW': '後置相機畫質', en: 'Rear Camera Quality', ja: '背面カメラ画質', fr: 'Qualité caméra arrière', es: 'Calidad cámara trasera', it: 'Qualità fotocamera posteriore' } },
  { aliases: ['超广角相机', '超廣角相機', 'ultra wide camera', 'ultrawide camera'], labels: { 'zh-CN': '超广角相机', 'zh-TW': '超廣角相機', en: 'Ultra Wide Camera', ja: '超広角カメラ', fr: 'Ultra grand-angle', es: 'Ultra gran angular', it: 'Ultra-grandangolo' } },
  { aliases: ['超广角相机画质', '超广角画质', '超廣角相機畫質', '超廣角畫質', 'ultra wide quality', 'ultra wide camera quality'], labels: { 'zh-CN': '超广角相机画质', 'zh-TW': '超廣角相機畫質', en: 'Ultra Wide Camera Quality', ja: '超広角カメラ画質', fr: 'Qualité ultra grand-angle', es: 'Calidad ultra gran angular', it: 'Qualità ultra-grandangolo' } },
  { aliases: ['长焦相机', '望遠相機', 'telephoto camera'], labels: { 'zh-CN': '长焦相机', 'zh-TW': '望遠相機', en: 'Telephoto Camera', ja: '望遠カメラ', fr: 'Téléobjectif', es: 'Teleobjetivo', it: 'Teleobiettivo' } },
  { aliases: ['长焦相机画质', '长焦画质', '望遠相機畫質', '望遠畫質', 'telephoto quality', 'telephoto camera quality'], labels: { 'zh-CN': '长焦相机画质', 'zh-TW': '望遠相機畫質', en: 'Telephoto Camera Quality', ja: '望遠カメラ画質', fr: 'Qualité téléobjectif', es: 'Calidad teleobjetivo', it: 'Qualità teleobiettivo' } },
  { aliases: ['前置录像', '前置錄影', 'front video'], labels: { 'zh-CN': '前置录像', 'zh-TW': '前置錄影', en: 'Front Video', ja: '前面ビデオ', fr: 'Vidéo avant', es: 'Vídeo frontal', it: 'Video anteriore' } },
  { aliases: ['后置录像', '後置錄影', 'rear video'], labels: { 'zh-CN': '后置录像', 'zh-TW': '後置錄影', en: 'Rear Video', ja: '背面ビデオ', fr: 'Vidéo arrière', es: 'Vídeo trasero', it: 'Video posteriore' } },
  { aliases: ['闪光灯', '閃光燈', 'flashlight'], labels: { 'zh-CN': '闪光灯', 'zh-TW': '閃光燈', en: 'Flashlight', ja: 'フラッシュライト', fr: 'Lampe torche', es: 'Linterna', it: 'Torcia' } },
  { aliases: ['扬声器', '揚聲器', 'speaker'], labels: { 'zh-CN': '扬声器', 'zh-TW': '揚聲器', en: 'Speaker', ja: 'スピーカー', fr: 'Haut-parleur', es: 'Altavoz', it: 'Altoparlante' } },
  { aliases: ['扬声器音质', '揚聲器音質', 'speaker quality', 'loudspeaker quality'], labels: { 'zh-CN': '扬声器音质', 'zh-TW': '揚聲器音質', en: 'Speaker Quality', ja: 'スピーカー音質', fr: 'Qualité haut-parleur', es: 'Calidad altavoz', it: 'Qualità altoparlante' } },
  { aliases: ['听筒', '聽筒', 'earpiece'], labels: { 'zh-CN': '听筒', 'zh-TW': '聽筒', en: 'Earpiece', ja: '受話口', fr: 'Écouteur', es: 'Auricular', it: 'Capsula auricolare' } },
  { aliases: ['听筒音质', '聽筒音質', 'earpiece quality'], labels: { 'zh-CN': '听筒音质', 'zh-TW': '聽筒音質', en: 'Earpiece Quality', ja: '受話口音質', fr: 'Qualité écouteur', es: 'Calidad auricular', it: 'Qualità capsula' } },
  { aliases: ['底部麦克风音质', '底部麥克風音質', 'bottom mic quality'], labels: { 'zh-CN': '底部麦克风音质', 'zh-TW': '底部麥克風音質', en: 'Bottom Mic Quality', ja: '底面マイク音質', fr: 'Micro inférieur', es: 'Micrófono inferior', it: 'Microfono inferiore' } },
  { aliases: ['后置麦克风音质', '後置麥克風音質', 'rear mic quality'], labels: { 'zh-CN': '后置麦克风音质', 'zh-TW': '後置麥克風音質', en: 'Rear Mic Quality', ja: '背面マイク音質', fr: 'Micro arrière', es: 'Micrófono trasero', it: 'Microfono posteriore' } },
  { aliases: ['前置麦克风音质', '前置麥克風音質', 'front mic quality'], labels: { 'zh-CN': '前置麦克风音质', 'zh-TW': '前置麥克風音質', en: 'Front Mic Quality', ja: '前面マイク音質', fr: 'Micro avant', es: 'Micrófono frontal', it: 'Microfono anteriore' } },
  { aliases: ['触屏', '觸控螢幕', '觸屏', 'touchscreen'], labels: { 'zh-CN': '触屏', 'zh-TW': '觸控螢幕', en: 'Touchscreen', ja: 'タッチパネル', fr: 'Écran tactile', es: 'Pantalla táctil', it: 'Touchscreen' } },
  { aliases: ['加速度计', '加速度計', 'accelerometer'], labels: { 'zh-CN': '加速度计', 'zh-TW': '加速度計', en: 'Accelerometer', ja: '加速度計', fr: 'Accéléromètre', es: 'Acelerómetro', it: 'Accelerometro' } },
  { aliases: ['陀螺仪', '陀螺儀', 'gyroscope'], labels: { 'zh-CN': '陀螺仪', 'zh-TW': '陀螺儀', en: 'Gyroscope', ja: 'ジャイロスコープ', fr: 'Gyroscope', es: 'Giroscopio', it: 'Giroscopio' } },
  { aliases: ['屏幕旋转', '螢幕旋轉', 'screen rotation', 'rotation'], labels: { 'zh-CN': '屏幕旋转', 'zh-TW': '螢幕旋轉', en: 'Screen Rotation', ja: '画面回転', fr: 'Rotation d’écran', es: 'Rotación de pantalla', it: 'Rotazione schermo' } },
  { aliases: ['指南针', '指南針', 'compass'], labels: { 'zh-CN': '指南针', 'zh-TW': '指南針', en: 'Compass', ja: 'コンパス', fr: 'Boussole', es: 'Brújula', it: 'Bussola' } },
  { aliases: ['sim 识别', 'sim 識別', 'sim reader', 'connectivity test'], labels: { 'zh-CN': 'SIM 识别', 'zh-TW': 'SIM 識別', en: 'SIM Reader', ja: 'SIM 認識', fr: 'Lecteur SIM', es: 'Lector SIM', it: 'Lettore SIM' } },
  { aliases: ['网络连接', '網路連線', 'network'], labels: { 'zh-CN': '网络连接', 'zh-TW': '網路連線', en: 'Cellular Network', ja: 'モバイル通信', fr: 'Réseau cellulaire', es: 'Red móvil', it: 'Rete cellulare' } },
  { aliases: ['sim 移除', 'sim remove'], labels: { 'zh-CN': 'SIM 移除', 'zh-TW': 'SIM 移除', en: 'SIM Remove', ja: 'SIM 取出', fr: 'Retrait SIM', es: 'Retirar SIM', it: 'Rimozione SIM' } },
  { aliases: ['nfc 检测', 'nfc 檢測', 'nfc', 'nfc test'], labels: { 'zh-CN': 'NFC 检测', 'zh-TW': 'NFC 檢測', en: 'NFC', ja: 'NFC', fr: 'NFC', es: 'NFC', it: 'NFC' } },
  { aliases: ['屏幕', '螢幕', '屏幕外观', '螢幕外觀', 'screen', 'screen appearance'], labels: { 'zh-CN': '屏幕', 'zh-TW': '螢幕', en: 'Screen', ja: '画面外観', fr: 'Écran', es: 'Pantalla', it: 'Schermo' } },
  { aliases: ['边框与背板', '邊框與背板', 'frame and back', 'frame & back'], labels: { 'zh-CN': '边框与背板', 'zh-TW': '邊框與背板', en: 'Frame & Back', ja: 'フレームと背面', fr: 'Châssis et dos', es: 'Marco y trasera', it: 'Scocca e retro' } },
  { aliases: ['镜头', '鏡頭', '镜头外观', '鏡頭外觀', 'camera lenses', 'lenses'], labels: { 'zh-CN': '镜头', 'zh-TW': '鏡頭', en: 'Camera Lenses', ja: 'カメラレンズ', fr: 'Lentilles caméra', es: 'Lentes de cámara', it: 'Lenti fotocamera' } },
  { aliases: ['接口与按键', '連接埠與按鍵', 'ports and buttons', 'ports & controls'], labels: { 'zh-CN': '接口与按键', 'zh-TW': '連接埠與按鍵', en: 'Ports & Buttons', ja: 'ポートとボタン', fr: 'Ports et boutons', es: 'Puertos y botones', it: 'Porte e tasti' } },
  { aliases: ['电池', '電池', '电池核查', '電池核查', 'battery'], labels: { 'zh-CN': '电池', 'zh-TW': '電池', en: 'Battery', ja: 'バッテリー', fr: 'Batterie', es: 'Batería', it: 'Batteria' } },
  { aliases: ['外观等级', '外觀等級', 'appearance grade'], labels: { 'zh-CN': '外观等级', 'zh-TW': '外觀等級', en: 'Appearance Grade', ja: '外観グレード', fr: 'Grade esthétique', es: 'Grado estético', it: 'Grado estetico' } },
]

const EXACT_DETAIL_ENTRIES: Array<{ aliases: string[]; labels: MultiLang }> = [
  { aliases: ['未配置检测', '未設定檢測'], labels: { 'zh-CN': '未配置检测', 'zh-TW': '未設定檢測', en: 'Not configured in plan', ja: '検査プラン未設定', fr: 'Non configuré dans le plan', es: 'No configurado en el plan', it: 'Non configurato nel piano' } },
  { aliases: ['不支持', '不支援'], labels: { 'zh-CN': '不支持', 'zh-TW': '不支援', en: 'Not supported on this model', ja: 'この機種は非対応', fr: 'Non pris en charge', es: 'No compatible', it: 'Non supportato' } },
  { aliases: ['实际录音回放；人工确认音质正常', '实际录音回放;人工确认音质正常'], labels: { 'zh-CN': '实际录音回放；人工确认音质正常', 'zh-TW': '實際錄音回放；人工確認音質正常', en: 'Audio recorded and replayed; quality confirmed manually', ja: '録音再生済み・音質を目視/聴取確認済み' } },
  { aliases: ['实际播放；人工确认音质正常', '实际播放;人工确认音质正常'], labels: { 'zh-CN': '实际播放；人工确认音质正常', 'zh-TW': '實際播放；人工確認音質正常', en: 'Audio played; sound quality confirmed manually', ja: 'テスト音再生済み・音質確認済み' } },
  { aliases: ['人工确认正常'], labels: { 'zh-CN': '人工确认正常', 'zh-TW': '人工確認正常', en: 'Confirmed manually' } },
  { aliases: ['人工确认音质正常'], labels: { 'zh-CN': '人工确认音质正常', 'zh-TW': '人工確認音質正常', en: 'Audio quality confirmed manually' } },
  { aliases: ['人工确认画质正常'], labels: { 'zh-CN': '人工确认画质正常', 'zh-TW': '人工確認畫質正常', en: 'Image quality confirmed manually' } },
  { aliases: ['外壳明显磕碰/掉漆', '明显磕碰掉漆'], labels: { 'zh-CN': '外壳明显磕碰/掉漆', 'zh-TW': '外殼明顯磕碰／掉漆', en: 'Visible dents / chipped paint on housing', ja: '外装に目立つ打痕・塗装剥がれ' } },
  { aliases: ['边框划痕'], labels: { 'zh-CN': '边框划痕', 'zh-TW': '邊框刮痕', en: 'Frame scratches' } },
  { aliases: ['后盖翘起'], labels: { 'zh-CN': '后盖翘起', 'zh-TW': '後蓋翹起', en: 'Lifted back glass' } },
  { aliases: ['喷漆', '喷机身'], labels: { 'zh-CN': '喷漆', 'zh-TW': '噴漆', en: 'Repainted housing' } },
  { aliases: ['换壳'], labels: { 'zh-CN': '换壳', 'zh-TW': '換殼', en: 'Replaced housing' } },
  { aliases: ['镜头圈补漆', '喷镜圈'], labels: { 'zh-CN': '镜头圈补漆', 'zh-TW': '鏡頭圈補漆', en: 'Repainted camera ring' } },
  { aliases: ['镜头刮花'], labels: { 'zh-CN': '镜头刮花', 'zh-TW': '鏡頭刮花', en: 'Scratched camera lens' } },
  { aliases: ['盖板破损'], labels: { 'zh-CN': '盖板破损', 'zh-TW': '蓋板破損', en: 'Cracked cover glass' } },
  { aliases: ['抛光痕', '打磨'], labels: { 'zh-CN': '抛光痕', 'zh-TW': '拋光痕', en: 'Screen polishing marks' } },
  { aliases: ['顶屏/鼓包', '顶屏'], labels: { 'zh-CN': '顶屏/鼓包', 'zh-TW': '頂屏／鼓包', en: 'Screen bulging / pressure spot' } },
  { aliases: ['翘屏'], labels: { 'zh-CN': '翘屏', 'zh-TW': '翹屏', en: 'Lifted display' } },
  { aliases: ['充电口磨损'], labels: { 'zh-CN': '充电口磨损', 'zh-TW': '充電口磨損', en: 'Charging port wear' } },
  { aliases: ['防尘网破损'], labels: { 'zh-CN': '防尘网破损', 'zh-TW': '防塵網破損', en: 'Damaged speaker/mic mesh' } },
  { aliases: ['不充电'], labels: { 'zh-CN': '不充电', 'zh-TW': '不充電', en: 'Not charging' } },
  { aliases: ['无线充异常'], labels: { 'zh-CN': '无线充异常', 'zh-TW': '無線充異常', en: 'Wireless charging fault' } },
  { aliases: ['电池鼓包', '鼓包'], labels: { 'zh-CN': '电池鼓包', 'zh-TW': '電池鼓包', en: 'Swollen battery' } },
  { aliases: ['掉电发热'], labels: { 'zh-CN': '掉电发热', 'zh-TW': '掉電發熱', en: 'Rapid battery drain / overheating' } },
  { aliases: ['异常重启'], labels: { 'zh-CN': '异常重启', 'zh-TW': '異常重啟', en: 'Unexpected reboots' } },
]

const TITLE_LOOKUP = new Map<string, MultiLang>()
for (const entry of ITEM_TITLE_ENTRIES) {
  for (const alias of entry.aliases) {
    TITLE_LOOKUP.set(alias.toLowerCase(), entry.labels)
  }
}

const DETAIL_LOOKUP = new Map<string, MultiLang>()
for (const entry of EXACT_DETAIL_ENTRIES) {
  for (const alias of entry.aliases) {
    DETAIL_LOOKUP.set(alias.toLowerCase(), entry.labels)
  }
}

export function translateReportItemTitle(rawTitle: string, locale: Locale): string {
  const key = rawTitle.trim().toLowerCase()
  const match = TITLE_LOOKUP.get(key)
  return match ? pick(match, locale) : rawTitle
}

function translateSinglePhrase(raw: string, locale: Locale): string {
  const trimmed = raw.trim()
  if (!trimmed) return trimmed

  const exact = DETAIL_LOOKUP.get(trimmed.toLowerCase())
  if (exact) return pick(exact, locale)

  // Pattern: "等级: A2" / "等级：A2"
  const gradeMatch = trimmed.match(/^(?:等级|等級|Grade)\s*[:：]\s*(.+)$/i)
  if (gradeMatch) {
    const val = gradeMatch[1].trim()
    if (locale === 'zh-CN') return `等级：${val}`
    if (locale === 'zh-TW') return `等級：${val}`
    if (locale === 'ja') return `グレード: ${val}`
    return `Grade: ${val}`
  }

  // Pattern: "传感器实际采样 249 次；触及 3 个不同边缘"
  const sensorEdgeMatch = trimmed.match(
    /^传感器实际采样\s*(\d+)\s*次[；;]\s*触及\s*(\d+)\s*个不同边缘$/
  )
  if (sensorEdgeMatch) {
    const [, samples, edges] = sensorEdgeMatch
    if (locale === 'zh-CN') return trimmed
    if (locale === 'zh-TW') return `感測器實際取樣 ${samples} 次；觸及 ${edges} 個不同邊緣`
    if (locale === 'ja') return `センサー計測 ${samples} 回・${edges} 辺に到達`
    return `Sensor sampled ${samples} times; touched ${edges} distinct edges`
  }

  // Pattern: "传感器实际采样 120 次"
  const sensorOnlyMatch = trimmed.match(/^传感器实际采样\s*(\d+)\s*次$/)
  if (sensorOnlyMatch) {
    const [, samples] = sensorOnlyMatch
    if (locale === 'zh-CN') return trimmed
    if (locale === 'zh-TW') return `感測器實際取樣 ${samples} 次`
    if (locale === 'ja') return `センサー計測 ${samples} 回`
    return `Sensor sampled ${samples} times`
  }

  return trimmed
}

export function translateReportDetail(rawDetail: string, locale: Locale): string {
  const trimmed = rawDetail.trim()
  if (!trimmed) return trimmed

  // Try exact full-string match first
  const direct = translateSinglePhrase(trimmed, locale)
  if (direct !== trimmed) return direct

  // Otherwise split compound notes on semicolons and translate each segment
  if (/[；;]/.test(trimmed)) {
    const sep = locale === 'zh-CN' || locale === 'zh-TW' ? '；' : '; '
    return trimmed
      .split(/[；;]/)
      .map((part) => translateSinglePhrase(part, locale))
      .filter(Boolean)
      .join(sep)
  }

  return trimmed
}
