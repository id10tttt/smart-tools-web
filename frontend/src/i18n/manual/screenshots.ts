import { DOCS_IMAGE_BASE_URL } from '../../config/releases'
import { resolveCaptureUrl, type CaptureRef, type SiteTheme } from '../../config/screenshots'
import type { Locale } from '../types'

const docImg = (path: string) => `${DOCS_IMAGE_BASE_URL}/${path}`

const DESKTOP_LEGACY_CAPTURE_MAP: Record<string, string> = {
  '02-workspace-home.png': '01-workspace.jpg',
  '09-tabs-menu.png': '02-language-menu.jpg',
  '03-idevice.png': '05-idevice.jpg',
  '04-activate-options.png': '04-batch-activation.jpg',
  '05-activate-configured.png': '04-batch-activation.jpg',
  '13-reset-devices.png': '07-batch-reset.jpg',
  '06-settings-printer.png': '10-settings.jpg',
  '07-template-editor.jpg': '03-template-editor.jpg',
  '08-label-printing.jpg': '06-label-printing.jpg',
  '10-model-mapping.jpg': '08-model-mapping.jpg',
  '11-color-mapping.png': '09-color-mapping.jpg',
  '12-logs.jpg': '11-logs.jpg',
}

export function resolveChapterCapture(shot: ChapterScreenshot): CaptureRef | null {
  if (shot.capture) return shot.capture
  const prefix = `${DOCS_IMAGE_BASE_URL}/`
  if (!shot.src.startsWith(prefix)) return null
  const rel = shot.src.slice(prefix.length)
  if (rel.startsWith('ios/')) {
    return { platform: 'ios', file: rel.slice('ios/'.length) }
  }
  if (rel.startsWith('desktop/')) {
    const mapped = DESKTOP_LEGACY_CAPTURE_MAP[rel.slice('desktop/'.length)]
    if (mapped) {
      return { platform: 'desktop', file: mapped }
    }
  }
  return null
}

export function resolveChapterScreenshotSrc(
  shot: ChapterScreenshot,
  locale: Locale,
  theme: SiteTheme
): string {
  const capture = resolveChapterCapture(shot)
  if (!capture) return shot.src
  return resolveCaptureUrl(capture.platform, capture.file, locale, theme)
}

export type ScreenshotFrame = 'desktop' | 'mobile' | 'compact'

export interface ChapterScreenshot {
  src: string
  capture?: CaptureRef
  frame: ScreenshotFrame
  captions: Record<Locale, string>
}

