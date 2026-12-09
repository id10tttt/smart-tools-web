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
          navTitle: '1. 安裝、權限與設定',
          title: '安裝、權限與設定',
          lead: '裝完打開先放行權限，再依需求在「Settings」調整方案與上傳位址。',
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
            {
              title: '依需求調整 Settings',
              detail: '底部切到「Settings」：可改語言／深淺色、拉取「Inspection Plans」（預設 Standard QC，啟用 40/43 項）、開關「Inspection Items」、勾選「Allowed Grades」（A+ / A / A2 / B / C），以及設定「Upload URL」與「Automatic Upload」（預設開啟）。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '權限誤點「不允許」？',
            body: '到 iPhone「設定 → Giggle Check」重新開啟對應權限，再回 App 重測。',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. 操作與進度控制',
          title: '操作與進度控制',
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
          navTitle: '3. 43 項清單與要點',
          title: '43 項檢測清單與關鍵互動',
          lead: 'Standard QC 預設啟用 40 項（關閉距離感應、螢幕玻璃、螢幕旋轉）；無長焦機型自動跳過長焦兩項。',
          referenceTitle: '分類清單與操作要點',
          references: [
            {
              label: '網路與無線（5 項）',
              detail: 'Wi-Fi、藍牙自動判定；SIM 辨識支援一鍵撥號測試；SIM 移除依機型顯示卡槽位置（無卡槽 eSIM 機自動跳過）；NFC 貼標籤自動過（可切 NDEF 模式）。',
            },
            {
              label: '螢幕與觸控（3 項）',
              detail: 'LCD 點屏切白／紅／綠／藍查壞點；螢幕玻璃純黑查刮痕；觸控沿四邊與雙對角劃完所有白點自動過（右上角選單可手動處理）。',
            },
            {
              label: '按鍵、震動與閃光燈（6 項）',
              detail: '電源鍵 + 音量上同頁測試，一起按截圖即可同時通過；音量下、靜音鍵／操作按鈕按一下自動過；震動與閃光燈人工確認。',
            },
            {
              label: '面容與感測器（6 項）',
              detail: 'TrueDepth（Face ID）對準方框自動過（無手動通過）；加速度計、陀螺儀傾斜讓小球碰 3 條邊自動過；另含距離感應、螢幕旋轉、指南針。',
            },
            {
              label: '音訊與三麥克風（7 項）',
              detail: '揚聲器、聽筒各含播放+音質；底／後／前三個麥克風錄音回放。這類項目需播完／錄完才解鎖「Passed」。',
            },
            {
              label: '四鏡頭與錄影（10 項）',
              detail: '前／後／超廣角／長焦拍完自動過並進畫質頁覆核；前後錄影需回放滿 1 秒以上才解鎖「Passed」。',
            },
            {
              label: '外觀與分級（6 項）',
              detail: '螢幕、邊框背板、鏡頭、連接埠與按鍵、電池（自動帶出桌面端同步的健康度與循環次數），最後選外觀等級（A+ / A / A2 / B / C）。',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. 報告、上傳與匯出',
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
          navTitle: '4. 批次啟用、重置與查報告',
          title: '批次啟用、重置與查報告',
          lead: '最多 8 台同時處理，頂部統計本小時／上小時／今日台數，紀錄自動存本機 Excel。',
          steps: [
            {
              title: '填好基礎設定',
              detail: '選裝置語言（8 種）、填批次號（歸檔至 auto_activate/日期-批次.xlsx）、選或填 Wi-Fi 帳密。',
            },
            {
              title: '勾選自動化項',
              detail: '依需求勾「自動啟用」（自動跳過開機引導，遇啟用鎖立刻提示）、「自動推送 Wi-Fi」、「自動安裝軟體」（USB 裝 Giggle Check 並同步所選質檢方案與本機參數）、「啟用後關機」。',
            },
            {
              title: '單機標註與初始化',
              detail: '每張卡片可標等級、編號、備註並一鍵「列印標籤」；若手機已裝 Giggle Check，點底部「初始化」可直接下發最新方案與機身資訊，不用重裝。',
            },
            {
              title: '重置與查質檢報告',
              detail: '切到「重置裝置」可批次清除（保留 eSIM 行動方案，支援「自動重置」）；點「查詢質檢報告」可依 IMEI 單查，或把質檢結果批次回填到 auto_activate/*.xlsx。',
            },
          ],
          callout: {
            tone: 'info',
            title: '連線說明',
            body: '啟用需連蘋果伺服器，安裝 Giggle Check／拉方案／查報告需聯網；純重置與本機讀機可離線。',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '5. 印表機、範本與本機打標',
          title: '印表機、範本與本機打標',
          lead: '打標依據 USB 直讀資料與本機 device_mapping.xlsx 對照表，首次列印先配好印表機與範本。',
          steps: [
            {
              title: '1) 配印表機與 DPI',
              detail: '進「設定」選熱感應印表機並設 DPI（常見 203 / 300，支援多台分別記憶 DPI）。macOS 缺驅動可直接點「安裝／修復標籤印表機驅動」（支援得力 DL-888D-PRO / DL-888B / DL-760DW 及通用 TSPL）。',
            },
            {
              title: '2) 編輯標籤範本',
              detail: '進「範本設定」設紙張寬高（mm）與邊距，拖入內建欄位（40 項：IMEI/SN 條碼與 QR Code、型號、顏色、電池健康度、循環次數、問題表、CE/WEEE/Triman 圖示等），支援多頁範本與自訂文字／表格／圖片。',
            },
            {
              title: '3) 現場打標與批次打標',
              detail: '進「打標」，插線後右側即時預覽（可直接拖曳微調）。左側可勾「自動打標」「自動啟用」「自動抹除」「自動關機」「換電參考值」；也支援匯出／匯入 Excel 批次打標。',
            },
            {
              title: '對照表與日誌',
              detail: '「型號對照」「顏色對照」可篩選核對並點「重新整理」同步最新表；列印或連線報錯可到「日誌」複製排查。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '批次列印前先試印 1 張',
            body: '對照表未收錄的新機型會按直讀原文列印；換紙或改範本後先印 1 張看位置與清晰度，確認無偏再開自動打標。',
          },
        },
      ],
    },
  },
}
