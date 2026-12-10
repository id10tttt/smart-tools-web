import {
  ACTIVATE_EXCEL_SAMPLE_COLUMNS,
  ACTIVATE_EXCEL_SAMPLE_FILE,
  ACTIVATE_EXCEL_SAMPLE_ROWS,
  ACTIVATE_EXCEL_SAMPLE_SHEET,
} from './samples'
import type { ManualTranslation } from './types'

export const zhTWManual: ManualTranslation = {
  navLabel: '操作手冊',
  eyebrow: '操作手冊',
  title: 'Giggle 使用手冊',
  subtitle: '依裝置查操作：安裝設定、日常流程與常見問題，精簡直達重點。',
  tocTitle: '目錄',
  prerequisitesTitle: '準備',
  expectedResultLabel: '結果',
  prevChapter: '上一章',
  nextChapter: '下一章',
  chapterPrefix: '第',
  books: {
    ios: {
      tabLabel: 'iOS 質檢',
      badge: 'Giggle Check · iOS 16+',
      audience: 'iPhone 質檢員',
      title: 'iOS 質檢手冊',
      intro: '內建 43 項硬體與外觀檢測，支援自動推進、桌面端 USB 下發方案、離線快取與自動上傳。',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. 安裝與權限',
          title: '安裝與首次權限',
          lead: '裝完打開先放行 3 項權限即可開始檢測。',
          prerequisites: [
            'iOS 16 以上，建議電量 20% 以上。',
            '連好 Wi-Fi、開藍牙；測通話與卡槽需插測試卡。',
          ],
          steps: [
            {
              title: '安裝 App',
              detail: '用非中國大陸區 Apple ID 在 App Store 下載 Giggle Check；也可直接透過 Giggle 桌面端 USB 自動安裝（裝完會自動寫入機身資訊與質檢方案，免手動設定）。',
            },
            {
              title: '首次放行權限',
              detail: '啟動時依序允許「藍牙」「相機」「麥克風」權限。',
              result: '放行後自動進入檢測頁（預設從 Wi-Fi 開始）。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '權限誤點「不允許」？',
            body: '到 iPhone「設定 → Giggle Check」重新開啟對應權限，再回 App 重測。',
          },
        },
        {
          id: 'ios-settings',
          navTitle: '2. 設定與質檢方案',
          title: '設定與質檢方案（Settings）',
          lead: '底部切到「Settings」設定質檢方案、檢測項開關、允許分級與上傳位址。',
          steps: [
            {
              title: '外觀與語言',
              detail: '支援深淺色切換及 6 種語言（跟隨系統、簡中、繁中香港、英、法、西），僅影響 App 介面，不改系統語言。',
            },
            {
              title: '質檢方案與檢測項',
              detail: '「Inspection Plans」可線上拉取方案，或由桌面端 USB 直接下發；「Inspection Items」支援依需求開關 43 項檢測，連動項（如相機+畫質、音訊+音質、三麥克風）自動成組開關。',
            },
            {
              title: '允許分級與上傳設定',
              detail: '「Allowed Grades」勾選可選成色（A+ / A / A2 / B / C）；「Upload URL」填 HTTP/HTTPS 接收位址，「Automatic Upload」預設開啟；底部「Phone Information」可看桌面端同步過來的 IMEI、序號與電池健康度。',
            },
          ],
        },
        {
          id: 'ios-flow',
          navTitle: '3. 進度主頁與操作',
          title: '進度主頁與檢測操作',
          lead: '有未測項時打開 App 會直接續測；每測完一項自動跳下一項。',
          steps: [
            {
              title: '主頁（Test Progress）',
              detail: '頂部顯示機型、容量與進度。「Resume」繼續下一項，「Retest」清空重測。點待測項直接進，點已測項可單獨重測，長按任一項可直接 Skip。',
            },
            {
              title: '切項與防誤改',
              detail: '頁面左右滑動，或點頂部「< / >」切換；點左上角選單回進度列表。滑到已測項會顯示唯讀結果，避免誤操作覆蓋。',
            },
            {
              title: '重測與跳過',
              detail: '右上角「Retest」重測目前項目，「Skip」跳過。連動項（如電源+音量上、相機+畫質、音訊+音質）會成組重測。',
            },
            {
              title: '備註與不良判定',
              detail: '底部可隨時填「Enter remarks...」（切走保留草稿）。硬體項點「Failed」會彈出「Quality issues」，至少選一個不良原因或填備註才能確認；外觀 5 項直接在頁面勾選不良。',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '4. 硬體檢測與判定標準',
          title: '硬體檢測清單與判定標準（37 項）',
          lead: '涵蓋 37 項硬體檢測（啟用項依質檢方案設定；無長焦機型自動跳過長焦兩項）。各項通過／異常標準如下：',
          referenceTitle: '硬體分類與通過／異常標準',
          references: [
            {
              label: '網路、SIM 與 NFC（5 項）',
              detail: 'Wi-Fi／藍牙自動過；SIM 辨識可撥號測通話（無訊號／不讀卡判 Failed）；SIM 移除確認取卡（無卡槽 eSIM 機自動跳過）；NFC 貼標籤自動過（不辨識判 Failed）。',
            },
            {
              label: '螢幕與觸控（3 項）',
              detail: 'LCD 切白／紅／綠／藍查螢幕：無壞點、亮斑、暗斑、發黃、烙印或閃爍算通過；玻璃黑屏查明顯刮痕；觸控劃完四邊與雙對角全回應不斷觸自動過。',
            },
            {
              label: '按鍵、震動與閃光燈（6 項）',
              detail: '電源鍵 + 音量上一起按截圖同時過；音量下、操作按鈕／靜音鍵按壓觸發自動過。手感清脆不卡頓、震動乾脆無異音、閃光燈正常點亮算通過；卡鍵／塌陷／失靈／微弱判 Failed。',
            },
            {
              label: '面容與感測器（6 項）',
              detail: 'TrueDepth（Face ID）對準方框自動過（無手動通過，無法辨識判 Failed）；加速度計、陀螺儀讓小球碰 3 邊自動過；指南針、距離感應、旋轉回應準確無卡頓算通過。',
            },
            {
              label: '音訊與三麥克風（7 項）',
              detail: '揚聲器、聽筒及底／後／前三個麥克風需播完／錄完才解鎖 Passed。聲音清晰宏亮無雜音算通過；無聲、偏小、破音、沙啞或電流聲判 Failed。',
            },
            {
              label: '四鏡頭與錄影（10 項）',
              detail: '前／後／超廣角／長焦拍完自動進畫質覆核；前後錄影回放滿 1 秒解鎖 Passed。畫面清晰、對焦快、色彩正常且影音同步算通過；出現黑斑／灰點、浮水印、起霧、抖動、無法對焦、黑屏或偏色判 Failed。',
            },
          ],
        },
        {
          id: 'ios-appearance',
          navTitle: '5. 外觀、電池與分級',
          title: '外觀核查、電池與分級（6 項）',
          lead: '外觀 5 項直接在頁面勾選不良；有勾選時自動停用 Passed，僅點 Failed 確認，無不良直接點 Passed。',
          referenceTitle: '外觀與電池核查要點',
          references: [
            {
              label: '螢幕外觀（Screen）',
              detail: '無裂痕、無異常拋光、貼合平整算通過；出現蓋板破損、拋光痕、頂屏／鼓包、翹屏依項勾選並判 Failed。',
            },
            {
              label: '邊框與背板（Frame and back）',
              detail: '原裝無變形、無明顯磕碰掉漆算通過；有噴漆、換殼、背蓋翹起、明顯磕碰掉漆或邊框刮痕依項勾選。',
            },
            {
              label: '鏡頭與介面按鍵（2 項）',
              detail: '鏡頭圈無補漆刮花、充電口無嚴重磨損且防塵網完好算通過；有鏡頭圈補漆、充電口磨損或防塵網破損依項勾選。',
            },
            {
              label: '電池核查（Battery）',
              detail: '頂部自動顯示桌面端同步的健康度與循環次數。健康度達標、循環未超限且充放電正常算通過；低於標準、超 800 次循環、不充電／無線充異常、鼓包、掉電發熱或異常重啟依項勾選。',
            },
            {
              label: '外觀分級（Appearance grade）',
              detail: '依公司成色標準從允許選項（如 A+ / A / A2 / B / C）選定最終等級後點 Passed。',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '6. 報告、上傳與匯出',
          title: '報告檢視、上傳與匯出',
          lead: '每測完一項即時存本機，鎖定螢幕或切背景不掉進度。',
          steps: [
            {
              title: '檢視報告（View Report）',
              detail: '全項測完後底部出現「View Report」與「Upload Report」。報告預設將 Failed 項排在最前，頂部可展開核對 IMEI、序號、電池健康度與循環次數。',
            },
            {
              title: '自動與手動上傳',
              detail: '開啟「Automatic Upload」時，測完自動 POST 到設定的 Upload URL。斷網不遺失，報告留在本地佇列，恢復連線後打開 App 會自動補傳。',
            },
            {
              title: '匯出 JSON',
              detail: '報告頁底部支援「全螢幕預覽」「複製 JSON」「AirDrop／系統分享匯出 JSON」以及查看原始上傳 Payload。',
            },
          ],
          callout: {
            tone: 'info',
            title: '支援離線測機',
            body: '除 Wi-Fi 與線上上傳外，其餘項目全程可離線完成；恢復網路後待傳佇列自動補傳。',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: '倉庫收發、盤點、移庫與掃碼',
      title: 'Android PDA 手冊',
      intro: '支援實體掃碼鍵與鏡頭掃碼，涵蓋收貨、盤點、調撥、揀貨打包與現場質檢打標。',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. 安裝與登入',
          title: '安裝與登入',
          lead: '裝完 APK 登入帳號即可作業。',
          prerequisites: [
            'Android 8.0+，已連倉庫 Wi-Fi。',
            '準備好作業帳號，或管理員產生的掃碼登入 QR Code。',
          ],
          steps: [
            {
              title: '解壓安裝',
              detail: '掃本頁 QR Code 下載安裝檔；若為 .zip 先解壓，點 giggle.apk 安裝並允許「安裝未知應用程式」。',
            },
            {
              title: '登入工作台',
              detail: '輸入帳號密碼，或點掃碼登入掃後台／桌面端 QR Code。',
              result: '進入首頁工作台，頂部顯示目前操作員與倉庫。',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. 掃碼與防重',
          title: '掃碼方式與防重提示',
          lead: '進業務頁直接按實體鍵掃，不用先點輸入框。',
          steps: [
            {
              title: '實體掃碼鍵（推薦）',
              detail: '按下側面或正面掃描鍵對準條碼／IMEI 自動帶入。',
            },
            {
              title: '鏡頭掃碼',
              detail: '掃螢幕碼或破損條碼不便時，點頁面相機圖示切鏡頭掃。',
            },
            {
              title: '聽音辨重',
              detail: '正常掃入短提示音並高亮；重複掃碼會響告警音並彈窗攔截。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '按掃碼鍵沒反應？',
            body: '打開 PDA 內建「掃描工具 / Scanner Settings」，確認掃描服務已開，輸出模式設為廣播（Broadcast）或鍵盤輸入。',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. 業務模組速查',
          title: '業務模組速查',
          lead: '依崗位進入對應模組：',
          referenceTitle: '主要模組',
          references: [
            {
              label: 'IMEI 查詢／庫存查詢／待發分析',
              detail: '掃碼查庫位、成色、狀態與流轉紀錄，查看待發彙總。',
            },
            {
              label: '盤點／調撥移庫／越庫作業',
              detail: '選庫位後連掃實盤、移庫或越庫收發，自動校驗庫位。',
            },
            {
              label: '銷售留貨／銷售打包／採購退貨',
              detail: '依單配貨鎖庫、覆核打包，或掃描退回異常來料。',
            },
            {
              label: '質檢錄入／定級／維修／打標',
              detail: '現場錄質檢、成色與維修狀態，支援一鍵補打 IMEI 標籤。',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. 草稿、日誌與更新',
          title: '本地草稿、日誌與更新',
          lead: '弱網斷網不掉資料，報錯可一鍵提日誌。',
          steps: [
            {
              title: '草稿自動儲存',
              detail: '批次掃碼時切背景或斷網，已掃明細存本地草稿，重進可繼續提交。',
            },
            {
              title: '匯出執行日誌',
              detail: '報錯時進「我的 → 執行日誌」（保留最近 200 筆），點「複製」傳給技術支援。',
            },
            {
              title: '應用內更新',
              detail: '偵測到新版本後自動下載並做 SHA-256 與簽章驗證，確認安裝即可。',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: '桌面端（免登入）',
      badge: '免登入模式 · macOS / Win / Linux',
      audience: '驗機、啟用重置與本機打標',
      title: '桌面端手冊（免登入模式）',
      intro: '不用登帳號，直接做 USB 讀機、批次啟用／重置、推 Giggle Check、編範本與本機打標。',
      chapters: [
        {
          id: 'desktop-install',
          navTitle: '1. 三系統安裝方式',
          title: '安裝方式（macOS / Windows / Linux）',
          lead: '從本頁下載對應系統安裝檔，首次裝好後軟體內建自動更新。',
          steps: [
            {
              title: 'macOS（Apple Silicon / Intel）',
              detail: '先點左上角  →「關於這台 Mac」看晶片：M 系列下 arm64，Intel 下 x86_64。雙擊 .dmg，將 Giggle.app 拖進「應用程式」開啟即可（已簽章公證）。',
            },
            {
              title: 'Windows（Win 10 / 11 64位元）',
              detail: '執行 GiggleSetup.exe 依指示安裝（也可下載可攜 ZIP 解壓即用）。連 iPhone 讀機前，確認電腦已安裝 Apple 行動裝置驅動（安裝 iTunes 或 Apple Devices）。',
            },
            {
              title: 'Linux（Ubuntu / Debian x86_64）',
              detail: '解壓 ZIP 後在終端機執行 ./giggle/giggle。如需 USB 連 iOS 裝置，先安裝相依套件：sudo apt install libimobiledevice-utils libimobiledevice6 usbmuxd，並確認 usbmuxd 執行中。',
            },
          ],
          callout: {
            tone: 'info',
            title: '後續升級',
            body: '桌面端內建 SHA-256 驗證與自動更新，有新版本時在軟體內確認即可升級，免重複安裝。',
          },
        },
        {
          id: 'desktop-entry',
          navTitle: '2. 軟體介紹與免登入入口',
          title: '軟體介紹與免登入入口',
          lead: 'Giggle 桌面端整合驗機、批次啟用重置與熱感應打標；免內部帳號，開啟即用免登入工具模式。',
          steps: [
            {
              title: '進免登入視窗',
              detail: '登入頁點右下角「Use without signing in（免登入使用）」開啟工具主視窗；若只讀機或啟用，登入頁頂欄即可直接開「iDevice」與「Activate & Reset」。',
            },
            {
              title: '語言與多分頁',
              detail: '頂欄可切 7 種語言與深淺色；已開分頁右鍵支援「關閉其他」或「關閉全部」。關主視窗前需先關掉已開分頁。',
            },
          ],
          referenceTitle: '免登入開放模組',
          references: [
            {
              label: '可用模組',
              detail: '頂欄「iDevice」「啟用與重置」；左側「打標」「範本設定」「型號對照」「顏色對照」「設定」「日誌」。',
            },
            {
              label: '不包含',
              detail: '不連內部 ERP 庫存、不拉線上列印佇列，也不產生內部產品編碼。',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '3. USB 讀機（iDevice）',
          title: 'USB 讀機（iDevice）',
          lead: '插線自動辨識，分階段讀取整機參數，免手動重新整理。',
          steps: [
            {
              title: '連線並信任',
              detail: '用傳輸線連 iPhone，手機端點「信任」並輸入密碼。列表自動顯示型號、容量、顏色、UDID、IMEI/IMEI2、序號、iOS 版本、電池健康度與循環次數。',
            },
            {
              title: '查看詳情與原始 JSON',
              detail: '點「查看詳情」可看 ECID、卡槽狀態、基頻、主機板／鏡頭／螢幕等元件序號；視窗支援檢視完整 JSON 或在文字編輯器開啟。',
            },
            {
              title: '快捷跳轉',
              detail: '卡片上可直接點「啟用」或「重置」，帶著目前裝置進入批次視窗。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '插線沒反應？',
            body: '換條支援資料傳輸的線；Windows 確認已裝 Apple 行動裝置驅動；Linux 確認 usbmuxd 執行中；仍不出裝置點「重新偵測」或重插再點信任。',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '4. 批次啟用與初始化',
          title: '批次啟用與初始化（Activate）',
          lead: '最多 8 台同時處理，頂部統計本小時／上小時／今日台數，紀錄自動存本機 Excel。',
          steps: [
            {
              title: '填好基礎設定',
              detail: '頂部選裝置語言（8 種）、填批次號（歸檔至 auto_activate/日期-批次.xlsx）、選或填 Wi-Fi 帳密。',
            },
            {
              title: '勾選自動化開關',
              detail: '依需求勾「自動啟用」（自動跳過開機引導，遇啟用鎖立刻提示）、「自動推送 Wi-Fi」、「自動安裝軟體」（USB 裝 Giggle Check 並同步所選質檢方案與本機參數）、「啟用後關機」。',
            },
            {
              title: '單卡標註與初始化',
              detail: '每張卡片可標等級、編號、備註並一鍵「列印標籤」；若手機已裝 Giggle Check，點底部「初始化」可直接下發最新方案與機身資訊，不用重裝。',
            },
          ],
          directoryGuide: {
            title: '自動啟用 Excel 歸檔目錄與各系統查找方式',
            items: [
              {
                os: 'macos',
                label: 'macOS',
                path: '~/Library/Application Support/Giggle/auto_activate/',
                shortcut: '⌘ + Shift + G',
                howToOpen: '開啟 Finder → 選單列點「前往 → 前往檔案夾…」→ 貼上上方路徑按 Enter 即可直達。',
              },
              {
                os: 'windows',
                label: 'Windows',
                path: '%LOCALAPPDATA%\\Giggle\\auto_activate\\',
                altPath: '實際路徑：C:\\Users\\<使用者名稱>\\AppData\\Local\\Giggle\\auto_activate\\',
                shortcut: 'Win + R',
                howToOpen: '按 Win + R 開啟「執行」，貼上上方路徑按 Enter；或在檔案總管網址列直接貼上開啟。',
              },
              {
                os: 'linux',
                label: 'Linux',
                path: '~/.local/share/Giggle/auto_activate/',
                altPath: '若設定了 $XDG_DATA_HOME，則位於 $XDG_DATA_HOME/Giggle/auto_activate/',
                shortcut: 'Ctrl + H',
                howToOpen: '在檔案管理員按 Ctrl + H 顯示隱藏目錄後依序進入，或在終端機執行 xdg-open ~/.local/share/Giggle/auto_activate。',
              },
            ],
            namingLabel: '檔案命名與自訂目錄',
            namingDetail: '未填批次號產生「YYYY-MM-DD.xlsx」（如 2026-12-10.xlsx），有填批次號產生「YYYY-MM-DD-批次號.xlsx」。若曾在左側「設定 → 資料目錄」修改過路徑，前往該目錄下的 auto_activate 檔案夾即可。',
          },
          sampleTable: {
            title: '自動產生 Excel 資料範例（左右滑動檢視全部 19 欄）',
            subtitle: '每啟用或讀取一台裝置會自動寫入一列，包含基本參數、電池健康與循環次數、時間戳記及完整 DeviceInfo JSON（點最後一欄「JSON」可展開檢視與複製）。',
            fileName: ACTIVATE_EXCEL_SAMPLE_FILE,
            sheetName: ACTIVATE_EXCEL_SAMPLE_SHEET,
            columns: ACTIVATE_EXCEL_SAMPLE_COLUMNS,
            rows: ACTIVATE_EXCEL_SAMPLE_ROWS,
          },
          callout: {
            tone: 'info',
            title: '連線說明',
            body: '啟用需連蘋果伺服器，安裝 Giggle Check 與拉取質檢方案需聯網。',
          },
        },
        {
          id: 'desktop-reset',
          navTitle: '5. 批次重置（抹機）',
          title: '批次重置裝置（Reset）',
          lead: '在「啟用與重置」視窗頂部切到「重置裝置」，可離線批次清空 iPhone。',
          steps: [
            {
              title: '手動批次重置',
              detail: '勾選目標裝置（或點全選），點「重置所選」並在彈窗二次確認。抹機預設保留 eSIM 行動方案。',
            },
            {
              title: '自動重置模式',
              detail: '勾選「自動重置」後，插線辨識即自動抹機（與自動啟用／自動裝軟體互斥，勾選後會自動關閉啟用側自動開關）。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '無法復原',
            body: '抹機會清空手機本機資料，開啟「自動重置」前請務必確認工位不會誤插非待抹裝置。',
          },
        },
        {
          id: 'desktop-report-query',
          navTitle: '6. 質檢報告查詢與回填',
          title: '質檢報告查詢與 Excel 回填',
          lead: '在「啟用與重置」視窗底部點「查詢質檢報告」，可單機查結果或批次回填至本機 Excel。',
          steps: [
            {
              title: '依 IMEI 單查',
              detail: '輸入 15 位 IMEI，軟體會先在本機 auto_activate/*.xlsx 比對序號（未找到或有重複時手動補填），查詢後顯示等級、備註、完成時間與逐項明細。',
            },
            {
              title: '批次回填 Excel',
              detail: '選擇一份或多份 auto_activate/*.xlsx 檔案，可依需求勾選覆蓋已有結果，系統批次拉取報告並寫入「質檢等級、質檢備註、詳細質檢報告、完成時間、JSON」等 6 欄，產生 *-質檢查詢.xlsx。',
            },
          ],
        },
        {
          id: 'desktop-settings',
          navTitle: '7. 印表機與基礎設定',
          title: '印表機與基礎設定（Settings）',
          lead: '左側進「設定」，先配好熱感應印表機、DPI 與預設範本，再開始打標。',
          steps: [
            {
              title: '選印表機與獨立 DPI',
              detail: '選擇預設熱感應印表機並設定 DPI（常見 203 / 300）；下方支援為多台印表機分別記憶 DPI，切換自動帶出。網路共用印表機支援儲存認證帳密。',
            },
            {
              title: 'macOS 一鍵裝／修驅動',
              detail: 'macOS 找不到印表機或印不出紙時，點「安裝／修復標籤印表機驅動」，自動偵測 USB 熱感應機並配置驅動（支援得力 DL-888D-PRO / DL-888B / DL-760DW 及通用 TSPL）。',
            },
            {
              title: '預設範本與作業參數',
              detail: '可設預設範本、自動打標、自動關機、換電開關與參考值、電池健康取整方式、讀取模式、介面字型與資料目錄。',
            },
          ],
        },
        {
          id: 'desktop-template',
          navTitle: '8. 範本設定',
          title: '視覺化範本設定（Template editor）',
          lead: '左側進「範本設定」，依標籤紙實際毫米尺寸拖曳排版。',
          steps: [
            {
              title: '紙張與多頁設定',
              detail: '設定寬高（mm，預設 40×30）、邊距與 DPI（改 DPI 會按比例縮放元素）；支援新增多頁範本與底部分隔線。',
            },
            {
              title: '拖入內建欄位與圖示',
              detail: '左側提供 40 項內建欄位：IMEI/SN 條碼與 QR Code、手機資訊碼、型號／顏色／版本、電池健康與循環次數、問題分類表，以及 CE / WEEE / Triman / 環保等合規圖示。',
            },
            {
              title: '自訂內容與儲存',
              detail: '支援新增自訂文字、條碼、QR Code、圖片與任意行列數表格；支援多選對齊、字型大小／粗斜體與邊框設定，改完存為範本 JSON。',
            },
          ],
        },
        {
          id: 'desktop-print',
          navTitle: '9. 本機打標與批次打標',
          title: '本機打標與批次打標（Label printing）',
          lead: '左側進「打標」，依據 USB 直讀資料與本機對照表直接出籤，也支援 Excel 批次打標。',
          steps: [
            {
              title: '插線預覽並列印',
              detail: '連線後左側顯示直讀參數（可手動微調），右側即時出標籤預覽（支援直接拖曳、縮放、雙擊改內容），核對無誤點「打標」。',
            },
            {
              title: '自動化開關與快捷動作',
              detail: '左側可依需求勾「自動打標」「自動啟用」「自動抹除」「自動關機」「換電」與換電參考值；下方提供單機「關機」「啟用」「抹除」快捷按鈕。',
            },
            {
              title: 'Excel 批次打標',
              detail: '點「匯出範本」取得表頭，填好資料後點「選擇批次檔案」匯入，即可依表連續列印。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '批次列印前先試印 1 張',
            body: '對照表未收錄的新機型會按直讀原文列印；換紙或改範本後先印 1 張看位置與清晰度，確認無偏再開自動打標。',
          },
        },
        {
          id: 'desktop-mapping',
          navTitle: '10. 型號與顏色對照',
          title: '型號對照與顏色對照',
          lead: '免登入打標與讀機依據本機 device_mapping.xlsx 將裝置代號轉為可讀型號、容量與顏色。',
          steps: [
            {
              title: '篩選核對對照表',
              detail: '左側進「型號對照」或「顏色對照」，支援依型號、容量、SKU、顏色關鍵字篩選核對。',
            },
            {
              title: '重新整理同步最新表',
              detail: '點「重新整理」可從伺服器拉取最新對照並做三方合併（保留本機修改過的項目）；表內沒有的新機型會直接顯示裝置原始欄位。',
            },
          ],
        },
        {
          id: 'desktop-logs',
          navTitle: '11. 執行日誌',
          title: '執行日誌與問題排查（Logs）',
          lead: '左側進「日誌」即時檢視連線、啟用與列印輸出，方便定位報錯。',
          steps: [
            {
              title: '檢視與複製日誌',
              detail: '預設載入最近 400 行（上限 5000 行），支援「自動捲動」、選取複製（或右鍵複製）傳給技術排查，以及「清空」目前畫面。',
            },
          ],
        },
      ],
    },
  },
}
