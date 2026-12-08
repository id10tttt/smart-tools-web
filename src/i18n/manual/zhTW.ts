import type { ManualTranslation } from './types'

export const zhTWManual: ManualTranslation = {
  navLabel: '操作手冊',
  eyebrow: '新手操作手冊',
  title: 'Giggle 初次使用操作手冊',
  subtitle: '專為首次上手的作業人員編寫，依終端拆解首次啟動、權限準備、核心流程與異常排查步驟。',
  tocTitle: '手冊目錄',
  prerequisitesTitle: '開始前準備',
  expectedResultLabel: '預期結果',
  prevChapter: '上一章',
  nextChapter: '下一章',
  chapterPrefix: '第',
  books: {
    ios: {
      tabLabel: 'iOS 質檢軟體',
      badge: 'Giggle Check · iOS 16+',
      audience: '適用於首次使用 iOS 質檢端的質檢人員',
      title: 'iOS 質檢軟體操作手冊',
      intro: 'Giggle Check 採用引導式逐項檢測設計，新手無需記憶複雜順序，依畫面提示即可完成整機硬體、螢幕、音訊與外觀檢測並匯出報告。',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. 首次啟動與權限準備',
          title: '首次啟動與權限準備',
          lead: '安裝完成後，首次開啟應用需授予必要硬體權限，以確保各項感測器與相機檢測正常運行。',
          prerequisites: [
            '裝置系統需為 iOS 16 及以上，建議電量維持在 20% 以上。',
            '請先連接可用 Wi-Fi 並開啟藍牙，便於首項自動驗證通過。',
            '若需測試行動網路或 SIM 卡，請提前插入有效測試卡。',
          ],
          steps: [
            {
              title: '透過 App Store 安裝並開啟',
              detail: '使用非中國大陸地區 Apple ID 下載 Giggle Check 後點擊啟動。',
              result: '應用將自動進入首項「Wi-Fi 無線網路檢測」。',
            },
            {
              title: '允許系統硬體權限',
              detail: '過程中系統會依次詢問相機、麥克風、藍牙、區域網路與 Face ID 權限，請全數點選「允許」。',
              result: '後續拍照、錄音、藍牙與面容檢測皆可自動呼叫硬體。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '誤點「不允許」怎麼辦？',
            body: '請前往 iPhone「設定 → Giggle Check」，手動重新開啟相機、麥克風與藍牙權限後返回重測。',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. 介面導覽與進度控制',
          title: '介面導覽與進度控制',
          lead: '軟體預設按標準質檢順序自動推進，亦支援隨時檢視進度、跳過或單獨複測。',
          steps: [
            {
              title: '跟隨引導自動前進',
              detail: '每完成一項檢測（自動通過或點擊 Passed / Failed 後），畫面會自動切換至下一項目。',
            },
            {
              title: '左右滑動或點擊頂部箭頭切換',
              detail: '於檢測頁可直接左右滑動切換上一個／下一個質檢項，亦可點擊頂部標題兩側的左右箭頭（< / >）快速切換。',
            },
            {
              title: '開啟左上角進度目錄',
              detail: '點擊左上角選單展開完整目錄，即時掌握「已通過 / 未通過 / 已跳過 / 待檢測」狀態並一鍵跳轉。',
            },
            {
              title: '重測、跳過與備註紀錄',
              detail: '點擊右上角「Retest」重測當前項、「Skip」暫時跳過；底部「Enter remarks...」可填寫備註，判定 Failed 時可勾選具體不良原因。',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. 全部 43 項檢測清單',
          title: '全部檢測項目清單（共 43 項）',
          lead: 'Giggle Check 內建 8 大類共 43 項完整檢測，可於「Settings → Inspection Items」依需求開關；下方截圖僅為部分介面範例：',
          referenceTitle: '全量檢測項分類一覽（43 項）',
          references: [
            {
              label: '網路與無線通訊（5 項）',
              detail: '無線網路（Wi-Fi）、藍牙（Bluetooth）、SIM 識別、SIM 移除、NFC 檢測（NFC / NDEF）。',
            },
            {
              label: '螢幕顯示與觸控（3 項）',
              detail: '螢幕顯示（LCD 純色切換）、螢幕玻璃（黑屏查刮痕）、觸控（四邊與雙對角目標）。',
            },
            {
              label: '實體按鍵、震動與閃光燈（6 項）',
              detail: '電源鍵、音量加鍵、音量減鍵、操作按鈕（或靜音鍵）、震動馬達、閃光燈。',
            },
            {
              label: '生物辨識與感測器（6 項）',
              detail: '面容辨識（Face ID）、距離感應、加速度計、陀螺儀、螢幕旋轉、指南針。',
            },
            {
              label: '音訊輸出與三麥克風（7 項）',
              detail: '揚聲器、聽筒、揚聲器音質、聽筒音質、底部麥克風音質、後置麥克風音質、前置麥克風音質。',
            },
            {
              label: '四鏡頭成像與畫質（8 項）',
              detail: '前置相機、前置畫質、後置相機、後置畫質、超廣角相機、超廣角畫質、長焦相機、長焦畫質。',
            },
            {
              label: '前後影片錄製（2 項）',
              detail: '前置錄影（Front Video）、後置錄影（Rear Video）。',
            },
            {
              label: '整機外觀核查與分級（6 項）',
              detail: '螢幕外觀、邊框與背板、鏡頭外觀、連接埠與按鍵、電池外觀／狀態、外觀等級（A+ / A / A2 / B / C）。',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. 報告檢視與匯出',
          title: '結果保存、報告檢視與匯出',
          lead: '所有檢測資料即時儲存於本機，避免中途鎖屏或切換應用造成遺失。',
          steps: [
            {
              title: '核對彙總報告',
              detail: '全部完成後於彙總頁確認是否有遺漏的待檢測或已跳過項目。',
            },
            {
              title: '匯出質檢報告',
              detail: '點擊匯出即可透過 AirDrop、檔案或分享功能傳送報告留檔。',
            },
          ],
          callout: {
            tone: 'info',
            title: '本機儲存與離線可用',
            body: '除 Wi-Fi 連網測試外，其餘硬體檢測皆可離線執行，記錄預設僅儲存在本機。',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: '適用於倉儲收發、盤點、移庫與現場掃碼人員',
      title: 'Android 倉儲 PDA 操作手冊',
      intro: 'Giggle PDA 專為工業手持掃碼終端打造，支援實體掃碼鍵與相機雙模式，涵蓋盤點、調撥、揀貨打包與質檢維修。',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. 首次安裝與登入',
          title: '首次安裝、權限開啟與登入',
          lead: '於新 PDA 完成安裝與登入即可投入現場作業。',
          prerequisites: [
            'Android 8.0（API 26）以上，並連接倉儲 Wi-Fi。',
            '備妥企業帳號或管理員產生的 PDA 掃碼登入 QR Code。',
          ],
          steps: [
            {
              title: '解壓安裝首次安裝檔',
              detail: '掃描本頁 Android QR Code 下載檔案；若為 .zip 請解壓縮後點擊 giggle.apk 安裝，並允許「安裝未知來源應用程式」。',
            },
            {
              title: '登入工作台',
              detail: '輸入帳號密碼或使用掃碼登入票據進入首頁工作台。',
              result: '首頁頂部顯示目前作業人員與倉庫資訊。',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. 掃碼規範與防重複',
          title: '掃碼方式與防重複機制',
          lead: '熟悉實體掃碼鍵與提示音可有效降低批量掃貨的誤掃率。',
          steps: [
            {
              title: '實體掃碼鍵（推薦）',
              detail: '進入業務頁後直接按壓 PDA 掃描鍵對準條碼即可錄入。',
            },
            {
              title: '相機掃碼輔助',
              detail: '遇到螢幕條碼或磨損標籤時，可點擊頁面相機圖示切換鏡頭掃描。',
            },
            {
              title: '提示音與防重提醒',
              detail: '成功掃入發出短提示音；重複掃碼時觸發專屬警示音並高亮提示。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '實體掃描鍵無反應？',
            body: '請檢查 PDA 系統內建的「掃描設定」，確認已啟用掃描服務並設為廣播輸出（Broadcast）。',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. 核心業務模組速查',
          title: '倉儲與現場核心模組速查',
          lead: '依現場崗位分工，快速找到對應作業模組：',
          referenceTitle: '業務模組列表',
          references: [
            {
              label: 'IMEI 查詢 / 庫存查詢 / 待發分析',
              detail: '掃碼即查單機庫位、成色、狀態與歷史流轉，並檢視待出貨清單。',
            },
            {
              label: '庫存盤點 / 調撥移庫 / 越庫作業',
              detail: '選定庫位後連續掃碼完成盤點核對、跨庫移庫與越庫收發。',
            },
            {
              label: '銷售留貨 / 銷售打包 / 採購退貨',
              detail: '依訂單掃描配貨、留貨鎖定、出貨打包或不良品採退。',
            },
            {
              label: '質檢登錄 / 分級 / 維修 / IMEI 打標',
              detail: '現場直接錄入質檢、分級與維修紀錄，並支援即時列印 IMEI 標籤。',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. 草稿、日誌與更新',
          title: '本機草稿、執行日誌與自動升級',
          lead: '內建草稿保護、200 筆本機日誌與簽章校驗更新機制。',
          steps: [
            {
              title: '本機草稿防遺失',
              detail: '未提交的掃描清單自動保存於本機草稿，網路恢復後可接續提交。',
            },
            {
              title: '檢視與複製執行日誌',
              detail: '前往「我的 → 執行日誌」可查看或一鍵複製最近 200 筆日誌供技術支援排查。',
            },
            {
              title: 'App 內自動更新',
              detail: '有新版本時系統自動下載並校驗 SHA-256 與簽章，確認安裝即可完成升級。',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: '桌面端（免登入）',
      badge: '免登入工具模式 · macOS / Win / Linux',
      audience: '適用於無需企業帳號、僅使用本機連接與打標功能的初次使用者',
      title: '桌面端操作手冊（免登入模式）',
      intro: '本手冊專注於桌面端「免登入使用」情境，引導你在不登入內部帳號的情況下，完成 USB 裝置直讀、啟用重置與本機標籤列印。',
      chapters: [
        {
          id: 'desktop-entry',
          navTitle: '1. 進入免登入模式與範圍',
          title: '啟動軟體並進入免登入工具視窗',
          lead: '安裝完成首次啟動 Giggle 桌面端，無需帳號即可進入獨立工具視窗。',
          prerequisites: [
            'macOS 請先將 Giggle.app 拖入應用程式資料夾；Windows 執行 GiggleSetup.exe；Linux 解壓後執行 ./giggle/giggle。',
            'Linux 連接 iOS 裝置需先安裝 libimobiledevice 與 usbmuxd。',
          ],
          steps: [
            {
              title: '點擊「免登入使用」',
              detail: '於登入畫面直接點擊「免登入使用」，無需輸入帳號或伺服器位址。',
              result: '開啟獨立工具視窗，左側僅顯示免登入開放之本機工具。',
            },
          ],
          referenceTitle: '免登入模式功能邊界',
          references: [
            {
              label: '開放功能',
              detail: 'iDevice 直連讀取、啟用與重置、本機打標、範本設定、基礎設定與本機日誌。',
            },
            {
              label: '不涉及之內部功能',
              detail: '不查詢內部庫存、不拉取線上列印佇列、不呼叫伺服器產品映射，亦不產生內部產品編號。',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '2. USB 連接與裝置直讀',
          title: '透過 USB 連接裝置並讀取資訊（iDevice）',
          lead: '連接裝置後自動讀取硬體資訊，並搭配內建型號顏色表顯示。',
          steps: [
            {
              title: '連接傳輸線並點擊信任',
              detail: '使用具備傳輸功能的 USB 線連接電腦與 iOS 裝置，首次連接請於手機端點擊「信任這部電腦」。',
            },
            {
              title: '檢視直讀參數',
              detail: '於「iDevice」頁面核對型號、容量、顏色、序號（SN）、IMEI 與電池狀態。',
              result: '已知機型自動對應內建型號顏色名稱；未知新機型保留裝置直讀原文。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '裝置未出現在列表中？',
            body: '請確認傳輸線支援資料傳輸、Windows 已安裝 Apple 行動裝置驅動、Linux 已啟動 usbmuxd 服務，並重新插拔點擊「信任」。',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '3. 裝置啟用與重置',
          title: '執行裝置啟用與重置流程',
          lead: '針對待初始化裝置，可於桌面端輔助完成啟用或重置。',
          steps: [
            {
              title: '進入「啟用與重置」',
              detail: '勾選已就緒的裝置並點擊啟用或重置，過程中請勿拔除傳輸線。',
              result: '進度即時顯示於介面並自動寫入本機日誌。',
            },
          ],
          callout: {
            tone: 'info',
            title: '關於網路需求',
            body: '免登入模式不連線至內部系統，但 Apple 裝置啟用本身需連線至官方伺服器，請保持電腦連網。',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '4. 印表機、範本與本機打標',
          title: '設定印表機並完成本機打標',
          lead: '首次列印前完成印表機與範本設定，即可直接依直讀資料列印標籤。',
          steps: [
            {
              title: '於「設定」指定熱感應印表機',
              detail: '選擇已安裝驅動的標籤印表機並確認紙張規格後儲存。',
            },
            {
              title: '於「範本設定」自訂版面',
              detail: '勾選需列印的欄位（型號、容量、顏色、IMEI 條碼、序號等）並儲存範本。',
            },
            {
              title: '於「打標」預覽並列印',
              detail: '選取已連接裝置，核對右側預覽無誤後點擊列印，紀錄可於「日誌」查詢。',
              result: '印表機立即輸出標籤。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '批次列印前請先試印 1 張',
            body: '免登入模式不會產生內部產品編號，未知型號將顯示直讀原文，建議先試印確認排版無誤再大量列印。',
          },
        },
      ],
    },
  },
}
