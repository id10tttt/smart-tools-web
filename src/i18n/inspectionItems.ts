import type { Locale } from './types'

export interface InspectionItemEntry {
  key: string
  index: number
  label: {
    'zh-CN': string
    'zh-TW': string
    en: string
  }
  chapterId: string
}

export interface InspectionCategoryGroup {
  id: string
  title: {
    'zh-CN': string
    'zh-TW': string
    en: string
  }
  chapterId: string
  items: InspectionItemEntry[]
}

export const INSPECTION_CATALOG_COPY: Record<
  Locale,
  {
    eyebrow: string
    title: string
    subtitle: string
    itemUnit: string
    clickHint: string
  }
> = {
  'zh-CN': {
    eyebrow: '43 项完整检测清单',
    title: '37 项硬件检测 + 6 项外观与定级',
    subtitle: '点击任意检测项，直达使用手册中对应的操作步骤与判定标准。',
    itemUnit: '项',
    clickHint: '点击查看手册明细',
  },
  'zh-TW': {
    eyebrow: '43 項完整檢測清單',
    title: '37 項硬體檢測 + 6 項外觀與定級',
    subtitle: '點擊任意檢測項，直達使用手冊中對應的操作步驟與判定標準。',
    itemUnit: '項',
    clickHint: '點擊查看手冊明細',
  },
  en: {
    eyebrow: 'COMPLETE 43-ITEM CHECKLIST',
    title: '37 Hardware Diagnostics + 6 Cosmetic & Grading Checks',
    subtitle: 'Click any item below to jump straight to its pass/fail criteria in the iOS manual.',
    itemUnit: 'items',
    clickHint: 'Click to view manual details',
  },
  ja: {
    eyebrow: 'COMPLETE 43-ITEM CHECKLIST',
    title: '37 Hardware Diagnostics + 6 Cosmetic & Grading Checks',
    subtitle: 'Click any item below to jump straight to its pass/fail criteria in the iOS manual.',
    itemUnit: 'items',
    clickHint: 'Click to view manual details',
  },
  fr: {
    eyebrow: 'COMPLETE 43-ITEM CHECKLIST',
    title: '37 Hardware Diagnostics + 6 Cosmetic & Grading Checks',
    subtitle: 'Click any item below to jump straight to its pass/fail criteria in the iOS manual.',
    itemUnit: 'items',
    clickHint: 'Click to view manual details',
  },
  es: {
    eyebrow: 'COMPLETE 43-ITEM CHECKLIST',
    title: '37 Hardware Diagnostics + 6 Cosmetic & Grading Checks',
    subtitle: 'Click any item below to jump straight to its pass/fail criteria in the iOS manual.',
    itemUnit: 'items',
    clickHint: 'Click to view manual details',
  },
  it: {
    eyebrow: 'COMPLETE 43-ITEM CHECKLIST',
    title: '37 Hardware Diagnostics + 6 Cosmetic & Grading Checks',
    subtitle: 'Click any item below to jump straight to its pass/fail criteria in the iOS manual.',
    itemUnit: 'items',
    clickHint: 'Click to view manual details',
  },
}