export const CHAPTER_SCREENSHOTS: Record<string, ChapterScreenshot[]> = {
  'ios-settings': [
    {
      src: docImg('ios/01-settings.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '设置页（Settings）：配置主题、语言、质检方案（Standard QC）、启用的检测项、允许定级、上传地址与自动上传开关',
        'zh-TW': '設定頁（Settings）：設定主題、語言、質檢方案（Standard QC）、啟用的檢測項、允許分級、上傳位址與自動上傳開關',
        en: 'Settings: configure Theme, Language, Inspection Plans (Standard QC), Inspection Items, Allowed Grades, Upload URL, and Automatic Upload',
        ja: '設定（Settings）：テーマ・言語・検査プラン（Standard QC）・検査項目・許可グレード・アップロード先・自動アップロードを設定します',
        fr: 'Réglages : configurez thème, langue, plans QC (Standard QC), éléments de test, grades autorisés, URL et envoi automatique',
        es: 'Ajustes: configura tema, idioma, planes QC (Standard QC), ítems de prueba, grados permitidos, URL y carga automática',
        it: 'Impostazioni: configura tema, lingua, piani QC (Standard QC), voci di test, gradi consentiti, URL e caricamento automatico',
      },
    },
    {
      src: docImg('ios/02-inspection-items.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '自定义检测项（Inspection Items）：支持按业务需求灵活开关 43 项硬件与外观检测，或一键全选',
        'zh-TW': '自訂檢測項（Inspection Items）：支援依業務需求靈活開關 43 項硬體與外觀檢測，或一鍵全選',
        en: 'Inspection Items: toggle individual hardware & cosmetic checks (e.g. 40 of 43 enabled) or tap Select All',
        ja: '検査項目（Inspection Items）：全 43 項目から必要なハードウェア・外観チェックを個別にオン／オフできます',
        fr: 'Éléments de test : activez ou désactivez chaque contrôle matériel/esthétique (43 éléments) ou utilisez Tout sélectionner',
        es: 'Ítems de inspección: activa o desactiva individualmente las 43 pruebas de hardware y estética o pulsa Seleccionar todo',
        it: 'Voci di ispezione: attiva o disattiva singolarmente i 43 controlli hardware ed estetici oppure seleziona tutto',
      },
    },
    {
      src: docImg('ios/03-allowed-grades.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '允许定级配置（Allowed Grades）：自由开启或关闭 A+ / A / A2 / B / C 等可选成色等级，规范质检定级标准',
        'zh-TW': '允許分級設定（Allowed Grades）：自由開啟或關閉 A+ / A / A2 / B / C 等可選成色等級，規範質檢標準',
        en: 'Allowed Grades: enable or disable cosmetic grade options (A+, A, A2, B, C) to match your QA grading policy',
        ja: '許可グレード（Allowed Grades）：A+ / A / A2 / B / C の選択肢を現場の判定基準に合わせて有効化できます',
        fr: 'Grades autorisés : activez ou désactivez les grades esthétiques (A+, A, A2, B, C) selon vos standards QA',
        es: 'Grados permitidos: habilita o deshabilita los niveles de clasificación (A+, A, A2, B, C) según tu criterio de calidad',
        it: 'Gradi consentiti: abilita o disabilita i livelli estetici (A+, A, A2, B, C) in base allo standard QA',
      },
    },
  ],

  'ios-flow': [
    {
      src: docImg('ios/04-progress-home.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '质检进度主页（Test Progress）：顶部显示机型与总进度（0/40），点击「Resume」继续检测或「Retest」重新开始，下方可点选任意单项进入',
        'zh-TW': '質檢進度主頁（Test Progress）：頂部顯示機型與總進度（0/40），點擊「Resume」繼續或「Retest」重測，下方可點擊任一單項進入',
        en: 'Test Progress home: shows device model and overall completion (0/40), with Resume / Retest controls and one-tap access to any test item',
        ja: '検査進捗ホーム（Test Progress）：機種と全体進捗（0/40）を表示。「Resume」で再開、「Retest」で再検査、各項目をタップして個別実行も可能です',
        fr: 'Accueil Progression : affiche modèle et avancement (0/40), boutons Resume / Retest et accès direct à chaque test',
        es: 'Inicio de progreso: muestra modelo y avance (0/40), botones Resume / Retest y acceso directo a cualquier prueba',
        it: 'Home avanzamento: mostra modello e progresso (0/40), pulsanti Resume / Retest e accesso diretto a ogni voce',
      },
    },
  ],

  'ios-tests': [
    {
      src: docImg('ios/05-lcd-check.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': 'LCD 屏幕坏点检查：点击切换纯色排查坏点，底部填备注并判定 Failed / Passed',
        'zh-TW': 'LCD 螢幕壞點檢查：點擊切換純色排查壞點，底部填備註並判定 Failed / Passed',
        en: 'LCD: cycle solid RGB colors to check screen defects, add remarks, and mark Failed or Passed',
        ja: 'LCD：RGB 単色切替で画面不良を確認し、備考入力と Failed / Passed 判定',
        fr: 'LCD : faites défiler les couleurs RVB, ajoutez une remarque et validez Failed / Passed',
        es: 'LCD: alterna colores RGB sólidos, añade notas y marca Failed o Passed',
        it: 'LCD: scorri i colori RGB pieni, aggiungi note e seleziona Failed o Passed',
      },
    },
    {
      src: docImg('ios/06-touchscreen.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '触屏（Touchscreen）：划过四边与双对角全部白点后自动通过',
        'zh-TW': '觸控（Touchscreen）：滑過四邊與雙對角全部白點後自動通過',
        en: 'Touchscreen: trace all edge and diagonal target dots to pass automatically',
        ja: 'タッチパネル：四辺と対角線の白点をすべてなぞると自動合格',
        fr: 'Tactile : tracez tous les points des bords et diagonales pour valider automatiquement',
        es: 'Táctil: traza todos los puntos de bordes y diagonales para aprobar automáticamente',
        it: 'Touchscreen: scorri tutti i punti su bordi e diagonali per passare in automatico',
      },
    },
    {
      src: docImg('ios/13-vibration.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '震动（Vibration）：触发马达震动后人工确认是否正常',
        'zh-TW': '震動（Vibration）：觸發馬達震動後人工確認是否正常',
        en: 'Vibration: triggers haptic vibration for manual confirmation',
        ja: 'バイブ（Vibration）：振動を発生させ手動で確認します',
        fr: 'Vibreur (Vibration) : déclenche la vibration pour validation manuelle',
        es: 'Vibración (Vibration): activa la vibración para confirmación manual',
        it: 'Vibrazione (Vibration): attiva la vibrazione per conferma manuale',
      },
    },
    {
      src: docImg('ios/14-buttons.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '按键（Buttons）：同时按电源键 + 音量上截屏，一次通过两项',
        'zh-TW': '按鍵（Buttons）：同時按電源鍵 + 音量上截圖，一次通過兩項',
        en: 'Buttons: press Power + Volume Up together to take a screenshot and pass both',
        ja: 'ボタン（Buttons）：電源＋音量上の同時押し（スクショ）で2項目まとめて合格',
        fr: 'Boutons : appuyez sur Power + Volume+ ensemble (capture d’écran) pour valider les deux',
        es: 'Botones: pulsa Encendido + Vol+ juntos (captura) para aprobar ambos',
        it: 'Tasti: premi Accensione + Vol+ insieme (screenshot) per approvare entrambi',
      },
    },
    {
      src: docImg('ios/15-action-button.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '操作按钮 / 静音键（Action Button）：按下或拨动即可自动判定',
        'zh-TW': '操作按鈕／靜音鍵（Action Button）：按下或撥動即可自動判定',
        en: 'Action Button / Mute switch: press or toggle to auto-pass',
        ja: 'アクションボタン／消音スイッチ：押下または切替で自動合格',
        fr: 'Bouton Action / Silence : appuyez ou basculez pour valider automatiquement',
        es: 'Botón Acción / Silencio: pulsa o acciona para aprobar automáticamente',
        it: 'Tasto Azione / Silenzioso: premi o commuta per passare in automatico',
      },
    },
    {
      src: docImg('ios/16-flashlight.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '闪光灯（Flashlight）：点亮后置补光灯后人工确认',
        'zh-TW': '閃光燈（Flashlight）：點亮後置補光燈後人工確認',
        en: 'Flashlight: turns on the rear torch for manual confirmation',
        ja: 'フラッシュ（Flashlight）：背面ライトを点灯し手動で確認',
        fr: 'Flash (Flashlight) : allume la torche arrière pour confirmation manuelle',
        es: 'Linterna (Flashlight): enciende el flash trasero para confirmación manual',
        it: 'Torcia (Flashlight): accende il flash posteriore per conferma manuale',
      },
    },
    {
      src: docImg('ios/07-audio-outputs.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '音频输出（Audio outputs）：分别测扬声器与听筒，播完测试音并回放后确认',
        'zh-TW': '音訊輸出（Audio outputs）：分別測揚聲器與聽筒，播完測試音並回放後確認',
        en: 'Audio outputs: test Speaker and Earpiece separately with test sound and replay',
        ja: '音声出力：スピーカーと受話口を個別にテスト音再生・確認',
        fr: 'Sorties audio : testez haut-parleur et écouteur séparément avec lecture et réécoute',
        es: 'Salidas de audio: prueba altavoz y auricular con sonido de prueba y reproducción',
        it: 'Uscite audio: testa altoparlante e capsula con suono di prova e riascolto',
      },
    },
    {
      src: docImg('ios/17-microphones.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '三麦克风（Microphones）：依次测底部/后置/前置麦克风，录播完成才解锁 Passed',
        'zh-TW': '三麥克風（Microphones）：依序測底部／後置／前置麥克風，錄播完成才解鎖 Passed',
        en: 'Microphones: test Bottom, Rear, and Front mics — Passed unlocks once playback finishes',
        ja: '3 マイク（Microphones）：底面／背面／前面を順次テスト。録音再生後に Passed 有効化',
        fr: 'Micros : testez micro bas, arrière et avant — Passed s’active après l’écoute',
        es: 'Micrófonos: prueba inferior, trasero y frontal — Passed se habilita al terminar',
        it: 'Microfoni: testa inferiore, posteriore e anteriore — Passed si sblocca a fine riascolto',
      },
    },
    {
      src: docImg('ios/08-accelerometer.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '加速度计（Accelerometer）：倾斜手机让笑脸小球碰 3 条边自动通过',
        'zh-TW': '加速度計（Accelerometer）：傾斜手機讓笑臉小球碰 3 條邊自動通過',
        en: 'Accelerometer: tilt the phone so the Giggle ball touches 3 edges to auto-pass',
        ja: '加速度センサー：本体を傾けてボールを 3 辺に当てると自動合格',
        fr: 'Accéléromètre : inclinez l’iPhone pour que la bille touche 3 bords',
        es: 'Acelerómetro: inclina el iPhone para que la bola toque 3 lados',
        it: 'Accelerometro: inclina l’iPhone facendo toccare 3 bordi alla sfera',
      },
    },
    {
      src: docImg('ios/19-compass.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '指南针（Compass）：转动手机观察方位角与读数响应后确认',
        'zh-TW': '指南針（Compass）：轉動手機觀察方位角與讀數回應後確認',
        en: 'Compass: rotate the phone to verify heading readings and responsiveness',
        ja: 'コンパス（Compass）：端末を回転させ方位と応答を確認',
        fr: 'Boussole (Compass) : tournez le téléphone pour vérifier le cap et la réactivité',
        es: 'Brújula (Compass): gira el teléfono para verificar rumbo y respuesta',
        it: 'Bussola (Compass): ruota il telefono per verificare direzione e risposta',
      },
    },
    {
      src: docImg('ios/20-sim-reader.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '通话与 SIM 识别（Connectivity Test）：支持一键拨号测试 SIM 卡通信',
        'zh-TW': '通話與 SIM 辨識（Connectivity Test）：支援一鍵撥號測試 SIM 卡通訊',
        en: 'Connectivity Test (SIM Reader): one-tap Call test to verify SIM cellular connectivity',
        ja: '通話・SIM 読取（Connectivity Test）：ワンタップ発信で通話接続を確認',
        fr: 'Test SIM (Connectivity Test) : appel en un clic pour vérifier la ligne cellulaire',
        es: 'Prueba SIM (Connectivity Test): llamada en un toque para verificar red móvil',
        it: 'Test SIM (Connectivity Test): chiamata rapida per verificare la linea cellulare',
      },
    },
    {
      src: docImg('ios/21-sim-remove.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': 'SIM 移除（Sim Remove）：提醒取出测试 SIM 卡，无卡槽 eSIM 机自动跳过',
        'zh-TW': 'SIM 移除（Sim Remove）：提醒取出測試 SIM 卡，無卡槽 eSIM 機自動跳過',
        en: 'Sim Remove: reminds you to eject the test SIM (eSIM-only models auto-skip)',
        ja: 'SIM 取出（Sim Remove）：テスト SIM の抜忘れを防止（eSIM 専用機は自動スキップ）',
        fr: 'Retrait SIM (Sim Remove) : rappel d’éjection de la SIM de test (eSIM seul ignoré)',
        es: 'Retirar SIM (Sim Remove): recuerda extraer la SIM de prueba (solo eSIM se omite)',
        it: 'Rimozione SIM (Sim Remove): ricorda di estrarre la SIM di test (solo eSIM saltato)',
      },
    },
    {
      src: docImg('ios/09-nfc-test.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': 'NFC 检测：将 NFC 标签贴近手机顶部自动验证（支持切 NDEF 模式）',
        'zh-TW': 'NFC 檢測：將 NFC 標籤貼近手機頂部自動驗證（支援切 NDEF 模式）',
        en: 'NFC Test: hold an NFC tag near the top of the phone to auto-verify (optional NDEF mode)',
        ja: 'NFC テスト：端末上部に NFC タグをかざして自動検証（NDEF 切替可）',
        fr: 'Test NFC : approchez un tag NFC du haut du téléphone pour valider (mode NDEF dispo)',
        es: 'Prueba NFC: acerca una etiqueta NFC arriba del teléfono para validar (modo NDEF opcional)',
        it: 'Test NFC: avvicina un tag NFC in alto per verificare in automatico (modalità NDEF opzionale)',
      },
    },
    {
      src: docImg('ios/22-front-camera.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '前置相机（Front Camera）：支持焦段切换，按下快门自动通过并进入画质复核',
        'zh-TW': '前置相機（Front Camera）：支援焦段切換，按下快門自動通過並進入畫質覆核',
        en: 'Front Camera: switch focal views and tap shutter to auto-pass into quality review',
        ja: '前面カメラ（Front Camera）：画角切替に対応。撮影で自動合格し画質確認へ遷移',
        fr: 'Caméra avant : changez de focale et déclenchez pour passer à la revue qualité',
        es: 'Cámara frontal: cambia de encuadre y dispara para pasar directo a revisión de calidad',
        it: 'Fotocamera anteriore: cambia inquadratura e scatta per passare alla verifica qualità',
      },
    },
    {
      src: docImg('ios/10-rear-camera.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '后置相机（Rear Camera）：支持 1x / 2x / 5x 切换，拍照后复核对焦与画质',
        'zh-TW': '後置相機（Rear Camera）：支援 1x / 2x / 5x 切換，拍照後覆核對焦與畫質',
        en: 'Rear Camera: switch across 1x / 2x / 5x lenses, shoot, and inspect focus & clarity',
        ja: '背面カメラ（Rear Camera）：1x / 2x / 5x 切替で撮影・画質確認',
        fr: 'Caméra arrière : basculez 1x / 2x / 5x, capturez et vérifiez la netteté',
        es: 'Cámara trasera: alterna 1x / 2x / 5x, dispara y revisa enfoque y nitidez',
        it: 'Fotocamera posteriore: passa tra 1x / 2x / 5x, scatta e verifica nitidezza',
      },
    },
    {
      src: docImg('ios/23-ultrawide-camera.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '超广角相机（UltraWide）：支持 0.5x / Macro 切换，重点看有无黑斑、水印或暗角',
        'zh-TW': '超廣角相機（UltraWide）：支援 0.5x / Macro 切換，重點看有無黑斑、浮水印或暗角',
        en: 'UltraWide Camera: 0.5x / Macro toggle — inspect for dust spots, watermarks, or fogging',
        ja: '超広角カメラ（UltraWide）：0.5x / Macro 切替。黒点・水跡・曇りがないか確認',
        fr: 'Ultra grand-angle : bascule 0.5x / Macro — vérifiez taches, traces d’eau ou buée',
        es: 'Ultra gran angular: cambio 0.5x / Macro — revisa manchas, marcas de agua o vaho',
        it: 'Ultra-grandangolo: 0.5x / Macro — controlla macchie, aloni d’acqua o condensa',
      },
    },
    {
      src: docImg('ios/24-telephoto-camera.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '长焦相机（Telephoto）：检查长焦对焦、防抖与成片清晰度（无长焦机型自动跳过）',
        'zh-TW': '長焦相機（Telephoto）：檢查長焦對焦、防手震與成片清晰度（無長焦機型自動跳過）',
        en: 'Telephoto Camera: check zoom focus, stabilization, and clarity (auto-skipped if unsupported)',
        ja: '望遠カメラ（Telephoto）：フォーカス・手ブレ・鮮明さを確認（非搭載機は自動スキップ）',
        fr: 'Téléobjectif : vérifiez mise au point, stabilisation et netteté (ignoré si absent)',
        es: 'Teleobjetivo: revisa enfoque, estabilización y nitidez (se omite si no dispone)',
        it: 'Teleobiettivo: verifica messa a fuoco, stabilizzazione e nitidezza (saltato se assente)',
      },
    },
    {
      src: docImg('ios/25-camera-quality.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '画质复核（Camera Quality）：检查样张无黑斑/水印/失焦后点 Passed，可点 Retake 重拍',
        'zh-TW': '畫質覆核（Camera Quality）：檢查樣張無黑斑／浮水印／失焦後點 Passed，可點 Retake 重拍',
        en: 'Camera Quality review: confirm no spots, watermarks, or blur before Passed, or tap Retake',
        ja: '画質確認（Camera Quality）：黒点・水跡・ピンボケがなければ Passed、Retake で再撮影',
        fr: 'Revue qualité : vérifiez absence de taches/flou avant Passed, ou appuyez sur Retake',
        es: 'Revisión de calidad: comprueba sin manchas ni desenfoque antes de Passed, o pulsa Retake',
        it: 'Verifica qualità: conferma assenza di macchie o sfocature prima di Passed, o tocca Retake',
      },
    },
  ],

  'ios-appearance': [
    {
      src: docImg('ios/26-appearance-screen.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '屏幕外观（Screen）：查盖板、抛光痕、顶屏/鼓包、翘屏；无异常直接点 Passed',
        'zh-TW': '螢幕外觀（Screen）：查蓋板、拋光痕、頂屏／鼓包、翹屏；無異常直接點 Passed',
        en: 'Screen appearance: check cover glass, polishing, bulging, or lifted display',
        ja: '画面外観（Screen）：カバーガラス・研磨痕・膨らみ・浮きを確認',
        fr: 'Écran : vérifiez vitre, polissage, gonflement ou décollement',
        es: 'Pantalla: revisa cristal, pulido, abombamiento o pantalla levantada',
        it: 'Schermo: controlla vetro, lucidatura, rigonfiamento o sollevamento',
      },
    },
    {
      src: docImg('ios/27-appearance-frame.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '边框与背板（Frame and back）：查喷漆、换壳、后盖翘起、磕碰掉漆与边框划痕',
        'zh-TW': '邊框與背板（Frame and back）：查噴漆、換殼、後蓋翹起、磕碰掉漆與邊框刮痕',
        en: 'Frame & back: check repainted/replaced housing, lifted back, dents, chipped paint, or scratches',
        ja: 'フレーム・背面：再塗装・外装交換・背面浮き・打痕・塗装剥がれ・傷を確認',
        fr: 'Châssis et dos : vérifiez repeinture, châssis remplacé, dos décollé, chocs ou rayures',
        es: 'Marco y trasera: revisa repintado, carcasa cambiada, trasera levantada, golpes o arañazos',
        it: 'Scocca e retro: controlla riverniciatura, scocca sostituita, retro sollevato, ammaccature o graffi',
      },
    },
    {
      src: docImg('ios/28-appearance-lenses.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '镜头外观（Camera lenses）：核查镜头圈是否补漆、刮花或破损',
        'zh-TW': '鏡頭外觀（Camera lenses）：核查鏡頭圈是否補漆、刮花或破損',
        en: 'Camera lenses: check for repainted camera ring, scratches, or chips',
        ja: 'レンズ外観：カメラリングの再塗装・傷・破損を確認',
        fr: 'Lentilles : vérifiez bague repeinte, rayures ou éclats',
        es: 'Lentes: revisa aro repintado, arañazos o golpes',
        it: 'Lenti: controlla anello riverniciato, graffi o scheggiature',
      },
    },
    {
      src: docImg('ios/29-appearance-ports.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '接口与按键（Ports and buttons）：查充电口磨损与防尘网破损',
        'zh-TW': '連接埠與按鍵（Ports and buttons）：查充電口磨損與防塵網破損',
        en: 'Ports & buttons: check charging port wear and damaged mesh',
        ja: '端子・ボタン：充電口の摩耗やメッシュ破損を確認',
        fr: 'Ports et boutons : vérifiez usure du port de charge et grille endommagée',
        es: 'Puertos y botones: revisa desgaste del puerto de carga y malla dañada',
        it: 'Porte e tasti: controlla usura porta di ricarica e retina danneggiata',
      },
    },
    {
      src: docImg('ios/30-appearance-battery.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '电池核查（Battery）：顶部自动带出桌面端同步的健康度与循环次数，按需勾选异常项',
        'zh-TW': '電池核查（Battery）：頂部自動帶出桌面端同步的健康度與循環次數，依需求勾選異常項',
        en: 'Battery: displays Desktop-synced health & cycle count at top; check any defects below',
        ja: 'バッテリー：上部にデスクトップ同期済みの健康度・充電回数を表示し不良をチェック',
        fr: 'Batterie : affiche santé et cycles synchronisés depuis Desktop en haut ; cochez tout défaut',
        es: 'Batería: muestra salud y ciclos sincronizados desde Desktop arriba; marca cualquier defecto',
        it: 'Batteria: mostra salute e cicli sincronizzati da Desktop in alto; spunta eventuali difetti',
      },
    },
    {
      src: docImg('ios/31-appearance-grade.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '外观定级（Appearance grade）：按允许的成色选项选定最终等级后点 Passed',
        'zh-TW': '外觀分級（Appearance grade）：依允許的成色選項選定最終等級後點 Passed',
        en: 'Appearance grade: select the final cosmetic grade from allowed options and tap Passed',
        ja: '外観グレード（Appearance grade）：許可グレードから選択して Passed',
        fr: 'Grade esthétique : choisissez le grade final parmi les options autorisées puis Passed',
        es: 'Grado estético: elige el grado final entre las opciones permitidas y pulsa Passed',
        it: 'Grado estetico: seleziona il grado finale tra le opzioni consentite e tocca Passed',
      },
    },
  ],

  'ios-report': [
    {
      src: docImg('ios/11-quality-issues.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '不良项细化记录（Quality issues）：判定异常时可勾选具体问题标签（如暗斑、对焦异常、抖动、水印）并填写 Remark，自动归入最终报告',
        'zh-TW': '不良項細化紀錄（Quality issues）：判定異常時可勾選具體問題標籤（如暗斑、對焦異常、抖動、浮水印）並填寫 Remark，自動歸入報告',
        en: 'Quality issues: when marking an item Failed, select structured defect tags (spot check, focusing, shakes, watermark) and enter remarks for the final report',
        ja: '不良項目記録（Quality issues）：不合格時に具体的な不具合項目（黒点・フォーカス・ブレ等）と備考を選択・入力し、レポートへ反映します',
        fr: 'Défauts qualité : en cas d’échec, cochez les défauts précis (taches, mise au point, tremblement, filigrane) et ajoutez une remarque au rapport',
        es: 'Incidencias de calidad: al marcar un fallo, selecciona defectos específicos (manchas, enfoque, vibración, marca de agua) y añade notas para el informe',
        it: 'Difetti qualità: in caso di esito negativo, seleziona i difetti specifici (macchie, messa a fuoco, vibrazione) e aggiungi note nel report',
      },
    },
    {
      src: docImg('ios/12-inspection-report.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '质检汇总报告（Inspection Report）：展示总检测进度（43/43）与通过／失败／跳过统计、机型容量信息及逐项检测明细，便于核对与归档',
        'zh-TW': '質檢彙總報告（Inspection Report）：顯示總檢測進度（43/43）與通過／失敗／略過統計、機型容量資訊及逐項檢測明細，便於核對與歸檔',
        en: 'Inspection Report: summarizes overall completion (43/43) with Passed / Failed / Skipped counts, device info, and item-by-item inspection details',
        ja: '検査レポート（Inspection Report）：全体完了数（43/43）と合格・不合格・スキップ件数、端末情報、項目ごとの詳細結果を一覧表示します',
        fr: 'Rapport d’inspection (Inspection Report) : récapitule l’avancement (43/43), les totaux Passed / Failed / Skipped, les infos appareil et le détail par élément',
        es: 'Informe de inspección (Inspection Report): resume el progreso (43/43) con totales Passed / Failed / Skipped, información del dispositivo y detalle por ítem',
        it: 'Report di ispezione (Inspection Report): riepiloga il completamento (43/43) con conteggi Passed / Failed / Skipped, info dispositivo e dettagli per singola voce',
      },
    },
  ],

  'desktop-entry': [
    {
      src: docImg('desktop/01-login-no-signin.jpg'),
      frame: 'desktop',
      captions: {
        'zh-CN': '登录页红框处：点击右下角「Use without signing in」进入免登录工具模式，或直接从顶部打开「Activate & Reset」',
        'zh-TW': '登入頁紅框處：點擊右下角「Use without signing in」進入免登入工具模式，或直接從頂部開啟「Activate & Reset」',
        en: 'Sign-in screen: click "Use without signing in" at the bottom-right for No-Login tool mode, or launch "Activate & Reset" from the top bar',
        ja: 'ログイン画面：右下の「Use without signing in」からログイン不要ツール画面へ、または上部バーから「Activate & Reset」を直接開けます',
        fr: 'Écran de connexion : cliquez sur « Use without signing in » en bas à droite ou ouvrez « Activate & Reset » dans la barre supérieure',
        es: 'Pantalla de acceso: pulsa «Use without signing in» abajo a la derecha o abre «Activate & Reset» en la barra superior',
        it: 'Schermata di accesso: clicca «Use without signing in» in basso a destra oppure apri «Activate & Reset» dalla barra in alto',
      },
    },
    {
      src: docImg('desktop/02-workspace-home.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': '免登录工具主窗口：左侧提供打标、模板编辑、型号/颜色映射、配置与日志；顶部可随时切换 iDevice、激活与重置和语言',
        'zh-TW': '免登入工具主視窗：左側提供打標、範本編輯、型號／顏色對照、設定與日誌；頂部可切換 iDevice、啟用與重置與語言',
        en: 'No-Login tool workspace: left sidebar provides Label printing, Template editor, Model/Color mapping, Settings & Logs; top bar switches iDevice, Activate & Reset, and language',
        ja: 'ログイン不要ツール画面：左側にラベル印刷・テンプレート・モデル／カラー対応・設定・ログ、上部に iDevice・アクティベーション・言語切替を配置',
        fr: 'Fenêtre d’outils sans connexion : barre latérale pour impression, modèles, mappage, paramètres et journaux ; barre supérieure pour iDevice et langue',
        es: 'Espacio sin inicio de sesión: barra lateral con impresión, plantillas, mapeo de modelos/colores, ajustes y registros',
        it: 'Area strumenti senza login: barra laterale con stampa, modelli, mappatura modelli/colori, impostazioni e log',
      },
    },
    {
      src: docImg('desktop/09-tabs-menu.png'),
      frame: 'compact',
      captions: {
        'zh-CN': '多标签页管理：在顶部已打开的功能标签上点击右键，可快速「关闭其他标签」或「关闭全部标签」',
        'zh-TW': '多分頁管理：在頂部已開啟的功能分頁上按右鍵，可快速「關閉其他分頁」或「關閉全部分頁」',
        en: 'Multi-tab tip: right-click any open workspace tab to quickly "Close other tabs" or "Close all tabs"',
        ja: 'タブ管理のヒント：開いているタブを右クリックすると「他のタブを閉じる」「すべて閉じる」が使えます',
        fr: 'Astuce onglets : faites un clic droit sur un onglet ouvert pour fermer les autres ou tous les onglets',
        es: 'Truco de pestañas: haz clic derecho en cualquier pestaña abierta para cerrar las demás o todas a la vez',
        it: 'Suggerimento schede: fai clic destro su una scheda aperta per chiudere le altre o tutte le schede',
      },
    },
  ],

  'desktop-idevice': [
    {
      src: docImg('desktop/03-idevice.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': 'iDevice 设备直读窗口：连接 iPhone 并点击信任后，自动展示设备型号、颜色代码、UDID、IMEI/IMEI2、序列号及电池健康与循环次数',
        'zh-TW': 'iDevice 裝置直讀視窗：連接 iPhone 並點擊信任後，自動顯示型號、顏色代碼、UDID、IMEI／IMEI2、序號與電池健康／循環次數',
        en: 'iDevice USB reader: after connecting an iPhone and tapping Trust, automatically displays model, color codes, UDID, IMEI/IMEI2, serial number, and battery health/cycles',
        ja: 'iDevice 画面：iPhone を接続し「信頼」をタップすると、モデル・カラー・UDID・IMEI/IMEI2・シリアル番号・バッテリー健康度と充放電回数を自動表示します',
        fr: 'Fenêtre iDevice : après connexion USB et validation « Faire confiance », affiche modèle, codes couleur, UDID, IMEI/IMEI2, numéro de série et santé batterie',
        es: 'Ventana iDevice: tras conectar el iPhone y pulsar Confiar, muestra modelo, códigos de color, UDID, IMEI/IMEI2, serie y salud de batería',
        it: 'Finestra iDevice: dopo il collegamento USB e «Autorizza», mostra modello, codici colore, UDID, IMEI/IMEI2, seriale e salute batteria',
      },
    },
  ],

  'desktop-activate': [
    {
      src: docImg('desktop/04-activate-options.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': 'Activate & Reset 窗口：红框标出内置 iOS 组件版本，右侧可按需勾选「自动激活 / 自动下发 Wi-Fi / 自动安装应用 / 激活后关机」',
        'zh-TW': 'Activate & Reset 視窗：紅框標示內建 iOS 元件版本，右側可依需求勾選「自動啟用／自動下發 Wi-Fi／自動安裝應用／啟用後關機」',
        en: 'Activate & Reset window: top badge shows built-in iOS package version; right options toggle Auto-activate, Auto-send Wi-Fi, Auto-install app, and Shut down after activation',
        ja: 'Activate & Reset 画面：上部に内蔵 iOS パッケージ版、右側に自動アクティベーション・Wi-Fi 自動送信・アプリ自動導入・完了後シャットダウンの設定を配置',
        fr: 'Fenêtre Activate & Reset : version iOS intégrée en haut ; options à droite pour activation auto, envoi Wi-Fi, installation d’app et arrêt automatique',
        es: 'Ventana Activate & Reset: versión iOS integrada arriba; opciones a la derecha para auto-activar, enviar Wi-Fi, instalar app y apagar al finalizar',
        it: 'Finestra Activate & Reset: versione iOS integrata in alto; a destra le opzioni per attivazione automatica, invio Wi-Fi, installazione app e spegnimento',
      },
    },
    {
      src: docImg('desktop/05-activate-configured.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': '配置示例：选择设备语言、填写 Wi-Fi 与密码，并勾选「Auto-activate + Auto-install app」后即可选定质检方案（如 Standard QC）批量执行',
        'zh-TW': '設定範例：選擇裝置語言、填入 Wi-Fi 與密碼，勾選「Auto-activate + Auto-install app」後即可指定質檢方案（如 Standard QC）批次執行',
        en: 'Configured example: choose device language, Wi-Fi network & password, and enable Auto-activate + Auto-install app to select an Inspection plan (e.g., Standard QC)',
        ja: '設定例：言語・Wi-Fi・パスワードを指定し、Auto-activate と Auto-install app を有効にすると検査プラン（Standard QC 等）を選択して一括処理できます',
        fr: 'Exemple configuré : choisissez langue, réseau Wi-Fi et mot de passe, puis activez Auto-activate + Auto-install app pour sélectionner le plan QC (ex. Standard QC)',
        es: 'Ejemplo configurado: selecciona idioma, red Wi-Fi y contraseña, y activa Auto-activate + Auto-install app para elegir el plan de inspección (p. ej. Standard QC)',
        it: 'Esempio configurato: seleziona lingua, Wi-Fi e password, poi abilita Auto-activate + Auto-install app per scegliere il piano QC (es. Standard QC)',
      },
    },
  ],

  'desktop-reset': [
    {
      src: docImg('desktop/13-reset-devices.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': '重置设备（Reset devices）：支持勾选「Auto-reset」插线自动抹机，或全选后点「Reset selected」批量抹除',
        'zh-TW': '重置裝置（Reset devices）：支援勾選「Auto-reset」插線自動抹機，或全選後點「Reset selected」批次抹除',
        en: 'Reset devices: enable Auto-reset to wipe on connect, or select devices and click Reset selected to batch-erase',
        ja: '端末リセット（Reset devices）：Auto-reset で接続時自動消去、または選択して Reset selected で一括消去できます',
        fr: 'Reset devices : activez Auto-reset pour effacer au branchement, ou sélectionnez et cliquez sur Reset selected',
        es: 'Reset devices: activa Auto-reset para borrar al conectar, o selecciona equipos y pulsa Reset selected',
        it: 'Reset devices: attiva Auto-reset per cancellare al collegamento, oppure seleziona e clicca Reset selected',
      },
    },
  ],

  'desktop-report-query': [
    {
      src: docImg('desktop/14-report-search-imei.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': '按 IMEI 查询（Search by IMEI）：显示质检等级、完成时间与逐项明细，结果自动存为 *-质检查询.xlsx 并支持一键「Open Excel」',
        'zh-TW': '依 IMEI 查詢（Search by IMEI）：顯示質檢等級、完成時間與逐項明細，結果自動存為 *-質檢查詢.xlsx 並支援一鍵「Open Excel」',
        en: 'Search by IMEI: shows inspection grade, completion time, and itemized results, saved to *-质检查询.xlsx with one-click Open Excel',
        ja: 'IMEI 検索（Search by IMEI）：グレード・完了時刻・項目詳細を表示し、Excel へ自動保存（Open Excel で即開けます）',
        fr: 'Recherche par IMEI : affiche grade, heure et détail par test, enregistré en Excel avec bouton Open Excel',
        es: 'Búsqueda por IMEI: muestra grado, hora y detalle por prueba, guardado en Excel con botón Open Excel',
        it: 'Ricerca per IMEI: mostra grado, orario e dettaglio test, salvato in Excel con pulsante Open Excel',
      },
    },
    {
      src: docImg('desktop/15-report-search-excel.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': '按 Excel 批量查询（Search by Excel）：批量回填本地激活记录表，支持勾选「Force refresh」覆盖已有结果或点「Search all」全部拉取',
        'zh-TW': '依 Excel 批次查詢（Search by Excel）：批次回填本機啟用紀錄表，支援勾選「Force refresh」覆蓋已有結果或點「Search all」全部拉取',
        en: 'Search by Excel: batch-backfill activation Excel files, with Force refresh to overwrite existing results and Search all',
        ja: 'Excel 一括検索（Search by Excel）：アクティベーション Excel へ一括書き戻し。Force refresh や Search all に対応',
        fr: 'Recherche par Excel : remplissage en lot des fichiers d’activation avec Force refresh et Search all',
        es: 'Búsqueda por Excel: relleno en lote de archivos de activación con Force refresh y Search all',
        it: 'Ricerca da Excel: compilazione a lotti dei file di attivazione con Force refresh e Search all',
      },
    },
  ],

  'desktop-settings': [
    {
      src: docImg('desktop/06-settings-printer.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': '配置页面（Settings）：选择默认热敏打印机、一键「安装或修复标签打印机驱动」、绑定默认模板与自动打印，并在下方为不同打印机配置 DPI（203/300）',
        'zh-TW': '設定頁面（Settings）：選擇預設熱感應印表機、一鍵「安裝或修復標籤印表機驅動」、綁定預設範本與自動列印，並於下方配置各機型 DPI（203/300）',
        en: 'Settings: select default printer, run one-click "Install or repair label printer driver", choose default template & auto-print, and configure per-printer DPI (203 / 300)',
        ja: '設定（Settings）：既定プリンター選択、ワンクリックのドライバ導入／修復、既定テンプレート・自動印刷、プリンターごとの DPI（203 / 300）を設定できます',
        fr: 'Paramètres : sélectionnez l’imprimante par défaut, réparez le pilote en un clic, activez l’impression auto et réglez le DPI par imprimante (203 / 300)',
        es: 'Ajustes: elige la impresora predeterminada, instala/repara el controlador en un clic, configura auto-impresión y define el DPI por impresora (203 / 300)',
        it: 'Impostazioni: seleziona la stampante predefinita, installa/ripara il driver in un clic, imposta stampa automatica e profili DPI (203 / 300)',
      },
    },
  ],

  'desktop-template': [
    {
      src: docImg('desktop/07-template-editor.jpg'),
      frame: 'desktop',
      captions: {
        'zh-CN': '可视化模板编辑器（Template editor）：左侧拖拽字段（IMEI 条码、型号、颜色、电池健康、循环次数、S/N 条码等），中间实时预览画布尺寸与边距',
        'zh-TW': '視覺化範本編輯器（Template editor）：左側拖曳欄位（IMEI 條碼、型號、顏色、電池健康、循環次數、S/N 條碼等），中央即時預覽尺寸與邊距',
        en: 'Visual Template editor: drag fields from the left (IMEI barcode, Model, Color, Battery health, Cycle count, S/N barcode), preview exact mm canvas in the center, and save on the right',
        ja: 'テンプレート編集（Template editor）：左から項目（IMEI バーコード・モデル・カラー・バッテリー・S/N 等）を配置し、中央で mm 単位のレイアウトをリアルタイム確認できます',
        fr: 'Éditeur de modèles : glissez les champs à gauche (code-barres IMEI, modèle, couleur, batterie, S/N), prévisualisez le canevas en mm au centre et enregistrez à droite',
        es: 'Editor de plantillas: arrastra campos desde la izquierda (código IMEI, modelo, color, batería, S/N), previsualiza el lienzo en mm al centro y guarda a la derecha',
        it: 'Editor modelli: trascina i campi da sinistra (barcode IMEI, modello, colore, batteria, S/N), controlla l’anteprima in mm al centro e salva a destra',
      },
    },
  ],

  'desktop-print': [
    {
      src: docImg('desktop/08-label-printing.jpg'),
      frame: 'desktop',
      captions: {
        'zh-CN': '本地打标工作台（Label printing）：左侧展示设备直读参数并支持自动打印/自动激活/关机快捷操作，右侧核对最终标签预览后点击打印',
        'zh-TW': '本機打標工作台（Label printing）：左側顯示裝置直讀參數並支援自動列印／自動啟用／關機快捷操作，右側核對預覽後點擊列印',
        en: 'Label printing workspace: inspect live device readout & toggle Auto-print / Auto-activate / Auto-shutdown on the left, verify the rendered label preview on the right, then print',
        ja: 'ラベル印刷画面（Label printing）：左で直読み情報と自動印刷・自動アクティベーションを設定し、右のプレビューを確認して印刷を実行します',
        fr: 'Impression d’étiquettes : vérifiez les données USB et options automatiques à gauche, contrôlez l’aperçu final à droite puis lancez l’impression',
        es: 'Impresión de etiquetas: revisa la lectura USB y opciones automáticas a la izquierda, comprueba la vista previa a la derecha e imprime',
        it: 'Stampa etichette: controlla i dati USB e le opzioni automatiche a sinistra, verifica l’anteprima finale a destra e stampa',
      },
    },
  ],

  'desktop-mapping': [
    {
      src: docImg('desktop/10-model-mapping.jpg'),
      frame: 'desktop',
      captions: {
        'zh-CN': '型号映射（Model mapping）：支持在型号映射与容量映射间切换、按型号筛选，并点「Refresh」同步最新映射表',
        'zh-TW': '型號對照（Model mapping）：支援在型號對照與容量對照間切換、依型號篩選，並點「Refresh」同步最新對照表',
        en: 'Model mapping: switch between Model mapping and Storage mapping, filter by model, and click Refresh to sync',
        ja: 'モデル対応表（Model mapping）：モデル／容量対応表を切り替え、絞り込みや Refresh で最新表を同期できます',
        fr: 'Mappage modèles : basculez entre modèles et capacités, filtrez par modèle et cliquez sur Refresh pour synchroniser',
        es: 'Mapeo de modelos: alterna entre modelos y almacenamiento, filtra por modelo y pulsa Refresh para sincronizar',
        it: 'Mappatura modelli: passa tra modelli e capacità, filtra per modello e clicca Refresh per sincronizzare',
      },
    },
    {
      src: docImg('desktop/11-color-mapping.png'),
      frame: 'desktop',
      captions: {
        'zh-CN': '颜色映射（Color mapping）：将设备颜色代码映射为可读颜色名称，支持按型号与颜色筛选核对',
        'zh-TW': '顏色對照（Color mapping）：將裝置顏色代碼對照為可讀顏色名稱，支援依型號與顏色篩選核對',
        en: 'Color mapping: maps device color codes to readable color names, with Model and Color filters plus Refresh',
        ja: 'カラー対応表（Color mapping）：カラーコードを色名へ変換。モデル・カラーでの絞り込みと更新に対応',
        fr: 'Mappage couleurs : associe les codes couleur aux noms lisibles avec filtres Modèle/Couleur et Refresh',
        es: 'Mapeo de colores: traduce códigos de color a nombres legibles con filtros por modelo y color',
        it: 'Mappatura colori: traduce i codici colore in nomi leggibili con filtri Modello/Colore e Refresh',
      },
    },
  ],

  'desktop-logs': [
    {
      src: docImg('desktop/12-logs.jpg'),
      frame: 'desktop',
      captions: {
        'zh-CN': '运行日志（Logs）：实时显示连机、激活与打印日志，右上角支持「Auto-scroll」「Copy」「Clear」',
        'zh-TW': '執行日誌（Logs）：即時顯示連線、啟用與列印日誌，右上角支援「Auto-scroll」「Copy」「Clear」',
        en: 'Application log: live USB, activation, and print output with Auto-scroll, Copy, and Clear controls',
        ja: '動作ログ（Logs）：USB・アクティベーション・印刷ログをリアルタイム表示。Auto-scroll / Copy / Clear 対応',
        fr: 'Journaux (Logs) : suivi en direct USB, activation et impression avec Auto-scroll, Copy et Clear',
        es: 'Registros (Logs): salida en tiempo real de USB, activación e impresión con Auto-scroll, Copy y Clear',
        it: 'Log (Logs): output in tempo reale di USB, attivazione e stampa con Auto-scroll, Copy e Clear',
      },
    },
  ],
}

