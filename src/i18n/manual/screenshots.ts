import { DOCS_IMAGE_BASE_URL } from '../../config/releases'
import type { Locale } from '../types'

const docImg = (path: string) => `${DOCS_IMAGE_BASE_URL}/${path}`

export type ScreenshotFrame = 'desktop' | 'mobile' | 'compact'

export interface ChapterScreenshot {
  src: string
  frame: ScreenshotFrame
  captions: Record<Locale, string>
}

export const CHAPTER_SCREENSHOTS: Record<string, ChapterScreenshot[]> = {
  'ios-setup': [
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
        'zh-CN': 'LCD 屏幕坏点检查：点击按钮循环切换 RGB 纯色背光排查屏幕缺陷，底部可填写备注并判定 Failed / Passed',
        'zh-TW': 'LCD 螢幕壞點檢查：點擊按鈕循環切換 RGB 純色背光排查缺陷，底部可填寫備註並判定 Failed / Passed',
        en: 'LCD check: tap to cycle through solid RGB colors to inspect screen defects, add remarks, and mark Failed or Passed',
        ja: 'LCD 検査：タップして RGB 単色表示を切り替え、画面不良を確認。備考入力と Failed / Passed 判定を行えます',
        fr: 'Test LCD : appuyez pour faire défiler les couleurs RVB, ajoutez une remarque et validez Failed / Passed',
        es: 'Prueba LCD: pulsa para alternar colores RGB sólidos, añade observaciones y marca Failed o Passed',
        it: 'Test LCD: tocca per scorrere i colori RGB pieni, aggiungi note e seleziona Failed o Passed',
      },
    },
    {
      src: docImg('ios/06-touchscreen.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '触屏灵敏度测试：黑底四边与双对角全覆盖目标圆点，手指依次划过全部目标点后自动判定通过',
        'zh-TW': '觸控靈敏度測試：黑底四邊與雙對角全覆蓋目標圓點，手指依序滑過全部目標點後自動判定通過',
        en: 'Touchscreen test: swipe across all edge and diagonal target dots on the black canvas — passes automatically once every target is hit',
        ja: 'タッチパネル検査：黒画面の四辺と対角線上のターゲットをすべてなぞり終えると自動合格になります',
        fr: 'Test tactile : faites glisser le doigt sur tous les points des bords et diagonales pour valider automatiquement',
        es: 'Prueba táctil: desliza el dedo por todos los puntos en bordes y diagonales para aprobar automáticamente',
        it: 'Test touchscreen: scorri su tutti i punti lungo bordi e diagonali per superare automaticamente',
      },
    },
    {
      src: docImg('ios/07-audio-outputs.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '音频输出检测（Audio outputs）：分别测试扬声器（Speaker）与听筒（Earpiece），支持播放测试音与录音回放确认',
        'zh-TW': '音訊輸出檢測（Audio outputs）：分別測試揚聲器（Speaker）與聽筒（Earpiece），支援播放測試音與錄音回放確認',
        en: 'Audio outputs: test Speaker and Earpiece separately with built-in test sound playback and microphone recording replay',
        ja: '音声出力検査（Audio outputs）：スピーカーと受話口を個別にテストし、テスト音再生と録音再生で確認できます',
        fr: 'Sorties audio : testez haut-parleur et écouteur séparément avec lecture de son test et réécoute d’enregistrement',
        es: 'Salidas de audio: prueba altavoz y auricular por separado con sonido de prueba y reproducción de grabación',
        it: 'Uscite audio: testa altoparlante e capsula separatamente con suono di prova e riascolto registrazione',
      },
    },
    {
      src: docImg('ios/08-accelerometer.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '重力加速度传感器（Accelerometer）：倾斜手机使 Giggle 笑脸小球触碰三边即可验证传感器响应正常',
        'zh-TW': '重力加速度感測器（Accelerometer）：傾斜手機使 Giggle 笑臉小球觸碰三邊即可驗證感測器正常',
        en: 'Accelerometer: tilt the iPhone so the Giggle smiley ball touches three sides to verify motion sensor response',
        ja: '加速度センサー（Accelerometer）：本体を傾けて Giggle ボールを 3 辺に当て、モーションセンサーの応答を確認します',
        fr: 'Accéléromètre : inclinez l’iPhone pour que la bille Giggle touche trois côtés et valide le capteur',
        es: 'Acelerómetro: inclina el iPhone para que la bola Giggle toque tres lados y verificar el sensor',
        it: 'Accelerometro: inclina l’iPhone facendo toccare tre lati alla sfera Giggle per verificare il sensore',
      },
    },
    {
      src: docImg('ios/09-nfc-test.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': 'NFC 检测：将 NFC 标签贴近手机顶部，调用 iOS 原生「Ready to Scan」弹窗完成 NFC / NDEF 读取测试',
        'zh-TW': 'NFC 檢測：將 NFC 標籤貼近手機頂部，呼叫 iOS 原生「Ready to Scan」視窗完成 NFC / NDEF 讀取測試',
        en: 'NFC Test: hold an NFC tag near the top of the phone to trigger native iOS "Ready to Scan" verification for NFC / NDEF',
        ja: 'NFC テスト：端末上部に NFC タグをかざし、iOS 標準の「Ready to Scan」シートで NFC / NDEF 読取を検証します',
        fr: 'Test NFC : approchez un tag NFC du haut du téléphone pour valider la lecture NFC / NDEF via la fenêtre iOS native',
        es: 'Prueba NFC: acerca una etiqueta NFC a la parte superior del teléfono para validar NFC / NDEF con el diálogo nativo de iOS',
        it: 'Test NFC: avvicina un tag NFC alla parte superiore del telefono per verificare NFC / NDEF con la finestra nativa iOS',
      },
    },
    {
      src: docImg('ios/10-rear-camera.jpg'),
      frame: 'mobile',
      captions: {
        'zh-CN': '后置多焦段摄像头检测（Rear Camera）：支持 1x / 2x / 5x 镜头切换与实拍画质确认',
        'zh-TW': '後置多焦段鏡頭檢測（Rear Camera）：支援 1x / 2x / 5x 鏡頭切換與實拍畫質確認',
        en: 'Rear Camera: switch across 1x / 2x / 5x lenses, capture test photos, and inspect focus and clarity',
        ja: '背面カメラ検査（Rear Camera）：1x / 2x / 5x の各レンズを切り替えて撮影・画質確認ができます',
        fr: 'Caméra arrière : basculez entre les objectifs 1x / 2x / 5x, prenez des clichés et vérifiez la netteté',
        es: 'Cámara trasera: cambia entre lentes 1x / 2x / 5x, toma fotos de prueba y revisa el enfoque',
        it: 'Fotocamera posteriore: passa tra obiettivi 1x / 2x / 5x, scatta foto di prova e verifica messa a fuoco',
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

  'desktop-print': [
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