export const INSPECTION_43_GROUPS: InspectionCategoryGroup[] = [
  {
    id: 'connectivity',
    title: {
      'zh-CN': '网络、SIM 与 NFC',
      'zh-TW': '網路、SIM 與 NFC',
      en: 'Network, SIM & NFC',
    },
    chapterId: 'ios-tests-connectivity',
    items: [
      { key: 'wifi', index: 1, label: { 'zh-CN': '无线网络', 'zh-TW': '無線網路', en: 'Wi-Fi' }, chapterId: 'ios-tests-connectivity' },
      { key: 'bluetooth', index: 2, label: { 'zh-CN': '蓝牙', 'zh-TW': '藍牙', en: 'Bluetooth' }, chapterId: 'ios-tests-connectivity' },
      { key: 'sim_reader', index: 3, label: { 'zh-CN': 'SIM 识别与网络', 'zh-TW': 'SIM 識別與網路', en: 'SIM Reader & Network' }, chapterId: 'ios-tests-connectivity' },
      { key: 'sim_remove', index: 4, label: { 'zh-CN': 'SIM 移除', 'zh-TW': 'SIM 移除', en: 'SIM Remove' }, chapterId: 'ios-tests-connectivity' },
      { key: 'nfc', index: 5, label: { 'zh-CN': 'NFC 检测', 'zh-TW': 'NFC 檢測', en: 'NFC' }, chapterId: 'ios-tests-connectivity' },
    ],
  },
  {
    id: 'display',
    title: {
      'zh-CN': '屏幕与触控',
      'zh-TW': '螢幕與觸控',
      en: 'Display & Touch',
    },
    chapterId: 'ios-tests-display',
    items: [
      { key: 'lcd', index: 6, label: { 'zh-CN': '屏幕显示', 'zh-TW': '螢幕顯示', en: 'LCD Display' }, chapterId: 'ios-tests-display' },
      { key: 'glass', index: 7, label: { 'zh-CN': '屏幕玻璃', 'zh-TW': '螢幕玻璃', en: 'Screen Glass' }, chapterId: 'ios-tests-display' },
      { key: 'touchscreen', index: 8, label: { 'zh-CN': '触屏', 'zh-TW': '觸控螢幕', en: 'Touchscreen' }, chapterId: 'ios-tests-display' },
    ],
  },
  {
    id: 'buttons',
    title: {
      'zh-CN': '按键、震动与闪光灯',
      'zh-TW': '按鍵、震動與閃光燈',
      en: 'Buttons, Haptics & Flash',
    },
    chapterId: 'ios-tests-buttons',
    items: [
      { key: 'power_button', index: 9, label: { 'zh-CN': '电源键', 'zh-TW': '電源鍵', en: 'Power Button' }, chapterId: 'ios-tests-buttons' },
      { key: 'volume_up', index: 10, label: { 'zh-CN': '音量加键', 'zh-TW': '音量加鍵', en: 'Volume Up' }, chapterId: 'ios-tests-buttons' },
      { key: 'volume_down', index: 11, label: { 'zh-CN': '音量减键', 'zh-TW': '音量減鍵', en: 'Volume Down' }, chapterId: 'ios-tests-buttons' },
      { key: 'action_button', index: 12, label: { 'zh-CN': '操作按钮', 'zh-TW': '動作按鈕', en: 'Action Button' }, chapterId: 'ios-tests-buttons' },
      { key: 'vibration', index: 13, label: { 'zh-CN': '震动', 'zh-TW': '震動', en: 'Vibration' }, chapterId: 'ios-tests-buttons' },
      { key: 'flashlight', index: 14, label: { 'zh-CN': '闪光灯', 'zh-TW': '閃光燈', en: 'Flashlight' }, chapterId: 'ios-tests-buttons' },
    ],
  },
  {
    id: 'sensors',
    title: {
      'zh-CN': '面容与传感器',
      'zh-TW': '面容與感測器',
      en: 'Biometrics & Sensors',
    },
    chapterId: 'ios-tests-sensors',
    items: [
      { key: 'face_id', index: 15, label: { 'zh-CN': '面容识别', 'zh-TW': 'Face ID', en: 'Face ID' }, chapterId: 'ios-tests-sensors' },
      { key: 'proximity', index: 16, label: { 'zh-CN': '距离感应', 'zh-TW': '距離感應', en: 'Proximity Sensor' }, chapterId: 'ios-tests-sensors' },
      { key: 'accelerometer', index: 17, label: { 'zh-CN': '加速度计', 'zh-TW': '加速度計', en: 'Accelerometer' }, chapterId: 'ios-tests-sensors' },
      { key: 'gyroscope', index: 18, label: { 'zh-CN': '陀螺仪', 'zh-TW': '陀螺儀', en: 'Gyroscope' }, chapterId: 'ios-tests-sensors' },
      { key: 'rotation', index: 19, label: { 'zh-CN': '屏幕旋转', 'zh-TW': '螢幕旋轉', en: 'Screen Rotation' }, chapterId: 'ios-tests-sensors' },
      { key: 'compass', index: 20, label: { 'zh-CN': '指南针', 'zh-TW': '指南針', en: 'Compass' }, chapterId: 'ios-tests-sensors' },
    ],
  },
  {
    id: 'audio',
    title: {
      'zh-CN': '音频与三麦克风',
      'zh-TW': '音訊與三麥克風',
      en: 'Audio & 3 Microphones',
    },
    chapterId: 'ios-tests-audio',
    items: [
      { key: 'speaker', index: 21, label: { 'zh-CN': '扬声器', 'zh-TW': '揚聲器', en: 'Speaker' }, chapterId: 'ios-tests-audio' },
      { key: 'loudspeaker_quality', index: 22, label: { 'zh-CN': '扬声器音质', 'zh-TW': '揚聲器音質', en: 'Speaker Quality' }, chapterId: 'ios-tests-audio' },
      { key: 'earpiece', index: 23, label: { 'zh-CN': '听筒', 'zh-TW': '聽筒', en: 'Earpiece' }, chapterId: 'ios-tests-audio' },
      { key: 'earpiece_quality', index: 24, label: { 'zh-CN': '听筒音质', 'zh-TW': '聽筒音質', en: 'Earpiece Quality' }, chapterId: 'ios-tests-audio' },
      { key: 'bottom_mic_quality', index: 25, label: { 'zh-CN': '底部麦克风音质', 'zh-TW': '底部麥克風音質', en: 'Bottom Mic Quality' }, chapterId: 'ios-tests-audio' },
      { key: 'rear_mic_quality', index: 26, label: { 'zh-CN': '后置麦克风音质', 'zh-TW': '後置麥克風音質', en: 'Rear Mic Quality' }, chapterId: 'ios-tests-audio' },
      { key: 'front_mic_quality', index: 27, label: { 'zh-CN': '前置麦克风音质', 'zh-TW': '前置麥克風音質', en: 'Front Mic Quality' }, chapterId: 'ios-tests-audio' },
    ],
  },
  {
    id: 'cameras',
    title: {
      'zh-CN': '摄像头',
      'zh-TW': '鏡頭',
      en: 'Cameras',
    },
    chapterId: 'ios-tests-camera',
    items: [
      { key: 'front_camera', index: 28, label: { 'zh-CN': '前置相机', 'zh-TW': '前置相機', en: 'Front Camera' }, chapterId: 'ios-tests-camera' },
      { key: 'front_quality', index: 29, label: { 'zh-CN': '前置相机画质', 'zh-TW': '前置相機畫質', en: 'Front Camera Quality' }, chapterId: 'ios-tests-camera' },
      { key: 'rear_camera', index: 30, label: { 'zh-CN': '后置相机', 'zh-TW': '後置相機', en: 'Rear Camera' }, chapterId: 'ios-tests-camera' },
      { key: 'rear_quality', index: 31, label: { 'zh-CN': '后置相机画质', 'zh-TW': '後置相機畫質', en: 'Rear Camera Quality' }, chapterId: 'ios-tests-camera' },
      { key: 'ultra_wide_camera', index: 32, label: { 'zh-CN': '超广角相机', 'zh-TW': '超廣角相機', en: 'Ultra Wide Camera' }, chapterId: 'ios-tests-camera' },
      { key: 'ultra_wide_quality', index: 33, label: { 'zh-CN': '超广角画质', 'zh-TW': '超廣角畫質', en: 'Ultra Wide Quality' }, chapterId: 'ios-tests-camera' },
      { key: 'telephoto_camera', index: 34, label: { 'zh-CN': '长焦相机', 'zh-TW': '望遠相機', en: 'Telephoto Camera' }, chapterId: 'ios-tests-camera' },
      { key: 'telephoto_quality', index: 35, label: { 'zh-CN': '长焦画质', 'zh-TW': '望遠畫質', en: 'Telephoto Quality' }, chapterId: 'ios-tests-camera' },
      { key: 'front_video', index: 36, label: { 'zh-CN': '前置录像', 'zh-TW': '前置錄影', en: 'Front Video' }, chapterId: 'ios-tests-camera' },
      { key: 'rear_video', index: 37, label: { 'zh-CN': '后置录像', 'zh-TW': '後置錄影', en: 'Rear Video' }, chapterId: 'ios-tests-camera' },
    ],
  },
  {
    id: 'appearance',
    title: {
      'zh-CN': '外观、电池与定级',
      'zh-TW': '外觀、電池與定級',
      en: 'Cosmetic, Battery & Grade',
    },
    chapterId: 'ios-appearance',
    items: [
      { key: 'appearance_screen', index: 38, label: { 'zh-CN': '屏幕外观', 'zh-TW': '螢幕外觀', en: 'Screen Appearance' }, chapterId: 'ios-appearance-screen' },
      { key: 'appearance_frame', index: 39, label: { 'zh-CN': '边框与背板', 'zh-TW': '邊框與背板', en: 'Frame & Back' }, chapterId: 'ios-appearance-frame' },
      { key: 'appearance_camera', index: 40, label: { 'zh-CN': '镜头外观', 'zh-TW': '鏡頭外觀', en: 'Camera Lenses' }, chapterId: 'ios-appearance-lenses' },
      { key: 'appearance_controls', index: 41, label: { 'zh-CN': '接口与按键', 'zh-TW': '連接埠與按鍵', en: 'Ports & Controls' }, chapterId: 'ios-appearance-ports' },
      { key: 'appearance_battery', index: 42, label: { 'zh-CN': '电池核查', 'zh-TW': '電池核查', en: 'Battery' }, chapterId: 'ios-appearance-battery' },
      { key: 'appearance_grade', index: 43, label: { 'zh-CN': '外观等级', 'zh-TW': '外觀等級', en: 'Appearance Grade' }, chapterId: 'ios-appearance-grade' },
    ],
  },
]

export function pickInspectionLabel(
  labels: { 'zh-CN': string; 'zh-TW': string; en: string },
  locale: Locale
): string {
  if (locale === 'zh-CN') return labels['zh-CN']
  if (locale === 'zh-TW') return labels['zh-TW']
  return labels.en
}