export const SCREENSHOT_UI_LABELS: Record<
  Locale,
  {
    galleryTitle: string
    clickToZoom: string
    closePreview: string
  }
> = {
  'zh-CN': {
    galleryTitle: '界面操作截图',
    clickToZoom: '点击放大查看',
    closePreview: '关闭预览',
  },
  'zh-TW': {
    galleryTitle: '介面操作截圖',
    clickToZoom: '點擊放大檢視',
    closePreview: '關閉預覽',
  },
  en: {
    galleryTitle: 'Interface Screenshots',
    clickToZoom: 'Click to zoom',
    closePreview: 'Close preview',
  },
  ja: {
    galleryTitle: '画面スクリーンショット',
    clickToZoom: 'クリックして拡大',
    closePreview: 'プレビューを閉じる',
  },
  fr: {
    galleryTitle: 'Captures d’écran',
    clickToZoom: 'Cliquer pour agrandir',
    closePreview: 'Fermer l’aperçu',
  },
  es: {
    galleryTitle: 'Capturas de pantalla',
    clickToZoom: 'Haz clic para ampliar',
    closePreview: 'Cerrar vista previa',
  },
  it: {
    galleryTitle: 'Schermate operative',
    clickToZoom: 'Clicca per ingrandire',
    closePreview: 'Chiudi anteprima',
  },
}
