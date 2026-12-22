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
  { aliases: ['nfc 检测', 'nfc检测', 'nfc 檢測', 'nfc檢測', 'nfc', 'nfc test'], labels: { 'zh-CN': 'NFC 检测', 'zh-TW': 'NFC 檢測', en: 'NFC', ja: 'NFC', fr: 'NFC', es: 'NFC', it: 'NFC' } },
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
  { aliases: ['电池低于要求', '電池低於要求'], labels: { 'zh-CN': '电池低于要求', 'zh-TW': '電池低於要求', en: 'Battery health below threshold', ja: 'バッテリー最大容量が基準未満', fr: 'Batterie sous le seuil requis', es: 'Batería por debajo del mínimo', it: 'Batteria sotto la soglia richiesta' } },
  { aliases: ['人工确认', '人工確認'], labels: { 'zh-CN': '人工确认', 'zh-TW': '人工確認', en: 'Confirmed manually', ja: '目視確認済み', fr: 'Confirmé manuellement', es: 'Confirmado manualmente', it: 'Confermato manualmente' } },
  { aliases: ['已识别 nfc 标签', '已識別 nfc 標籤'], labels: { 'zh-CN': '已识别 NFC 标签', 'zh-TW': '已識別 NFC 標籤', en: 'NFC tag detected', ja: 'NFC タグを検出済み', fr: 'Étiquette NFC détectée', es: 'Etiqueta NFC detectada', it: 'Tag NFC rilevato' } },
  { aliases: ['内置输出路由确认；测试音频完整播放', '内置输出路由确认;测试音频完整播放'], labels: { 'zh-CN': '内置输出路由确认；测试音频完整播放', 'zh-TW': '內建輸出路由確認；測試音訊完整播放', en: 'Built-in output verified; test audio played in full', ja: '内蔵出力を確認・テスト音声を最後まで再生', fr: 'Sortie interne vérifiée ; audio de test lu en entier', es: 'Salida integrada verificada; audio de prueba reproducido completo', it: 'Uscita integrata verificata; audio di test riprodotto interamente' } },
  { aliases: ['已录制并回放超过1秒；人工确认录像', '已录制并回放超过1秒;人工确认录像'], labels: { 'zh-CN': '已录制并回放超过1秒；人工确认录像', 'zh-TW': '已錄製並回放超過 1 秒；人工確認錄影', en: 'Recorded and replayed >1s; video confirmed manually', ja: '1 秒以上録画再生済み・映像を目視確認済み', fr: 'Vidéo enregistrée et relue (>1 s) ; confirmée manuellement', es: 'Video grabado y reproducido (>1 s); confirmado manualmente', it: 'Video registrato e riprodotto (>1 s); confermato manualmente' } },
  { aliases: ['人工确认 sim 识别或通话连接', '人工確認 sim 識別或通話連線'], labels: { 'zh-CN': '人工确认 SIM 识别或通话连接', 'zh-TW': '人工確認 SIM 識別或通話連線', en: 'SIM detection or call connection confirmed manually', ja: 'SIM 認識または通話接続を確認済み', fr: 'Détection SIM ou appel confirmé manuellement', es: 'Detección SIM o llamada confirmada manualmente', it: 'Rilevamento SIM o chiamata confermati manualmente' } },
  { aliases: ['已确认取卡提醒', '已確認取卡提醒'], labels: { 'zh-CN': '已确认取卡提醒', 'zh-TW': '已確認取卡提醒', en: 'SIM removal prompt confirmed', ja: 'SIM 取り出し確認済み', fr: 'Rappel de retrait SIM confirmé', es: 'Aviso de retirada de SIM confirmado', it: 'Avviso rimozione SIM confermato' } },
  { aliases: ['wi-fi · 互联网访问正常', 'wi-fi · 網際網路存取正常'], labels: { 'zh-CN': 'Wi-Fi · 互联网访问正常', 'zh-TW': 'Wi-Fi · 網際網路存取正常', en: 'Wi-Fi · Internet access verified', ja: 'Wi-Fi・インターネット接続正常', fr: 'Wi-Fi · Accès Internet vérifié', es: 'Wi-Fi · Acceso a Internet verificado', it: 'Wi-Fi · Accesso Internet verificato' } },
  { aliases: ['后置相机：已采集照片；人工确认成像', '后置相机:已采集照片;人工确认成像'], labels: { 'zh-CN': '后置相机：已采集照片；人工确认成像', 'zh-TW': '後置相機：已拍攝照片；人工確認成像', en: 'Rear camera: photo captured; image confirmed manually', ja: '背面カメラ：撮影済み・画質確認済み', fr: 'Caméra arrière : photo prise ; image confirmée', es: 'Cámara trasera: foto capturada; imagen confirmada', it: 'Fotocamera posteriore: foto scattata; immagine confermata' } },
  { aliases: ['超广角相机：已采集照片；人工确认成像', '超广角相机:已采集照片;人工确认成像'], labels: { 'zh-CN': '超广角相机：已采集照片；人工确认成像', 'zh-TW': '超廣角相機：已拍攝照片；人工確認成像', en: 'Ultra wide camera: photo captured; image confirmed manually', ja: '超広角カメラ：撮影済み・画質確認済み', fr: 'Ultra grand-angle : photo prise ; image confirmée', es: 'Ultra gran angular: foto capturada; imagen confirmada', it: 'Ultra-grandangolo: foto scattata; immagine confermata' } },
  { aliases: ['front photo captured. check clarity and colors.'], labels: { 'zh-CN': '前置照片已采集，请确认清晰度与色彩。', 'zh-TW': '前置照片已拍攝，請確認清晰度與色彩。', en: 'Front photo captured. Check clarity and colors.', ja: '前面写真を撮影済み。鮮明さと色味を確認。', fr: 'Photo avant prise. Vérifiez la netteté et les couleurs.', es: 'Foto frontal capturada. Verifica claridad y colores.', it: 'Foto anteriore scattata. Verifica nitidezza e colori.' } },
  { aliases: ['rear photo captured. check clarity and colors.'], labels: { 'zh-CN': '后置照片已采集，请确认清晰度与色彩。', 'zh-TW': '後置照片已拍攝，請確認清晰度與色彩。', en: 'Rear photo captured. Check clarity and colors.', ja: '背面写真を撮影済み。鮮明さと色味を確認。', fr: 'Photo arrière prise. Vérifiez la netteté et les couleurs.', es: 'Foto trasera capturada. Verifica claridad y colores.', it: 'Foto posteriore scattata. Verifica nitidezza e colori.' } },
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

  // Pattern: "有效读数 7 次；旋转响应人工确认"
  const compassMatch = trimmed.match(/^有效读数\s*(\d+)\s*次[；;]\s*旋转响应人工确认$/)
  if (compassMatch) {
    const [, count] = compassMatch
    if (locale === 'zh-CN') return trimmed
    if (locale === 'zh-TW') return `有效讀數 ${count} 次；旋轉回應人工確認`
    if (locale === 'ja') return `有効値 ${count} 回・回転応答を確認済み`
    if (locale === 'fr') return `${count} relevés valides ; rotation confirmée manuellement`
    if (locale === 'es') return `${count} lecturas válidas; rotación confirmada manualmente`
    if (locale === 'it') return `${count} letture valide; rotazione confermata manualmente`
    return `${count} valid readings; rotation response confirmed manually`
  }

  // Pattern: "触屏小球：115/115"
  const touchMatch = trimmed.match(/^触屏小球\s*[:：]\s*(\d+\s*\/\s*\d+)$/)
  if (touchMatch) {
    const ratio = touchMatch[1].replace(/\s+/g, '')
    if (locale === 'zh-CN') return trimmed
    if (locale === 'zh-TW') return `觸控小點：${ratio}`
    if (locale === 'ja') return `タッチ判定ポイント: ${ratio}`
    if (locale === 'fr') return `Points tactiles : ${ratio}`
    if (locale === 'es') return `Puntos táctiles: ${ratio}`
    if (locale === 'it') return `Punti touch: ${ratio}`
    return `Touch targets: ${ratio}`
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

const OEM_PART_LABELS: Record<string, MultiLang> = {
  Battery: { 'zh-CN': '电池', 'zh-TW': '電池', en: 'Battery', ja: 'バッテリー', fr: 'Batterie', es: 'Batería', it: 'Batteria' },
  Display: { 'zh-CN': '屏幕', 'zh-TW': '螢幕', en: 'Display', ja: 'ディスプレイ', fr: 'Écran', es: 'Pantalla', it: 'Display' },
  FrontCamera: { 'zh-CN': '前置摄像头', 'zh-TW': '前置鏡頭', en: 'Front Camera', ja: '前面カメラ', fr: 'Caméra avant', es: 'Cámara frontal', it: 'Fotocamera anteriore' },
  BackCamera: { 'zh-CN': '后置摄像头', 'zh-TW': '後置鏡頭', en: 'Rear Camera', ja: '背面カメラ', fr: 'Caméra arrière', es: 'Cámara trasera', it: 'Fotocamera posteriore' },
  AmbientLight: { 'zh-CN': '环境光传感器', 'zh-TW': '環境光感測器', en: 'Ambient Light Sensor', ja: '環境光センサー', fr: 'Capteur de luminosité', es: 'Sensor de luz ambiental', it: 'Sensore luce ambientale' },
}

const OEM_STATUS_LABELS: Record<string, MultiLang> = {
  Match: { 'zh-CN': '一致', 'zh-TW': '一致', en: 'Match', ja: '一致', fr: 'Conforme', es: 'Coincide', it: 'Conforme' },
  Mismatch: { 'zh-CN': '不一致', 'zh-TW': '不一致', en: 'Mismatch', ja: '不一致', fr: 'Différent', es: 'No coincide', it: 'Difforme' },
  Abnormal: { 'zh-CN': '异常', 'zh-TW': '異常', en: 'Abnormal', ja: '異常', fr: 'Anomalie', es: 'Anomalía', it: 'Anomalia' },
  Repaired: { 'zh-CN': '已维修', 'zh-TW': '已維修', en: 'Repaired', ja: '修理済み', fr: 'Réparé', es: 'Reparado', it: 'Riparato' },
  Warning: { 'zh-CN': '待复核', 'zh-TW': '待覆核', en: 'Review', ja: '要確認', fr: 'À vérifier', es: 'Revisar', it: 'Da verificare' },
  Unknown: { 'zh-CN': '未知', 'zh-TW': '未知', en: 'Unknown', ja: '不明', fr: 'Inconnu', es: 'Desconocido', it: 'Sconosciuto' },
}

const OEM_REASON_LABELS: Record<string, MultiLang> = {
  IssueComponent: { 'zh-CN': '系统维修报告标记异常', 'zh-TW': '系統維修報告標記異常', en: 'Flagged in system repair report', ja: 'システム修理レポートで異常検出', fr: 'Signalé dans le rapport de réparation', es: 'Marcado en el informe de reparación', it: 'Segnalato nel rapporto di riparazione' },
  RepairedComponent: { 'zh-CN': '存在维修记录', 'zh-TW': '存在維修記錄', en: 'Repair record found', ja: '修理履歴あり', fr: 'Historique de réparation trouvé', es: 'Registro de reparación encontrado', it: 'Trovata cronologia riparazione' },
  RepairNotice: { 'zh-CN': '检测到维修提示', 'zh-TW': '偵測到維修提示', en: 'Repair notice detected', ja: '修理通知を検出', fr: 'Avis de réparation détecté', es: 'Aviso de reparación detectado', it: 'Avviso di riparazione rilevato' },
  Unsealed: { 'zh-CN': '存在解封记录', 'zh-TW': '存在解封記錄', en: 'Unsealed record found', ja: '開封・未封印記録あり', fr: 'Enregistrement de descellement trouvé', es: 'Registro sin sellar encontrado', it: 'Record di apertura trovato' },
  MissingCurrent: { 'zh-CN': '未读取到当前序列号', 'zh-TW': '未讀取到目前序號', en: 'Current serial not read', ja: '現在のシリアル未取得', fr: 'N° de série actuel non lu', es: 'Serie actual no leída', it: 'Seriale attuale non letto' },
  InvalidCurrent: { 'zh-CN': '当前序列号无效', 'zh-TW': '目前序號無效', en: 'Invalid current serial', ja: '現在のシリアルが無効', fr: 'N° de série actuel invalide', es: 'Serie actual no válida', it: 'Seriale attuale non valido' },
  MissingFactory: { 'zh-CN': '缺少可比对的出厂序列号', 'zh-TW': '缺少可比對的出廠序號', en: 'Missing factory serial', ja: '出荷時シリアルなし', fr: 'N° de série d’usine manquant', es: 'Falta serie de fábrica', it: 'Seriale di fabbrica mancante' },
  AmbiguousFactory: { 'zh-CN': '存在多个候选出厂序列号', 'zh-TW': '存在多個候選出廠序號', en: 'Multiple factory serial candidates', ja: '出荷時シリアル候補が複数あり', fr: 'Plusieurs n° de série d’usine possibles', es: 'Múltiples series de fábrica candidatas', it: 'Più seriali di fabbrica candidati' },
  ModelNoFactoryData: { 'zh-CN': '机型无出厂码，未检测到维修或异常', 'zh-TW': '機型無出廠碼，未檢測到維修或異常', en: 'No factory serial on this model; no issues found', ja: '出荷時シリアル非対応機種（異常なし）', fr: 'Pas de n° d’usine sur ce modèle ; aucune anomalie', es: 'Sin serie de fábrica en este modelo; sin anomalías', it: 'Nessun seriale di fabbrica; nessuna anomalia' },
  SerialMismatch: { 'zh-CN': '当前与出厂序列号不一致', 'zh-TW': '目前與出廠序號不一致', en: 'Current and factory serials do not match', ja: '現在と出荷時のシリアルが不一致', fr: 'N° de série actuel différent de l’usine', es: 'La serie actual no coincide con la de fábrica', it: 'Seriale attuale diverso da quello di fabbrica' },
}

const COLOR_LABELS: Record<string, MultiLang> = {
  黑色: { 'zh-CN': '黑色', 'zh-TW': '黑色', en: 'Black', ja: 'ブラック', fr: 'Noir', es: 'Negro', it: 'Nero' },
  白色: { 'zh-CN': '白色', 'zh-TW': '白色', en: 'White', ja: 'ホワイト', fr: 'Blanc', es: 'Blanco', it: 'Bianco' },
  红色: { 'zh-CN': '红色', 'zh-TW': '紅色', en: 'Red', ja: 'レッド', fr: 'Rouge', es: 'Rojo', it: 'Rosso' },
  蓝色: { 'zh-CN': '蓝色', 'zh-TW': '藍色', en: 'Blue', ja: 'ブルー', fr: 'Bleu', es: 'Azul', it: 'Blu' },
  绿色: { 'zh-CN': '绿色', 'zh-TW': '綠色', en: 'Green', ja: 'グリーン', fr: 'Vert', es: 'Verde', it: 'Verde' },
  黄色: { 'zh-CN': '黄色', 'zh-TW': '黃色', en: 'Yellow', ja: 'イエロー', fr: 'Jaune', es: 'Amarillo', it: 'Giallo' },
  紫色: { 'zh-CN': '紫色', 'zh-TW': '紫色', en: 'Purple', ja: 'パープル', fr: 'Violet', es: 'Morado', it: 'Viola' },
  粉色: { 'zh-CN': '粉色', 'zh-TW': '粉色', en: 'Pink', ja: 'ピンク', fr: 'Rose', es: 'Rosa', it: 'Rosa' },
  金色: { 'zh-CN': '金色', 'zh-TW': '金色', en: 'Gold', ja: 'ゴールド', fr: 'Or', es: 'Oro', it: 'Oro' },
  银色: { 'zh-CN': '银色', 'zh-TW': '銀色', en: 'Silver', ja: 'シルバー', fr: 'Argent', es: 'Plata', it: 'Argento' },
  灰色: { 'zh-CN': '灰色', 'zh-TW': '灰色', en: 'Gray', ja: 'グレー', fr: 'Gris', es: 'Gris', it: 'Grigio' },
  深空灰: { 'zh-CN': '深空灰', 'zh-TW': '太空灰', en: 'Space Gray', ja: 'スペースグレイ', fr: 'Gris sidéral', es: 'Gris espacial', it: 'Grigio siderale' },
  深空黑: { 'zh-CN': '深空黑', 'zh-TW': '太空黑', en: 'Space Black', ja: 'スペースブラック', fr: 'Noir sidéral', es: 'Negro espacial', it: 'Nero siderale' },
  午夜色: { 'zh-CN': '午夜色', 'zh-TW': '午夜色', en: 'Midnight', ja: 'ミッドナイト', fr: 'Minuit', es: 'Medianoche', it: 'Mezzanotte' },
  星光色: { 'zh-CN': '星光色', 'zh-TW': '星光色', en: 'Starlight', ja: 'スターライト', fr: 'Lumière stellaire', es: 'Blanco estrella', it: 'Galassia' },
  石墨色: { 'zh-CN': '石墨色', 'zh-TW': '石墨色', en: 'Graphite', ja: 'グラファイト', fr: 'Graphite', es: 'Grafito', it: 'Grafite' },
  原色钛金属: { 'zh-CN': '原色钛金属', 'zh-TW': '原色鈦金屬', en: 'Natural Titanium', ja: 'ナチュラルチタニウム', fr: 'Titane naturel', es: 'Titanio natural', it: 'Titanio naturale' },
  蓝色钛金属: { 'zh-CN': '蓝色钛金属', 'zh-TW': '藍色鈦金屬', en: 'Blue Titanium', ja: 'ブルーチタニウム', fr: 'Titane bleu', es: 'Titanio azul', it: 'Titanio blu' },
  白色钛金属: { 'zh-CN': '白色钛金属', 'zh-TW': '白色鈦金屬', en: 'White Titanium', ja: 'ホワイトチタニウム', fr: 'Titane blanc', es: 'Titanio blanco', it: 'Titanio bianco' },
  黑色钛金属: { 'zh-CN': '黑色钛金属', 'zh-TW': '黑色鈦金屬', en: 'Black Titanium', ja: 'ブラックチタニウム', fr: 'Titane noir', es: 'Titanio negro', it: 'Titanio nero' },
  沙漠色钛金属: { 'zh-CN': '沙漠色钛金属', 'zh-TW': '沙漠色鈦金屬', en: 'Desert Titanium', ja: 'デザートチタニウム', fr: 'Titane sable', es: 'Titanio desierto', it: 'Titanio sabbia' },
  暗紫色: { 'zh-CN': '暗紫色', 'zh-TW': '深紫色', en: 'Deep Purple', ja: 'ディープパープル', fr: 'Violet intense', es: 'Morado oscuro', it: 'Viola scuro' },
}

export function translateOemPart(name: string, locale: Locale): string {
  const entry = OEM_PART_LABELS[name]
  return entry ? pick(entry, locale) : name
}

export function translateOemStatus(status: string, locale: Locale): string {
  const entry = OEM_STATUS_LABELS[status]
  return entry ? pick(entry, locale) : status
}

export function translateOemReason(reason: string | null | undefined, locale: Locale): string {
  if (!reason) return '—'
  const entry = OEM_REASON_LABELS[reason]
  return entry ? pick(entry, locale) : reason
}

export function translateColorName(color: string, locale: Locale): string {
  const entry = COLOR_LABELS[color.trim()]
  return entry ? pick(entry, locale) : color
}
