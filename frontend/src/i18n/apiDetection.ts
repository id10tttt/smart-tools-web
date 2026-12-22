import type { Locale } from './types'

export interface DetectionStep {
  step: string
  title: string
  detail: string
}

export interface DetectionSignalRow {
  signal: string
  source: string
  normal: string
  meaning: string
}

export interface DetectionTopicCopy {
  title: string
  subtitle: string
  principlesTitle: string
  principles: DetectionStep[]
  calloutTitle: string
  calloutBody: string
  signalsTitle: string
  signals: DetectionSignalRow[]
  scriptTitle: string
  notesTitle: string
  notes: string[]
}

export interface ApiDetectionCopy {
  groupTitle: string
  navIcloud: string
  navMdm: string
  navOem: string

  // Common UI
  tabLibimobile: string
  tabBash: string
  tabPython: string
  copyCode: string
  copied: string
  prereqTitle: string
  prereqDesc: string
  colSignal: string
  colSource: string
  colNormal: string
  colMeaning: string

  icloud: DetectionTopicCopy
  mdm: DetectionTopicCopy
  oem: DetectionTopicCopy
}

const zhCN: ApiDetectionCopy = {
  groupTitle: '锁与原装检测',
  navIcloud: 'iCloud 激活锁检测',
  navMdm: 'MDM 监管锁检测',
  navOem: 'OEM 原装部件检测',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python 实现',
  copyCode: '复制代码',
  copied: '已复制',
  prereqTitle: '环境依赖',
  prereqDesc:
    '通过 USB 连接目标 iOS 设备（macOS 内置 usbmuxd，Windows 需安装 Apple Mobile Device Support），安装 pymobiledevice3（可选配 libimobiledevice 与 jq 用于 Bash 解析）：',
  colSignal: '关键字段 / 信号',
  colSource: '采集服务',
  colNormal: '正常 / 无锁值',
  colMeaning: '判定说明',

  icloud: {
    title: 'iCloud 激活锁检测原理与脚本',
    subtitle:
      '参考批量激活流程中的 Apple Albert 握手协议与本地 lockdown 状态，实现对未激活（Hello 界面）及已激活 iOS 设备的 iCloud / 查找我的 iPhone（FMI）状态判定。',
    principlesTitle: '四步检测原理',
    principles: [
      {
        step: '01',
        title: '读取基础激活与配对状态',
        detail:
          '通过 lockdown 读取 ActivationState（Unactivated / Activated）、SerialNumber 与 IMEI，判断设备当前处于未激活向导界面还是已激活桌面状态。',
      },
      {
        step: '02',
        title: '已激活设备查询本地 FMI 域',
        detail:
          '对已激活且已信任配对的设备，读取 lockdown 域 com.apple.fmip 下的 IsAssociated 字段及账户状态；若为 true 则表明本机已关联“查找我的 iPhone”。',
      },
      {
        step: '03',
        title: '未激活设备发起只读 Albert DRM 探测',
        detail:
          '向 com.apple.mobileactivationd 请求 CreateTunnel1SessionInfoRequest，与 albert.apple.com/deviceservices/drmHandshake 握手后获取 activation-info 并提交至 deviceActivation。',
      },
      {
        step: '04',
        title: '依据 Content-Type 判定激活锁',
        detail:
          '若 Albert 返回 Content-Type: application/x-buddyml（含脱敏 Apple ID 登录页 XML），即可确认存在 iCloud 激活锁（ON）；返回 text/xml 激活票据则为无锁（OFF）。只读检测不会将票据回写设备。',
      },
    ],
    calloutTitle: '只读探测不会触发设备激活',
    calloutBody:
      '与批量激活脚本不同，只读检测在收到 Albert 响应并解析 Content-Type 后直接返回结论，不调用 HandleActivationInfoWithSessionRequest 或 lockdown Activate，设备保持在原 Hello 界面不被修改。',
    signalsTitle: '核心判定信号',
    signals: [
      {
        signal: 'Content-Type == application/x-buddyml',
        source: 'Apple Albert HTTP',
        normal: 'text/xml',
        meaning: '权威激活锁信号：Apple 要求输入原 Apple ID 密码，响应体中通常包含脱敏邮箱提示',
      },
      {
        signal: 'com.apple.fmip / IsAssociated',
        source: 'lockdown',
        normal: 'false / 空',
        meaning: '已激活且已配对设备的本地“查找我的 iPhone”绑定标记',
      },
      {
        signal: 'ActivationState',
        source: 'lockdown / mobileactivationd',
        normal: 'Activated / Unactivated',
        meaning: '决定走本地 FMI 检查还是未激活 Albert 只读探测路径',
      },
      {
        signal: 'SerialNumber / IMEI',
        source: 'lockdown',
        normal: '非空',
        meaning: '当设备已激活但未授权信任时，可用于对接外部 GSX / FMI 云端查询接口',
      },
    ],
    scriptTitle: 'iCloud 激活锁检测脚本',
    notesTitle: '注意事项与排错',
    notes: [
      '对于已激活但未点击“信任此电脑”的设备，lockdown 无法读取 com.apple.fmip 私有域，需先完成配对信任或结合序列号/IMEI 云端查询。',
      '若网络无法直连 albert.apple.com（如内网隔离环境），Albert 探测会超时失败，请放行 443 端口出口或配置 HTTPS 代理。',
      '部分旧机型不支持 Tunnel1 Session 握手，脚本会自动回退至 legacy lockdown ActivationInfo 提交至 Albert。',
    ],
  },

  mdm: {
    title: 'MDM 监管锁与 DEP 配置检测',
    subtitle:
      '通过 Apple MobileConfig（MCInstall）与 lockdown chaperone 服务，同时核查云端 DEP 配置、已安装描述文件与设备监管标记，准确区分企业 MDM 锁与本地跳过向导配置。',
    principlesTitle: '四步检测原理',
    principles: [
      {
        step: '01',
        title: '查询云端配置（GetCloudConfiguration）',
        detail:
          '通过 com.apple.mobile.MCInstall 读取 CloudConfiguration 字典，重点检查 ConfigurationURL、IsSupervised、IsMandatory、IsMDMUnremovable、OrganizationName 与 ConfigurationSource。',
      },
      {
        step: '02',
        title: '扫描已安装描述文件（GetProfileList）',
        detail:
          '遍历设备上已安装的 ProfileMetadata 与 PayloadContent，检查是否存在 PayloadType 为 com.apple.mdm、HasRemovalPasscode 或不可移除的受管描述文件。',
      },
      {
        step: '03',
        title: '核查 lockdown 监管标记',
        detail:
          '读取 lockdown 域 com.apple.mobile.chaperone 下的 DeviceIsChaperoned 及根域 IsSupervised，捕获经 Apple Configurator 监管但未写入云端 URL 的设备。',
      },
      {
        step: '04',
        title: '排除本地批量激活的 SkipSetup 配置',
        detail:
          '批量激活脚本会写入 ConfigurationSource=2 且不含 ConfigurationURL、IsSupervised=false 的本地配置。判定时仅将 DEP（ConfigurationSource=1 或含 ConfigurationURL）、监管态或 com.apple.mdm 描述文件判为有锁。',
      },
    ],
    calloutTitle: '区分企业 DEP 锁与本地 SkipSetup 写入',
    calloutBody:
      '参考“激活与 Wi-Fi 描述文件”文档，本地无交互激活会在 MCInstall 中写入 ConfigurationSource=2 的 CloudConfiguration 以跳过向导。因此不能仅以 CloudConfiguration 非空就误判为 MDM，必须核验 ConfigurationURL、IsSupervised、IsMandatory 或 IsMDMUnremovable。',
    signalsTitle: '核心判定信号',
    signals: [
      {
        signal: 'ConfigurationURL',
        source: 'MCInstall CloudConfiguration',
        normal: '空 / 不存在',
        meaning: '非空即表示设备在 Apple 商务/校园管理（ABM/ASM）中绑定了企业 MDM 服务器',
      },
      {
        signal: 'IsSupervised / DeviceIsChaperoned',
        source: 'MCInstall / lockdown',
        normal: 'false',
        meaning: '设备处于组织监管模式，通常伴随企业策略限制或不可移除配置',
      },
      {
        signal: 'IsMandatory / IsMDMUnremovable',
        source: 'MCInstall CloudConfiguration',
        normal: 'false',
        meaning: '强制注册 MDM 或禁止用户手动移除描述文件，属于典型 MDM 监管锁',
      },
      {
        signal: 'PayloadType == com.apple.mdm',
        source: 'MCInstall ProfileList',
        normal: '无匹配项',
        meaning: '设备当前已安装活跃的 MDM 管理描述文件（含 ServerURL / CheckInURL）',
      },
    ],
    scriptTitle: 'MDM 与监管锁检测脚本',
    notesTitle: '注意事项与排错',
    notes: [
      '部分被绕过（Bypass）的 DEP 设备在当前系统中看似无 MDM 描述文件，但抹除重启重新激活后会再次从 Apple 服务器拉取 ConfigurationURL；建议结合抹除前后的 CloudConfiguration 复核。',
      '已激活设备读取 GetProfileList 与 com.apple.mobile.chaperone 需要先完成 USB 信任配对。',
      'OrganizationName 与 OrganizationSupportPhone 字段可直接展示监管所属机构名称，方便入库拦截与退货举证。',
    ],
  },

  oem: {
    title: 'OEM 原装部件与维修记录检测',
    subtitle:
      '通过 com.apple.mobile.diagnostics_relay、IORegistry 与 MobileGestalt 采集电池、屏幕、摄像头、生物识别与主板硬件序列号及原厂认证标记，比对出厂基线并识别更换/维修部件。',
    principlesTitle: '四步检测原理',
    principles: [
      {
        step: '01',
        title: '采集出厂标识与硬件基线',
        detail:
          '从 lockdown 与 DiagnosticsRelay MobileGestalt 读取 MLBSerialNumber、BatterySerialNumber、Coverglass/Panel、前后摄像头模组及 Face ID（Pearl/Savage）/ Touch ID（Mesa）序列号。',
      },
      {
        step: '02',
        title: '读取实时硬件 IORegistry 节点',
        detail:
          '通过 DiagnosticsRelay 查询 AppleSmartBattery、IOMobileFramebuffer / AppleCLCD、AppleH*CamIn 等 IORegistry 节点，提取当前在机部件的实时序列号、循环次数与健康度。',
      },
      {
        step: '03',
        title: '核验部件原厂认证与维修标记',
        detail:
          '检查电池 GasGauge 序列号、AppleAuthCP / 原厂认证状态以及系统部件与维修历史（Parts & Service History）相关标记，定位非原装或未完成配对校准的部件。',
      },
      {
        step: '04',
        title: '逐项比对并生成 Match / Repaired 结论',
        detail:
          '将实时读取的各部件序列号与出厂记录（SysCfg / 工厂基线）逐项比对：全部一致且认证通过输出 Match（All OEM parts match）；任一项缺失、不匹配或触发维修告警则标记为 Repaired 并列出异常部件（如 Battery·Repair）。',
      },
    ],
    calloutTitle: '多源交叉校验与 iOS 版本差异',
    calloutBody:
      '不同 iOS 版本与机型对 MobileGestalt 键值的暴露程度不同（iOS 17+ 部分键需通过 DiagnosticsRelay 或 IORegistry 节点读取）。工程实现中应以 DiagnosticsRelay GasGauge + IORegistry 实时节点 + 出厂 SysCfg 基线三者交叉比对，避免单一键值缺失导致误判。',
    signalsTitle: '核心检测部件与字段',
    signals: [
      {
        signal: 'AppleSmartBattery / Serial & CycleCount',
        source: 'IORegistry / GasGauge',
        normal: '与出厂一致且 Auth 通过',
        meaning: '核验电池实时序列号、原始最大容量（NominalChargeCapacity）与循环次数，识别换电芯或未加密电池',
      },
      {
        signal: 'PanelSerialNumber / CoverglassSerialNumber',
        source: 'MobileGestalt / IORegistry',
        normal: '与出厂屏幕 SN 一致',
        meaning: '核验屏幕总成与触控排线原装匹配情况，结合原彩显示（True Tone）状态辅助判定',
      },
      {
        signal: 'Front / Rear Camera Module Serial',
        source: 'MobileGestalt / IORegistry',
        normal: '与出厂相机模组一致',
        meaning: '比对前置原深感镜头与后置多摄模组序列号，识别拆换摄像头',
      },
      {
        signal: 'MLBSerialNumber / Pearl / Mesa',
        source: 'lockdown / DiagnosticsRelay',
        normal: '主板与生物识别完整匹配',
        meaning: '核验主板序列号、基带与 Face ID / Touch ID 加密配对模组是否原装',
      },
    ],
    scriptTitle: 'OEM 原装部件检测脚本',
    notesTitle: '注意事项与排错',
    notes: [
      '使用 DiagnosticsRelay 读取 IORegistry 与 GasGauge 时，设备需已完成解锁并信任当前主机；未激活设备仅能获取有限的 lockdown 基础字段。',
      '部分第三方扩容电池或移植电芯会保留原排线序列号，因此除序列号比对外，还应同步核验 NominalChargeCapacity、DesignCapacity 与 CycleCount 的合理性。',
      '若返回结果中部分 MobileGestalt 键为空值，属于当前机型硬件不含该模组（例如无 Touch ID 的 Face ID 机型）或系统权限限制，不应直接判为更换。',
    ],
  },
}

const zhTW: ApiDetectionCopy = {
  ...zhCN,
  groupTitle: '鎖定與原裝檢測',
  navIcloud: 'iCloud 啟用鎖定檢測',
  navMdm: 'MDM 監管鎖檢測',
  navOem: 'OEM 原廠零件檢測',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python 實作',
  copyCode: '複製程式碼',
  copied: '已複製',
  prereqTitle: '環境相依套件',
  prereqDesc:
    '透過 USB 連接目標 iOS 裝置（macOS 內建 usbmuxd，Windows 需安裝 Apple Mobile Device Support），安裝 pymobiledevice3（可選配 libimobiledevice 與 jq 供 Bash 解析）：',
  colSignal: '關鍵欄位 / 訊號',
  colSource: '採集服務',
  colNormal: '正常 / 無鎖值',
  colMeaning: '判定說明',

  icloud: {
    title: 'iCloud 啟用鎖定檢測原理與腳本',
    subtitle:
      '參考批次啟用流程中的 Apple Albert 交握協定與本機 lockdown 狀態，對未啟用（Hello 畫面）與已啟用 iOS 裝置進行 iCloud / 尋找我的 iPhone（FMI）狀態判定。',
    principlesTitle: '四步驟檢測原理',
    principles: [
      {
        step: '01',
        title: '讀取基礎啟用與配對狀態',
        detail:
          '透過 lockdown 讀取 ActivationState（Unactivated / Activated）、SerialNumber 與 IMEI，判斷裝置位於未啟用輔助畫面或已啟用主畫面。',
      },
      {
        step: '02',
        title: '已啟用裝置查詢本機 FMI 域',
        detail:
          '針對已啟用且已信任配對的裝置，讀取 lockdown 域 com.apple.fmip 下的 IsAssociated 欄位；若為 true 表示已綁定「尋找我的 iPhone」。',
      },
      {
        step: '03',
        title: '未啟用裝置發起唯讀 Albert DRM 探測',
        detail:
          '向 com.apple.mobileactivationd 請求 CreateTunnel1SessionInfoRequest，經 albert.apple.com/deviceservices/drmHandshake 交握取得 activation-info 後提交至 deviceActivation。',
      },
      {
        step: '04',
        title: '依據 Content-Type 判定啟用鎖定',
        detail:
          '若 Albert 回傳 Content-Type: application/x-buddyml（含遮罩 Apple ID 登入頁 XML），即可判定存在 iCloud 啟用鎖定（ON）；回傳 text/xml 啟用憑證則為無鎖（OFF）。唯讀探測不會將憑證寫回裝置。',
      },
    ],
    calloutTitle: '唯讀探測不會觸發裝置啟用',
    calloutBody:
      '與批次啟用腳本不同，唯讀檢測在解析 Albert 回應的 Content-Type 後立即回傳結果，不呼叫 HandleActivationInfoWithSessionRequest 或 lockdown Activate，裝置維持在原 Hello 畫面。',
    signalsTitle: '核心判定訊號',
    signals: [
      {
        signal: 'Content-Type == application/x-buddyml',
        source: 'Apple Albert HTTP',
        normal: 'text/xml',
        meaning: '權威啟用鎖定訊號：Apple 要求輸入原 Apple ID 密碼，回應內文常包含遮罩信箱提示',
      },
      {
        signal: 'com.apple.fmip / IsAssociated',
        source: 'lockdown',
        normal: 'false / 空',
        meaning: '已啟用且已配對裝置的本機「尋找我的 iPhone」關聯標記',
      },
      {
        signal: 'ActivationState',
        source: 'lockdown / mobileactivationd',
        normal: 'Activated / Unactivated',
        meaning: '決定走本機 FMI 檢查或未啟用 Albert 唯讀探測流程',
      },
      {
        signal: 'SerialNumber / IMEI',
        source: 'lockdown',
        normal: '非空',
        meaning: '裝置已啟用但尚未信任配對時，可用於銜接外部 GSX / FMI 雲端查詢',
      },
    ],
    scriptTitle: 'iCloud 啟用鎖定檢測腳本',
    notesTitle: '注意事項與排錯',
    notes: [
      '已啟用但尚未點擊「信任這部電腦」的裝置無法透過 lockdown 讀取 com.apple.fmip 私有域，請先完成配對信任或改用序號/IMEI 雲端查詢。',
      '若環境無法直連 albert.apple.com，請放行 443 出口或設定 HTTPS 代理。',
      '舊機型若不支援 Tunnel1 Session，腳本會自動退回 legacy lockdown ActivationInfo 提交至 Albert。',
    ],
  },

  mdm: {
    title: 'MDM 監管鎖與 DEP 配置檢測',
    subtitle:
      '透過 Apple MobileConfig（MCInstall）與 lockdown chaperone 服務，同步檢核雲端 DEP 配置、已安裝描述檔與裝置監管標記，準確區分企業 MDM 鎖與本機略過設定配置。',
    principlesTitle: '四步驟檢測原理',
    principles: [
      {
        step: '01',
        title: '查詢雲端配置（GetCloudConfiguration）',
        detail:
          '透過 com.apple.mobile.MCInstall 讀取 CloudConfiguration 字典，檢查 ConfigurationURL、IsSupervised、IsMandatory、IsMDMUnremovable、OrganizationName 與 ConfigurationSource。',
      },
      {
        step: '02',
        title: '掃描已安裝描述檔（GetProfileList）',
        detail:
          '走訪裝置已安裝的 ProfileMetadata 與 PayloadContent，檢查是否存在 PayloadType 為 com.apple.mdm、HasRemovalPasscode 或不可移除的受管描述檔。',
      },
      {
        step: '03',
        title: '檢核 lockdown 監管標記',
        detail:
          '讀取 lockdown 域 com.apple.mobile.chaperone 下的 DeviceIsChaperoned 與根域 IsSupervised，辨識經 Apple Configurator 監管的裝置。',
      },
      {
        step: '04',
        title: '排除本機批次啟用的 SkipSetup 配置',
        detail:
          '批次啟用腳本會寫入 ConfigurationSource=2 且無 ConfigurationURL、IsSupervised=false 的本機配置。僅將 DEP（ConfigurationSource=1 或含 ConfigurationURL）、監管態或 com.apple.mdm 描述檔判為有鎖。',
      },
    ],
    calloutTitle: '區分企業 DEP 鎖與本機 SkipSetup 寫入',
    calloutBody:
      '參考「啟用與 Wi-Fi 描述檔」文件，無互動啟用會在 MCInstall 寫入 ConfigurationSource=2 的 CloudConfiguration 以略過輔助程式。因此不可僅因 CloudConfiguration 非空就判定為 MDM，必須核驗 ConfigurationURL、IsSupervised、IsMandatory 或 IsMDMUnremovable。',
    signalsTitle: '核心判定訊號',
    signals: [
      {
        signal: 'ConfigurationURL',
        source: 'MCInstall CloudConfiguration',
        normal: '空 / 不存在',
        meaning: '非空表示裝置於 Apple 商務/校園管理（ABM/ASM）綁定了企業 MDM 伺服器',
      },
      {
        signal: 'IsSupervised / DeviceIsChaperoned',
        source: 'MCInstall / lockdown',
        normal: 'false',
        meaning: '裝置處於組織監管模式，常伴隨企業原則限制或不可移除描述檔',
      },
      {
        signal: 'IsMandatory / IsMDMUnremovable',
        source: 'MCInstall CloudConfiguration',
        normal: 'false',
        meaning: '強制註冊 MDM 或禁止使用者移除描述檔，屬典型 MDM 監管鎖',
      },
      {
        signal: 'PayloadType == com.apple.mdm',
        source: 'MCInstall ProfileList',
        normal: '無符合項目',
        meaning: '裝置目前已安裝有效的 MDM 管理描述檔（含 ServerURL / CheckInURL）',
      },
    ],
    scriptTitle: 'MDM 與監管鎖檢測腳本',
    notesTitle: '注意事項與排錯',
    notes: [
      '部分繞過（Bypass）的 DEP 裝置在現行系統中可能看不到 MDM 描述檔，但清除重啟重新啟用後會再次從 Apple 伺服器拉取 ConfigurationURL。',
      '已啟用裝置讀取 GetProfileList 與 com.apple.mobile.chaperone 前需完成 USB 信任配對。',
      'OrganizationName 與 OrganizationSupportPhone 可直接顯示所屬組織名稱，利於入庫攔截與退貨舉證。',
    ],
  },

  oem: {
    title: 'OEM 原廠零件與維修紀錄檢測',
    subtitle:
      '透過 com.apple.mobile.diagnostics_relay、IORegistry 與 MobileGestalt 讀取電池、螢幕、相機、生物辨識與主機板硬體序號及原廠認證標記，比對出廠基線並辨識更換或維修零件。',
    principlesTitle: '四步驟檢測原理',
    principles: [
      {
        step: '01',
        title: '採集出廠識別與硬體基線',
        detail:
          '從 lockdown 與 DiagnosticsRelay MobileGestalt 讀取 MLBSerialNumber、BatterySerialNumber、螢幕面板、前後相機模組及 Face ID（Pearl/Savage）/ Touch ID（Mesa）序號。',
      },
      {
        step: '02',
        title: '讀取即時硬體 IORegistry 節點',
        detail:
          '透過 DiagnosticsRelay 查詢 AppleSmartBattery、IOMobileFramebuffer / AppleCLCD、AppleH*CamIn 等 IORegistry 節點，擷取目前在機零件的即時序號、循環次數與電池健康度。',
      },
      {
        step: '03',
        title: '檢核零件原廠認證與維修標記',
        detail:
          '核查電池 GasGauge 序號、原廠認證狀態與系統「零件與維修紀錄」相關標記，定位非原廠或未完成配對校準的部件。',
      },
      {
        step: '04',
        title: '逐項比對並產出 Match / Repaired 結論',
        detail:
          '將即時讀取的零件序號與出廠紀錄逐項比對：全部一致且認證通過即輸出 Match（All OEM parts match）；任一項不符或觸發維修警示則標記為 Repaired 並列出異常部件（如 Battery·Repair）。',
      },
    ],
    calloutTitle: '多來源交叉比對與 iOS 版本差異',
    calloutBody:
      '不同 iOS 版本與機型對 MobileGestalt 鍵值的開放程度略有差異。實務上應以 DiagnosticsRelay GasGauge、IORegistry 即時節點與出廠 SysCfg 基線三者交叉檢核，避免因單一鍵值缺漏造成誤判。',
    signalsTitle: '核心檢測部件與欄位',
    signals: [
      {
        signal: 'AppleSmartBattery / Serial & CycleCount',
        source: 'IORegistry / GasGauge',
        normal: '與出廠一致且認證通過',
        meaning: '檢核電池即時序號、原始最大容量（NominalChargeCapacity）與循環次數，辨識換電芯或非原廠電池',
      },
      {
        signal: 'PanelSerialNumber / CoverglassSerialNumber',
        source: 'MobileGestalt / IORegistry',
        normal: '與出廠螢幕序號一致',
        meaning: '檢核螢幕總成與觸控排線原廠匹配狀態，並可搭配原彩顯示輔助判定',
      },
      {
        signal: 'Front / Rear Camera Module Serial',
        source: 'MobileGestalt / IORegistry',
        normal: '與出廠相機模組一致',
        meaning: '比對前置原深感鏡頭與後置多鏡頭模組序號，辨識拆換相機',
      },
      {
        signal: 'MLBSerialNumber / Pearl / Mesa',
        source: 'lockdown / DiagnosticsRelay',
        normal: '主機板與生物辨識完整匹配',
        meaning: '檢核主機板序號、基頻與 Face ID / Touch ID 加密配對模組是否為原廠',
      },
    ],
    scriptTitle: 'OEM 原廠零件檢測腳本',
    notesTitle: '注意事項與排錯',
    notes: [
      '透過 DiagnosticsRelay 讀取 IORegistry 與 GasGauge 時，裝置需解鎖並信任目前主機。',
      '部分移植電芯電池可能沿用原廠排線序號，因此除序號比對外，亦應核對 NominalChargeCapacity、DesignCapacity 與 CycleCount 是否合理。',
      '部分 MobileGestalt 鍵回傳空值屬機型硬體差異（如無 Touch ID 的 Face ID 機型）或系統權限限制，不應直接判為更換。',
    ],
  },
}

const en: ApiDetectionCopy = {
  groupTitle: 'Lock & OEM Detection',
  navIcloud: 'iCloud Activation Lock',
  navMdm: 'MDM & Supervision',
  navOem: 'OEM Parts Verification',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copy code',
  copied: 'Copied',
  prereqTitle: 'Prerequisites',
  prereqDesc:
    'Connect the target iOS device over USB (macOS includes usbmuxd; Windows requires Apple Mobile Device Support) and install pymobiledevice3 (optionally libimobiledevice and jq for Bash parsing):',
  colSignal: 'Key Field / Signal',
  colSource: 'Service',
  colNormal: 'Clean / Expected',
  colMeaning: 'How to Interpret',

  icloud: {
    title: 'iCloud Activation Lock Detection',
    subtitle:
      'Uses the same Apple Albert handshake protocol as headless activation combined with local lockdown state to detect iCloud / Find My iPhone (FMI) lock on both unactivated (Hello screen) and activated iOS devices.',
    principlesTitle: 'How Detection Works',
    principles: [
      {
        step: '01',
        title: 'Read Activation & Pairing State',
        detail:
          'Query lockdown for ActivationState (Unactivated vs. Activated), SerialNumber, and IMEI to determine whether the device is on the Hello screen or already activated.',
      },
      {
        step: '02',
        title: 'Inspect Local FMI Domain on Activated Devices',
        detail:
          'When the device is activated and trusted, read IsAssociated under the com.apple.fmip lockdown domain. A true value confirms Find My iPhone is locally associated.',
      },
      {
        step: '03',
        title: 'Run a Read-Only Albert DRM Probe When Unactivated',
        detail:
          'Request CreateTunnel1SessionInfoRequest from com.apple.mobileactivationd, complete the drmHandshake against albert.apple.com, generate activation-info, and POST it to deviceActivation.',
      },
      {
        step: '04',
        title: 'Classify Lock Status from Content-Type',
        detail:
          'If Apple responds with Content-Type: application/x-buddyml (BuddyML XML prompting for the previous Apple ID), the device is iCloud Locked (ON). A text/xml activation record response confirms OFF. The record is never written back during a read-only probe.',
      },
    ],
    calloutTitle: 'Read-Only Probe Does Not Activate the Device',
    calloutBody:
      'Unlike the batch activation script, the detection flow stops right after inspecting the HTTP Content-Type from Apple Albert. Because HandleActivationInfoWithSessionRequest and lockdown Activate are never invoked, the device stays untouched on the Hello screen.',
    signalsTitle: 'Key Detection Signals',
    signals: [
      {
        signal: 'Content-Type == application/x-buddyml',
        source: 'Apple Albert HTTP',
        normal: 'text/xml',
        meaning: 'Authoritative Activation Lock indicator; response XML often includes the masked Apple ID hint',
      },
      {
        signal: 'com.apple.fmip / IsAssociated',
        source: 'lockdown',
        normal: 'false / absent',
        meaning: 'Local Find My iPhone association flag on activated, paired devices',
      },
      {
        signal: 'ActivationState',
        source: 'lockdown / mobileactivationd',
        normal: 'Activated / Unactivated',
        meaning: 'Selects between local FMI lookup and the read-only Albert probe path',
      },
      {
        signal: 'SerialNumber / IMEI',
        source: 'lockdown',
        normal: 'Non-empty',
        meaning: 'Fallback identifiers for cloud GSX / FMI API lookup when an activated device is not yet trusted',
      },
    ],
    scriptTitle: 'iCloud Detection Scripts',
    notesTitle: 'Troubleshooting & Notes',
    notes: [
      'On an activated device that has not tapped "Trust This Computer", lockdown cannot access the private com.apple.fmip domain; complete USB pairing first or query via IMEI/SN cloud API.',
      'Ensure outbound HTTPS (port 443) to albert.apple.com is reachable on your inspection workstation; otherwise the unactivated probe will time out.',
      'Older models that do not support Tunnel1 Session handshake automatically fall back to legacy lockdown ActivationInfo.',
    ],
  },

  mdm: {
    title: 'MDM & Supervision Lock Detection',
    subtitle:
      'Inspects Apple MobileConfig (MCInstall) CloudConfiguration, installed configuration profiles, and lockdown chaperone flags to detect DEP / Automated Device Enrollment, active MDM profiles, and device supervision.',
    principlesTitle: 'How Detection Works',
    principles: [
      {
        step: '01',
        title: 'Query CloudConfiguration (GetCloudConfiguration)',
        detail:
          'Call com.apple.mobile.MCInstall to inspect ConfigurationURL, IsSupervised, IsMandatory, IsMDMUnremovable, OrganizationName, and ConfigurationSource.',
      },
      {
        step: '02',
        title: 'Audit Installed Profiles (GetProfileList)',
        detail:
          'Iterate through installed ProfileMetadata and PayloadContent entries to find any payload with PayloadType == com.apple.mdm, HasRemovalPasscode, or non-removable management flags.',
      },
      {
        step: '03',
        title: 'Check Lockdown Chaperone & Supervision Flags',
        detail:
          'Read DeviceIsChaperoned under com.apple.mobile.chaperone and root IsSupervised to catch devices supervised via Apple Configurator even without a remote DEP URL.',
      },
      {
        step: '04',
        title: 'Distinguish DEP/MDM from Local SkipSetup',
        detail:
          'Headless activation writes a local CloudConfiguration with ConfigurationSource=2, IsSupervised=false, and no ConfigurationURL. Flag MDM only when ConfigurationURL is present, ConfigurationSource=1, supervision/mandatory flags are true, or a com.apple.mdm profile is installed.',
      },
    ],
    calloutTitle: 'Avoid False Positives from Local SkipSetup',
    calloutBody:
      'As documented in Activation & Wi-Fi Profile, headless activation writes ConfigurationSource=2 to skip Setup Assistant. Never treat a non-empty CloudConfiguration alone as MDM—always verify ConfigurationURL, IsSupervised, IsMandatory, or IsMDMUnremovable.',
    signalsTitle: 'Key Detection Signals',
    signals: [
      {
        signal: 'ConfigurationURL',
        source: 'MCInstall CloudConfiguration',
        normal: 'Empty / absent',
        meaning: 'Non-empty URL confirms the device is enrolled in Apple Business / School Manager (DEP / ADE)',
      },
      {
        signal: 'IsSupervised / DeviceIsChaperoned',
        source: 'MCInstall / lockdown',
        normal: 'false',
        meaning: 'Indicates organizational supervision, typically paired with enforced restrictions',
      },
      {
        signal: 'IsMandatory / IsMDMUnremovable',
        source: 'MCInstall CloudConfiguration',
        normal: 'false',
        meaning: 'Forces MDM enrollment during setup or blocks user profile removal',
      },
      {
        signal: 'PayloadType == com.apple.mdm',
        source: 'MCInstall ProfileList',
        normal: 'No match',
        meaning: 'Active MDM enrollment profile installed on the device (contains ServerURL / CheckInURL)',
      },
    ],
    scriptTitle: 'MDM & Supervision Detection Scripts',
    notesTitle: 'Troubleshooting & Notes',
    notes: [
      'A DEP-bypassed device may show no active MDM profile while running, yet re-fetch ConfigurationURL from Apple after an erase/restore. Re-verify CloudConfiguration right after activation.',
      'Reading GetProfileList and com.apple.mobile.chaperone on an activated device requires an established USB trust pairing.',
      'OrganizationName and OrganizationSupportPhone expose the managing organization directly for warehouse intake triage and supplier claims.',
    ],
  },

  oem: {
    title: 'OEM Parts & Repair Verification',
    subtitle:
      'Collects hardware component serials and authenticity indicators for Battery, Display, Cameras, Biometrics, and Logic Board via DiagnosticsRelay, IORegistry, and MobileGestalt to distinguish all-OEM units from repaired ones.',
    principlesTitle: 'How Detection Works',
    principles: [
      {
        step: '01',
        title: 'Collect Factory Identifiers & Hardware Baseline',
        detail:
          'Read MLBSerialNumber, BatterySerialNumber, display/coverglass serials, front/rear camera module serials, and Face ID (Pearl/Savage) or Touch ID (Mesa) identifiers via lockdown and DiagnosticsRelay MobileGestalt.',
      },
      {
        step: '02',
        title: 'Read Live Hardware Nodes from IORegistry',
        detail:
          'Query AppleSmartBattery, IOMobileFramebuffer / AppleCLCD, and AppleH*CamIn entries through com.apple.mobile.diagnostics_relay to obtain live installed component serials, battery cycles, and raw capacity.',
      },
      {
        step: '03',
        title: 'Inspect Authenticity & Repair Indicators',
        detail:
          'Check GasGauge battery telemetry, hardware authentication flags, and iOS Parts & Service History repair indicators to spot non-genuine or uncalibrated replacements.',
      },
      {
        step: '04',
        title: 'Compare Against Factory Baseline for Verdict',
        detail:
          'Cross-check every live component serial against the factory SysCfg / baseline record: full agreement yields Match (All OEM parts match); any mismatch, failed auth, or repair flag outputs Repaired with the specific part (e.g. Battery·Repair).',
      },
    ],
    calloutTitle: 'Multi-Source Cross-Checking Across iOS Versions',
    calloutBody:
      'MobileGestalt key availability varies by iOS version and chip generation (iOS 17+ restricts several keys). Production tooling combines DiagnosticsRelay GasGauge, live IORegistry nodes, and factory SysCfg baselines so a missing key never triggers a false repair alert.',
    signalsTitle: 'Inspected Components & Fields',
    signals: [
      {
        signal: 'AppleSmartBattery / Serial & CycleCount',
        source: 'IORegistry / GasGauge',
        normal: 'Matches factory + Auth pass',
        meaning: 'Verifies live battery serial, NominalChargeCapacity, DesignCapacity, and cycle count to catch swapped cells or unauthenticated packs',
      },
      {
        signal: 'PanelSerialNumber / CoverglassSerialNumber',
        source: 'MobileGestalt / IORegistry',
        normal: 'Matches factory display SN',
        meaning: 'Checks display assembly and digitizer authenticity alongside True Tone availability',
      },
      {
        signal: 'Front / Rear Camera Module Serial',
        source: 'MobileGestalt / IORegistry',
        normal: 'Matches factory camera modules',
        meaning: 'Compares TrueDepth front camera and rear multi-lens module serials against factory records',
      },
      {
        signal: 'MLBSerialNumber / Pearl / Mesa',
        source: 'lockdown / DiagnosticsRelay',
        normal: 'Logic board & biometrics paired',
        meaning: 'Confirms motherboard serial, baseband, and paired Face ID / Touch ID modules remain original',
      },
    ],
    scriptTitle: 'OEM Parts Verification Scripts',
    notesTitle: 'Troubleshooting & Notes',
    notes: [
      'Querying IORegistry and GasGauge via DiagnosticsRelay requires the device to be unlocked and trusted; unactivated devices expose only basic lockdown properties.',
      'Re-celled batteries can retain the original BMS flex serial, so always cross-check NominalChargeCapacity, DesignCapacity, and CycleCount alongside the serial number.',
      'Empty MobileGestalt values for hardware absent on a given model (e.g. Mesa on Face ID iPhones) are normal and should be skipped rather than flagged as replaced.',
    ],
  },
}

const ja: ApiDetectionCopy = {
  groupTitle: 'ロック・純正部品検知',
  navIcloud: 'iCloud アクティベーションロック',
  navMdm: 'MDM・監視モード検知',
  navOem: 'OEM 純正部品照合',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'コードをコピー',
  copied: 'コピー済み',
  prereqTitle: '前提環境',
  prereqDesc:
    '対象 iOS 端末を USB 接続し（macOS は usbmuxd 標準搭載、Windows は Apple Mobile Device Support が必要）、pymobiledevice3（Bash 解析用に libimobiledevice / jq を任意導入）をインストールしてください：',
  colSignal: '主要フィールド / シグナル',
  colSource: '取得サービス',
  colNormal: '正常 / ロックなし',
  colMeaning: '判定基準',

  icloud: {
    title: 'iCloud アクティベーションロック検知の仕組み',
    subtitle:
      '一括アクティベーションと同じ Apple Albert ハンドシェイクとローカル lockdown 状態を組み合わせ、未アクティベート（Hello 画面）およびアクティベート済み端末の「探す（FMI）」ロックを判定します。',
    principlesTitle: '4 ステップの検知原理',
    principles: [
      {
        step: '01',
        title: 'アクティベーション・ペアリング状態の確認',
        detail:
          'lockdown から ActivationState（Unactivated / Activated）、SerialNumber、IMEI を取得し、Hello 画面かアクティベート済みかを判別します。',
      },
      {
        step: '02',
        title: 'アクティベート済み端末のローカル FMI 確認',
        detail:
          '信頼ペアリング済みの端末では lockdown ドメイン com.apple.fmip の IsAssociated を読み取り、true であれば「探す」が関連付けられていると判定します。',
      },
      {
        step: '03',
        title: '未アクティベート端末の読み取り専用 Albert プローブ',
        detail:
          'com.apple.mobileactivationd から CreateTunnel1SessionInfoRequest を取得し、albert.apple.com の drmHandshake を経て activation-info を deviceActivation へ送信します。',
      },
      {
        step: '04',
        title: 'Content-Type によるロック判定',
        detail:
          '応答の Content-Type が application/x-buddyml（Apple ID 入力を求める BuddyML XML）ならロックあり（ON）、text/xml のアクティベーションレコードならロックなし（OFF）と判定します。レコードは端末へ書き戻しません。',
      },
    ],
    calloutTitle: '読み取り専用プローブは端末をアクティベートしません',
    calloutBody:
      '一括アクティベーションとは異なり、Albert 応答の Content-Type を確認した時点で処理を終了し HandleActivationInfoWithSessionRequest を送信しないため、端末は Hello 画面のまま変更されません。',
    signalsTitle: '主要な判定シグナル',
    signals: [
      {
        signal: 'Content-Type == application/x-buddyml',
        source: 'Apple Albert HTTP',
        normal: 'text/xml',
        meaning: 'アクティベーションロックの確定シグナル（マスク済み Apple ID のヒントを含む場合あり）',
      },
      {
        signal: 'com.apple.fmip / IsAssociated',
        source: 'lockdown',
        normal: 'false / なし',
        meaning: 'アクティベート・ペアリング済み端末のローカル FMI 関連付けフラグ',
      },
      {
        signal: 'ActivationState',
        source: 'lockdown / mobileactivationd',
        normal: 'Activated / Unactivated',
        meaning: 'ローカル確認か未アクティベート Albert プローブかを分岐するための状態値',
      },
      {
        signal: 'SerialNumber / IMEI',
        source: 'lockdown',
        normal: '空でないこと',
        meaning: '未信頼のアクティベート済み端末で外部 GSX / FMI 照会 API を使う際の識別子',
      },
    ],
    scriptTitle: 'iCloud 検知スクリプト',
    notesTitle: '注意点とトラブルシューティング',
    notes: [
      'アクティベート済みでも「このコンピュータを信頼」が未承認の場合、com.apple.fmip は取得できません。先に信頼ペアリングを行うか IMEI/SN 照会を併用してください。',
      'albert.apple.com への HTTPS（443）通信が遮断されている環境では未アクティベートプローブがタイムアウトします。',
      'Tunnel1 Session 非対応の旧機種では、スクリプトが自動的に従来の lockdown ActivationInfo へフォールバックします。',
    ],
  },

  mdm: {
    title: 'MDM・監視モード（DEP）検知',
    subtitle:
      'Apple MobileConfig（MCInstall）の CloudConfiguration、インストール済み構成プロファイル、lockdown の監視フラグを横断確認し、企業 MDM ロックとローカルの SkipSetup 設定を正確に区別します。',
    principlesTitle: '4 ステップの検知原理',
    principles: [
      {
        step: '01',
        title: 'CloudConfiguration の取得（GetCloudConfiguration）',
        detail:
          'com.apple.mobile.MCInstall から ConfigurationURL、IsSupervised、IsMandatory、IsMDMUnremovable、OrganizationName、ConfigurationSource を読み取ります。',
      },
      {
        step: '02',
        title: 'インストール済みプロファイルの検査（GetProfileList）',
        detail:
          'ProfileMetadata と PayloadContent を走査し、PayloadType が com.apple.mdm のペイロードや削除不可・パスコード保護付き管理プロファイルを検出します。',
      },
      {
        step: '03',
        title: 'lockdown 監視フラグの確認',
        detail:
          'com.apple.mobile.chaperone の DeviceIsChaperoned とルート IsSupervised を確認し、Apple Configurator で監視設定された端末も漏れなく検出します。',
      },
      {
        step: '04',
        title: 'ローカル SkipSetup 設定の除外',
        detail:
          '一括アクティベーションでは ConfigurationSource=2（ConfigurationURL なし、IsSupervised=false）を書き込みます。DEP（ConfigurationSource=1 または ConfigurationURL あり）、監視状態、または com.apple.mdm がある場合のみ MDM と判定します。',
      },
    ],
    calloutTitle: 'ローカル SkipSetup による誤検知を防ぐ',
    calloutBody:
      '「アクティベーションと Wi-Fi プロファイル」の手順で書き込まれる ConfigurationSource=2 は設定スキップ用です。CloudConfiguration の有無だけで判定せず、必ず ConfigurationURL・IsSupervised・IsMandatory・IsMDMUnremovable を確認してください。',
    signalsTitle: '主要な判定シグナル',
    signals: [
      {
        signal: 'ConfigurationURL',
        source: 'MCInstall CloudConfiguration',
        normal: '空 / なし',
        meaning: '値があれば Apple Business / School Manager（ABM/ASM）の MDM サーバーに紐付いています',
      },
      {
        signal: 'IsSupervised / DeviceIsChaperoned',
        source: 'MCInstall / lockdown',
        normal: 'false',
        meaning: '組織による監視モードが有効であることを示します',
      },
      {
        signal: 'IsMandatory / IsMDMUnremovable',
        source: 'MCInstall CloudConfiguration',
        normal: 'false',
        meaning: '初期設定での MDM 登録強制またはプロファイル削除禁止を示します',
      },
      {
        signal: 'PayloadType == com.apple.mdm',
        source: 'MCInstall ProfileList',
        normal: '該当なし',
        meaning: '端末にアクティブな MDM プロファイル（ServerURL / CheckInURL を含む）が適用済みです',
      },
    ],
    scriptTitle: 'MDM・監視モード検知スクリプト',
    notesTitle: '注意点とトラブルシューティング',
    notes: [
      'バイパス済みの DEP 端末は稼働中に MDM プロファイルが見えなくても、初期化後の再アクティベーションで ConfigurationURL が再取得されます。',
      'アクティベート済み端末で GetProfileList や com.apple.mobile.chaperone を読むには USB 信頼ペアリングが必要です。',
      'OrganizationName や OrganizationSupportPhone から管理元組織を確認でき、入庫検品時の返品証跡に活用できます。',
    ],
  },

  oem: {
    title: 'OEM 純正部品・修理履歴照合',
    subtitle:
      'DiagnosticsRelay・IORegistry・MobileGestalt を通じてバッテリー、ディスプレイ、カメラ、生体認証、ロジックボードのハードウェアシリアルと認証状態を取得し、出荷時基準との照合で交換部品を特定します。',
    principlesTitle: '4 ステップの検知原理',
    principles: [
      {
        step: '01',
        title: '出荷時識別子とハードウェア基準の取得',
        detail:
          'lockdown と DiagnosticsRelay MobileGestalt から MLBSerialNumber、BatterySerialNumber、ディスプレイ/カバーガラス、前後カメラ、Face ID（Pearl/Savage）/ Touch ID（Mesa）のシリアルを取得します。',
      },
      {
        step: '02',
        title: 'IORegistry からの実機ハードウェア読み取り',
        detail:
          'DiagnosticsRelay で AppleSmartBattery、IOMobileFramebuffer / AppleCLCD、AppleH*CamIn などのノードを照会し、現在搭載されている部品のシリアル、充放電回数、実測容量を取得します。',
      },
      {
        step: '03',
        title: '純正認証と修理フラグの確認',
        detail:
          'GasGauge テレメトリや認証フラグ、iOS の「部品と修理の履歴」関連指標を確認し、非純正部品や未キャリブレーション交換を検出します。',
      },
      {
        step: '04',
        title: '出荷時記録との照合と Match / Repaired 判定',
        detail:
          '全対象部品が工場出荷時 SysCfg と一致し認証を通過すれば Match（All OEM parts match）、不一致や修理フラグがあれば Repaired とし該当部品（例：Battery·Repair）を出力します。',
      },
    ],
    calloutTitle: 'iOS バージョン差を踏まえたマルチソース照合',
    calloutBody:
      'MobileGestalt で取得できるキーは iOS バージョンや機種によって異なります（iOS 17 以降は一部制限あり）。実運用では DiagnosticsRelay GasGauge・IORegistry・出荷時 SysCfg の 3 系統を組み合わせて誤判定を防ぎます。',
    signalsTitle: '主な検査部品とフィールド',
    signals: [
      {
        signal: 'AppleSmartBattery / Serial & CycleCount',
        source: 'IORegistry / GasGauge',
        normal: '出荷時一致・認証通過',
        meaning: 'バッテリーシリアル、NominalChargeCapacity、DesignCapacity、充放電回数を検証し交換・セル移植を検知',
      },
      {
        signal: 'PanelSerialNumber / CoverglassSerialNumber',
        source: 'MobileGestalt / IORegistry',
        normal: '出荷時画面シリアルと一致',
        meaning: 'ディスプレイパネルとデジタイザの純正整合性を確認（True Tone 状態も併用）',
      },
      {
        signal: 'Front / Rear Camera Module Serial',
        source: 'MobileGestalt / IORegistry',
        normal: '出荷時カメラモジュールと一致',
        meaning: 'フロント TrueDepth およびリアカメラモジュールのシリアルを照合',
      },
      {
        signal: 'MLBSerialNumber / Pearl / Mesa',
        source: 'lockdown / DiagnosticsRelay',
        normal: '基板・生体認証が正常ペアリング',
        meaning: 'ロジックボード、ベースバンド、Face ID / Touch ID モジュールの純正性を確認',
      },
    ],
    scriptTitle: 'OEM 純正部品照合スクリプト',
    notesTitle: '注意点とトラブルシューティング',
    notes: [
      'DiagnosticsRelay 経由で IORegistry と GasGauge を取得するには、端末のロック解除と USB 信頼ペアリングが必要です。',
      'BMS 基板を移植した社外バッテリーはシリアルが一致する場合があるため、NominalChargeCapacity・DesignCapacity・CycleCount の整合性も必ず併せて確認してください。',
      'Face ID 機種における Mesa など非搭載ハードウェアのキーが空で返るのは正常であり、交換扱いにはしません。',
    ],
  },
}

const fr: ApiDetectionCopy = {
  groupTitle: 'Détection verrous & OEM',
  navIcloud: 'Verrou d’activation iCloud',
  navMdm: 'MDM et Supervision',
  navOem: 'Vérification pièces OEM',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copier le code',
  copied: 'Copié',
  prereqTitle: 'Prérequis',
  prereqDesc:
    'Connectez l’appareil iOS en USB (usbmuxd est intégré sur macOS ; Apple Mobile Device Support est requis sur Windows) et installez pymobiledevice3 (libimobiledevice et jq en option pour Bash) :',
  colSignal: 'Champ / Signal clé',
  colSource: 'Service',
  colNormal: 'État sain',
  colMeaning: 'Interprétation',

  icloud: {
    title: 'Détection du verrou d’activation iCloud',
    subtitle:
      'Reprend le protocole de négociation Apple Albert utilisé lors de l’activation sans intervention ainsi que l’état lockdown local afin d’identifier un verrou iCloud / Localiser (FMI) sur appareil non activé ou déjà activé.',
    principlesTitle: 'Principe de détection en 4 étapes',
    principles: [
      {
        step: '01',
        title: 'Lire l’état d’activation et d’appairage',
        detail:
          'Interrogez lockdown pour ActivationState (Unactivated / Activated), SerialNumber et IMEI afin de choisir le chemin de vérification adapté.',
      },
      {
        step: '02',
        title: 'Vérifier le domaine FMI local si activé',
        detail:
          'Sur un appareil activé et approuvé, lisez IsAssociated dans le domaine com.apple.fmip : la valeur true confirme l’association à Localiser mon iPhone.',
      },
      {
        step: '03',
        title: 'Sonder Apple Albert en lecture seule si non activé',
        detail:
          'Demandez CreateTunnel1SessionInfoRequest à com.apple.mobileactivationd, réalisez drmHandshake sur albert.apple.com puis soumettez activation-info à deviceActivation.',
      },
      {
        step: '04',
        title: 'Trancher selon le Content-Type HTTP',
        detail:
          'Un Content-Type application/x-buddyml (page XML demandant l’identifiant Apple) confirme le verrou iCloud (ON) ; une réponse text/xml contenant un ticket d’activation confirme l’absence de verrou (OFF), sans activer l’appareil.',
      },
    ],
    calloutTitle: 'La sonde en lecture seule n’active pas l’appareil',
    calloutBody:
      'Contrairement au script d’activation en lot, le contrôle s’arrête dès la lecture du Content-Type renvoyé par Albert. HandleActivationInfoWithSessionRequest n’est jamais appelé et l’appareil reste sur l’écran Bonjour.',
    signalsTitle: 'Signaux clés de détection',
    signals: [
      {
        signal: 'Content-Type == application/x-buddyml',
        source: 'Apple Albert HTTP',
        normal: 'text/xml',
        meaning: 'Indicateur faisant foi d’un verrou d’activation ; le XML contient souvent l’e-mail Apple ID masqué',
      },
      {
        signal: 'com.apple.fmip / IsAssociated',
        source: 'lockdown',
        normal: 'false / absent',
        meaning: 'Indicateur local Localiser mon iPhone sur appareil activé et approuvé',
      },
      {
        signal: 'ActivationState',
        source: 'lockdown / mobileactivationd',
        normal: 'Activated / Unactivated',
        meaning: 'Détermine s’il faut lire le domaine FMI local ou lancer la sonde Albert',
      },
      {
        signal: 'SerialNumber / IMEI',
        source: 'lockdown',
        normal: 'Non vide',
        meaning: 'Identifiants de secours pour une vérification cloud GSX / FMI si l’appareil n’est pas encore approuvé',
      },
    ],
    scriptTitle: 'Scripts de détection iCloud',
    notesTitle: 'Dépannage et remarques',
    notes: [
      'Si l’appareil activé n’a pas validé « Faire confiance à cet ordinateur », com.apple.fmip reste inaccessible via lockdown : effectuez l’appairage USB ou interrogez via IMEI/SN.',
      'Vérifiez que l’accès HTTPS sortant (port 443) vers albert.apple.com est autorisé sur le poste de contrôle.',
      'Les anciens modèles ne supportant pas Tunnel1 basculent automatiquement sur le champ lockdown ActivationInfo.',
    ],
  },

  mdm: {
    title: 'Détection MDM, DEP et Supervision',
    subtitle:
      'Analyse CloudConfiguration (MCInstall), la liste des profils installés et les drapeaux chaperone de lockdown pour détecter un enrôlement ABM/ASM (DEP), un profil MDM actif ou une supervision.',
    principlesTitle: 'Principe de détection en 4 étapes',
    principles: [
      {
        step: '01',
        title: 'Lire CloudConfiguration (GetCloudConfiguration)',
        detail:
          'Interrogez com.apple.mobile.MCInstall pour récupérer ConfigurationURL, IsSupervised, IsMandatory, IsMDMUnremovable, OrganizationName et ConfigurationSource.',
      },
      {
        step: '02',
        title: 'Auditer les profils installés (GetProfileList)',
        detail:
          'Parcourez ProfileMetadata et PayloadContent pour repérer tout payload com.apple.mdm, HasRemovalPasscode ou profil non supprimable.',
      },
      {
        step: '03',
        title: 'Vérifier les drapeaux de supervision lockdown',
        detail:
          'Contrôlez DeviceIsChaperoned dans com.apple.mobile.chaperone et IsSupervised afin de repérer les appareils supervisés via Apple Configurator.',
      },
      {
        step: '04',
        title: 'Écarter le SkipSetup écrit lors de l’activation locale',
        detail:
          'L’activation sans intervention écrit ConfigurationSource=2 sans ConfigurationURL et avec IsSupervised=false. Ne signalez un verrou MDM qu’en présence d’une ConfigurationURL, de ConfigurationSource=1, d’une supervision/obligation ou d’un payload com.apple.mdm.',
      },
    ],
    calloutTitle: 'Distinguer un verrou DEP du SkipSetup local',
    calloutBody:
      'Comme indiqué dans Activation & profil Wi-Fi, le script d’activation écrit ConfigurationSource=2 pour ignorer l’assistant de configuration. Ne concluez jamais à un MDM sur la seule présence de CloudConfiguration : vérifiez toujours ConfigurationURL, IsSupervised, IsMandatory ou IsMDMUnremovable.',
    signalsTitle: 'Signaux clés de détection',
    signals: [
      {
        signal: 'ConfigurationURL',
        source: 'MCInstall CloudConfiguration',
        normal: 'Vide / absent',
        meaning: 'Une URL présente confirme l’enrôlement dans Apple Business / School Manager (DEP)',
      },
      {
        signal: 'IsSupervised / DeviceIsChaperoned',
        source: 'MCInstall / lockdown',
        normal: 'false',
        meaning: 'Indique que l’appareil est supervisé par une organisation',
      },
      {
        signal: 'IsMandatory / IsMDMUnremovable',
        source: 'MCInstall CloudConfiguration',
        normal: 'false',
        meaning: 'Enrôlement MDM obligatoire ou profil impossible à supprimer par l’utilisateur',
      },
      {
        signal: 'PayloadType == com.apple.mdm',
        source: 'MCInstall ProfileList',
        normal: 'Aucune occurrence',
        meaning: 'Un profil MDM actif (ServerURL / CheckInURL) est actuellement installé',
      },
    ],
    scriptTitle: 'Scripts de détection MDM et Supervision',
    notesTitle: 'Dépannage et remarques',
    notes: [
      'Un appareil DEP contourné (bypass) peut paraître sans profil actif mais récupérera ConfigurationURL après un effacement complet.',
      'La lecture de GetProfileList et com.apple.mobile.chaperone sur un appareil activé requiert une approbation USB préalable.',
      'OrganizationName et OrganizationSupportPhone identifient directement l’organisation propriétaire lors du contrôle d’entrée en stock.',
    ],
  },

  oem: {
    title: 'Vérification des pièces d’origine OEM',
    subtitle:
      'Collecte les numéros de série matériels et indicateurs d’authenticité (batterie, écran, caméras, biométrie, carte mère) via DiagnosticsRelay, IORegistry et MobileGestalt pour distinguer les appareils 100 % OEM des appareils réparés.',
    principlesTitle: 'Principe de détection en 4 étapes',
    principles: [
      {
        step: '01',
        title: 'Collecter les identifiants d’usine',
        detail:
          'Lisez MLBSerialNumber, BatterySerialNumber, les numéros de série écran/verre, caméras avant/arrière et modules Face ID (Pearl/Savage) ou Touch ID (Mesa) via lockdown et MobileGestalt.',
      },
      {
        step: '02',
        title: 'Lire les nœuds matériels IORegistry en direct',
        detail:
          'Interrogez AppleSmartBattery, IOMobileFramebuffer / AppleCLCD et AppleH*CamIn via DiagnosticsRelay pour obtenir les séries actives, cycles de charge et capacité réelle.',
      },
      {
        step: '03',
        title: 'Contrôler l’authenticité et les alertes de réparation',
        detail:
          'Vérifiez la télémétrie GasGauge, les drapeaux d’authentification matérielle et les marqueurs liés à l’historique des pièces et réparations iOS.',
      },
      {
        step: '04',
        title: 'Comparer au référentiel d’usine (Match / Repaired)',
        detail:
          'Comparez chaque composant actif à la référence SysCfg d’origine : correspondance totale = Match (All OEM parts match) ; écart ou échec d’authentification = Repaired avec le composant en cause (ex. Battery·Repair).',
      },
    ],
    calloutTitle: 'Recoupement multi-sources selon les versions d’iOS',
    calloutBody:
      'La disponibilité des clés MobileGestalt varie selon la version d’iOS et le modèle (iOS 17+ restreint plusieurs clés). Combinez DiagnosticsRelay GasGauge, les nœuds IORegistry et la base SysCfg d’usine pour éviter les faux positifs.',
    signalsTitle: 'Composants et champs vérifiés',
    signals: [
      {
        signal: 'AppleSmartBattery / Serial & CycleCount',
        source: 'IORegistry / GasGauge',
        normal: 'Conforme usine + Auth OK',
        meaning: 'Vérifie la série batterie, NominalChargeCapacity, DesignCapacity et le nombre de cycles',
      },
      {
        signal: 'PanelSerialNumber / CoverglassSerialNumber',
        source: 'MobileGestalt / IORegistry',
        normal: 'Identique au SN écran d’usine',
        meaning: 'Contrôle l’authenticité du bloc écran et du tactile en complément de True Tone',
      },
      {
        signal: 'Front / Rear Camera Module Serial',
        source: 'MobileGestalt / IORegistry',
        normal: 'Identique aux modules d’usine',
        meaning: 'Compare les numéros de série des modules caméra TrueDepth avant et multi-capteurs arrière',
      },
      {
        signal: 'MLBSerialNumber / Pearl / Mesa',
        source: 'lockdown / DiagnosticsRelay',
        normal: 'Carte mère & biométrie appairées',
        meaning: 'Vérifie l’intégrité de la carte mère, de la bande de base et des modules Face ID / Touch ID',
      },
    ],
    scriptTitle: 'Scripts de vérification OEM',
    notesTitle: 'Dépannage et remarques',
    notes: [
      'L’interrogation d’IORegistry et GasGauge via DiagnosticsRelay nécessite un appareil déverrouillé et approuvé par l’ordinateur.',
      'Une batterie reconditionnée avec transfert de carte BMS peut conserver la série d’origine : croisez toujours avec NominalChargeCapacity, DesignCapacity et CycleCount.',
      'Une clé MobileGestalt vide pour un capteur absent du modèle (ex. Mesa sur un iPhone Face ID) est normale et ne doit pas être signalée comme pièce remplacée.',
    ],
  },
}

const es: ApiDetectionCopy = {
  groupTitle: 'Detección de bloqueos y OEM',
  navIcloud: 'Bloqueo de activación iCloud',
  navMdm: 'MDM y Supervisión',
  navOem: 'Verificación de piezas OEM',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copiar código',
  copied: 'Copiado',
  prereqTitle: 'Requisitos previos',
  prereqDesc:
    'Conecta el dispositivo iOS por USB (macOS incluye usbmuxd; en Windows se requiere Apple Mobile Device Support) e instala pymobiledevice3 (opcionalmente libimobiledevice y jq para Bash):',
  colSignal: 'Campo / Señal clave',
  colSource: 'Servicio',
  colNormal: 'Estado limpio',
  colMeaning: 'Interpretación',

  icloud: {
    title: 'Detección de bloqueo de activación iCloud',
    subtitle:
      'Utiliza el mismo protocolo de negociación Apple Albert que la activación desatendida junto con el estado local de lockdown para detectar iCloud / Buscar mi iPhone (FMI) en equipos sin activar o ya activados.',
    principlesTitle: 'Cómo funciona la detección en 4 pasos',
    principles: [
      {
        step: '01',
        title: 'Leer estado de activación y emparejamiento',
        detail:
          'Consulta ActivationState (Unactivated / Activated), SerialNumber e IMEI en lockdown para determinar si el equipo está en la pantalla Hola o ya activado.',
      },
      {
        step: '02',
        title: 'Revisar el dominio local FMI en equipos activados',
        detail:
          'En un dispositivo activado y confiado, lee IsAssociated dentro del dominio com.apple.fmip; si es true, Buscar mi iPhone está asociado localmente.',
      },
      {
        step: '03',
        title: 'Sonda DRM de solo lectura contra Apple Albert',
        detail:
          'Solicita CreateTunnel1SessionInfoRequest a com.apple.mobileactivationd, realiza drmHandshake en albert.apple.com y envía activation-info a deviceActivation.',
      },
      {
        step: '04',
        title: 'Determinar bloqueo según Content-Type',
        detail:
          'Si Apple responde con Content-Type: application/x-buddyml (XML solicitando el Apple ID anterior), existe bloqueo iCloud (ON). Una respuesta text/xml con registro de activación confirma OFF sin activar el dispositivo.',
      },
    ],
    calloutTitle: 'La sonda de solo lectura no activa el dispositivo',
    calloutBody:
      'A diferencia del flujo de activación por lotes, el detector termina tras inspeccionar el Content-Type de Apple Albert y nunca envía HandleActivationInfoWithSessionRequest, dejando el teléfono intacto en la pantalla Hola.',
    signalsTitle: 'Señales clave de detección',
    signals: [
      {
        signal: 'Content-Type == application/x-buddyml',
        source: 'Apple Albert HTTP',
        normal: 'text/xml',
        meaning: 'Indicador definitivo de bloqueo de activación; el XML suele incluir el correo enmascarado',
      },
      {
        signal: 'com.apple.fmip / IsAssociated',
        source: 'lockdown',
        normal: 'false / ausente',
        meaning: 'Indicador local de Buscar mi iPhone en dispositivos activados y confiados',
      },
      {
        signal: 'ActivationState',
        source: 'lockdown / mobileactivationd',
        normal: 'Activated / Unactivated',
        meaning: 'Define si se consulta el dominio FMI local o la sonda de solo lectura en Albert',
      },
      {
        signal: 'SerialNumber / IMEI',
        source: 'lockdown',
        normal: 'No vacío',
        meaning: 'Identificadores alternativos para consulta GSX / FMI en la nube si el equipo no está emparejado',
      },
    ],
    scriptTitle: 'Scripts de detección iCloud',
    notesTitle: 'Notas y resolución de problemas',
    notes: [
      'En dispositivos activados que aún no han pulsado «Confiar en este ordenador», lockdown no puede leer el dominio privado com.apple.fmip; completa primero el emparejamiento o consulta por IMEI/SN.',
      'Asegúrate de tener salida HTTPS (puerto 443) hacia albert.apple.com desde el equipo de inspección.',
      'Los modelos antiguos sin soporte de sesión Tunnel1 recurren automáticamente a lockdown ActivationInfo.',
    ],
  },

  mdm: {
    title: 'Detección de MDM, DEP y Supervisión',
    subtitle:
      'Inspecciona CloudConfiguration (MCInstall), los perfiles instalados y las banderas chaperone de lockdown para detectar inscripción empresarial ABM/ASM (DEP), perfiles MDM activos y supervisión.',
    principlesTitle: 'Cómo funciona la detección en 4 pasos',
    principles: [
      {
        step: '01',
        title: 'Consultar CloudConfiguration (GetCloudConfiguration)',
        detail:
          'Lee mediante com.apple.mobile.MCInstall los campos ConfigurationURL, IsSupervised, IsMandatory, IsMDMUnremovable, OrganizationName y ConfigurationSource.',
      },
      {
        step: '02',
        title: 'Auditar perfiles instalados (GetProfileList)',
        detail:
          'Recorre ProfileMetadata y PayloadContent buscando payloads con PayloadType == com.apple.mdm, HasRemovalPasscode o perfiles no eliminables.',
      },
      {
        step: '03',
        title: 'Comprobar banderas de supervisión en lockdown',
        detail:
          'Revisa DeviceIsChaperoned en com.apple.mobile.chaperone y la clave raíz IsSupervised para detectar dispositivos supervisados con Apple Configurator.',
      },
      {
        step: '04',
        title: 'Diferenciar DEP/MDM del SkipSetup local',
        detail:
          'La activación desatendida escribe ConfigurationSource=2 sin ConfigurationURL y con IsSupervised=false. Solo marca MDM si existe ConfigurationURL, ConfigurationSource=1, supervisión/obligatoriedad o un perfil com.apple.mdm.',
      },
    ],
    calloutTitle: 'Evitar falsos positivos por SkipSetup local',
    calloutBody:
      'Como se detalla en Activación y perfil Wi-Fi, la activación local escribe ConfigurationSource=2 para omitir el asistente inicial. No asumas MDM solo porque CloudConfiguration exista; verifica siempre ConfigurationURL, IsSupervised, IsMandatory o IsMDMUnremovable.',
    signalsTitle: 'Señales clave de detección',
    signals: [
      {
        signal: 'ConfigurationURL',
        source: 'MCInstall CloudConfiguration',
        normal: 'Vacío / ausente',
        meaning: 'Una URL presente confirma inscripción en Apple Business / School Manager (DEP)',
      },
      {
        signal: 'IsSupervised / DeviceIsChaperoned',
        source: 'MCInstall / lockdown',
        normal: 'false',
        meaning: 'Indica que el dispositivo está supervisado por una organización',
      },
      {
        signal: 'IsMandatory / IsMDMUnremovable',
        source: 'MCInstall CloudConfiguration',
        normal: 'false',
        meaning: 'Inscripción MDM obligatoria o perfil bloqueado contra eliminación',
      },
      {
        signal: 'PayloadType == com.apple.mdm',
        source: 'MCInstall ProfileList',
        normal: 'Sin coincidencias',
        meaning: 'Perfil MDM activo instalado en el equipo (incluye ServerURL / CheckInURL)',
      },
    ],
    scriptTitle: 'Scripts de detección de MDM y Supervisión',
    notesTitle: 'Notas y resolución de problemas',
    notes: [
      'Un equipo DEP con bypass puede no mostrar perfil MDM activo en uso normal, pero volverá a descargar ConfigurationURL tras borrarse y reactivarse.',
      'Leer GetProfileList y com.apple.mobile.chaperone en un equipo activado exige haber completado la confianza USB.',
      'OrganizationName y OrganizationSupportPhone permiten identificar a la organización propietaria al recibir inventario.',
    ],
  },

  oem: {
    title: 'Verificación de piezas originales OEM',
    subtitle:
      'Extrae los números de serie de hardware e indicadores de autenticidad (batería, pantalla, cámaras, biometría y placa base) mediante DiagnosticsRelay, IORegistry y MobileGestalt para distinguir equipos 100 % OEM de equipos reparados.',
    principlesTitle: 'Cómo funciona la detección en 4 pasos',
    principles: [
      {
        step: '01',
        title: 'Recopilar identificadores de fábrica',
        detail:
          'Lee MLBSerialNumber, BatterySerialNumber, series de pantalla/cristal, cámaras frontal/trasera y módulos Face ID (Pearl/Savage) o Touch ID (Mesa) vía lockdown y MobileGestalt.',
      },
      {
        step: '02',
        title: 'Consultar nodos hardware en vivo de IORegistry',
        detail:
          'Consulta AppleSmartBattery, IOMobileFramebuffer / AppleCLCD y AppleH*CamIn mediante DiagnosticsRelay para obtener series reales, ciclos de batería y capacidad nominal.',
      },
      {
        step: '03',
        title: 'Verificar autenticidad e indicadores de reparación',
        detail:
          'Inspecciona la telemetría GasGauge, banderas de autenticación y marcadores del historial de piezas y servicio de iOS para detectar reemplazos no originales o sin calibrar.',
      },
      {
        step: '04',
        title: 'Cruzar contra la línea base de fábrica (Match / Repaired)',
        detail:
          'Compara cada serie activa con el registro SysCfg de fábrica: coincidencia total devuelve Match (All OEM parts match); cualquier discrepancia o alerta devuelve Repaired indicando la pieza (p. ej. Battery·Repair).',
      },
    ],
    calloutTitle: 'Validación multifuente entre versiones de iOS',
    calloutBody:
      'La disponibilidad de claves en MobileGestalt cambia según la versión de iOS y el modelo (iOS 17+ restringe varias claves). Combina DiagnosticsRelay GasGauge, nodos IORegistry y línea base SysCfg para evitar falsas alertas.',
    signalsTitle: 'Componentes y campos verificados',
    signals: [
      {
        signal: 'AppleSmartBattery / Serial & CycleCount',
        source: 'IORegistry / GasGauge',
        normal: 'Coincide con fábrica + Auth OK',
        meaning: 'Comprueba serie real de batería, NominalChargeCapacity, DesignCapacity y ciclos de carga',
      },
      {
        signal: 'PanelSerialNumber / CoverglassSerialNumber',
        source: 'MobileGestalt / IORegistry',
        normal: 'Coincide con SN de pantalla de fábrica',
        meaning: 'Verifica el módulo de pantalla y digitalizador junto con el estado de True Tone',
      },
      {
        signal: 'Front / Rear Camera Module Serial',
        source: 'MobileGestalt / IORegistry',
        normal: 'Coincide con módulos de fábrica',
        meaning: 'Compara las series de la cámara frontal TrueDepth y el módulo trasero multicámara',
      },
      {
        signal: 'MLBSerialNumber / Pearl / Mesa',
        source: 'lockdown / DiagnosticsRelay',
        normal: 'Placa y biometría emparejadas',
        meaning: 'Confirma que la placa base, banda base y módulos Face ID / Touch ID siguen siendo originales',
      },
    ],
    scriptTitle: 'Scripts de verificación OEM',
    notesTitle: 'Notas y resolución de problemas',
    notes: [
      'Consultar IORegistry y GasGauge mediante DiagnosticsRelay requiere que el dispositivo esté desbloqueado y confíe en el equipo host.',
      'Las baterías con celda trasplantada pueden conservar la serie del flex BMS original; verifica siempre NominalChargeCapacity, DesignCapacity y CycleCount.',
      'Las claves MobileGestalt vacías para hardware inexistente en ese modelo (como Mesa en iPhone con Face ID) son normales y no indican reemplazo.',
    ],
  },
}

const it: ApiDetectionCopy = {
  groupTitle: 'Rilevamento blocchi e OEM',
  navIcloud: 'Blocco attivazione iCloud',
  navMdm: 'MDM e Supervisione',
  navOem: 'Verifica componenti OEM',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copia codice',
  copied: 'Copiato',
  prereqTitle: 'Prerequisiti',
  prereqDesc:
    'Collega il dispositivo iOS via USB (macOS include usbmuxd; su Windows occorre Apple Mobile Device Support) e installa pymobiledevice3 (opzionalmente libimobiledevice e jq per Bash):',
  colSignal: 'Campo / Segnale chiave',
  colSource: 'Servizio',
  colNormal: 'Valore pulito',
  colMeaning: 'Interpretazione',

  icloud: {
    title: 'Rilevamento blocco attivazione iCloud',
    subtitle:
      'Sfrutta lo stesso handshake Apple Albert dell’attivazione automatica insieme allo stato lockdown locale per verificare il blocco iCloud / Dov’è (FMI) su dispositivi non attivati o già attivati.',
    principlesTitle: 'Come funziona il rilevamento in 4 fasi',
    principles: [
      {
        step: '01',
        title: 'Leggere stato di attivazione e abbinamento',
        detail:
          'Interroga lockdown per ActivationState (Unactivated / Activated), SerialNumber e IMEI così da scegliere il percorso di verifica corretto.',
      },
      {
        step: '02',
        title: 'Controllare il dominio FMI locale se attivato',
        detail:
          'Su un dispositivo attivato e autorizzato, leggi IsAssociated nel dominio com.apple.fmip: true conferma l’associazione locale a Dov’è.',
      },
      {
        step: '03',
        title: 'Sonda DRM in sola lettura su Apple Albert',
        detail:
          'Richiedi CreateTunnel1SessionInfoRequest a com.apple.mobileactivationd, esegui drmHandshake su albert.apple.com e invia activation-info a deviceActivation.',
      },
      {
        step: '04',
        title: 'Classificare il blocco dal Content-Type',
        detail:
          'Se Apple risponde con Content-Type: application/x-buddyml (XML di richiesta Apple ID), il dispositivo ha il blocco iCloud attivo (ON); una risposta text/xml conferma OFF senza attivare il telefono.',
      },
    ],
    calloutTitle: 'La sonda in sola lettura non attiva il dispositivo',
    calloutBody:
      'A differenza dello script di attivazione in blocco, la verifica termina subito dopo aver letto il Content-Type da Albert. Non chiamando mai HandleActivationInfoWithSessionRequest, il dispositivo resta intatto nella schermata Ciao.',
    signalsTitle: 'Segnali chiave di rilevamento',
    signals: [
      {
        signal: 'Content-Type == application/x-buddyml',
        source: 'Apple Albert HTTP',
        normal: 'text/xml',
        meaning: 'Segnale autorevole di blocco attivazione; l’XML include spesso l’email Apple ID oscurata',
      },
      {
        signal: 'com.apple.fmip / IsAssociated',
        source: 'lockdown',
        normal: 'false / assente',
        meaning: 'Flag locale di Dov’è su dispositivi attivati e abbinati via USB',
      },
      {
        signal: 'ActivationState',
        source: 'lockdown / mobileactivationd',
        normal: 'Activated / Unactivated',
        meaning: 'Determina se leggere il dominio FMI locale o eseguire la sonda Albert',
      },
      {
        signal: 'SerialNumber / IMEI',
        source: 'lockdown',
        normal: 'Non vuoto',
        meaning: 'Identificativi utili per interrogazioni cloud GSX / FMI quando il dispositivo non è ancora autorizzato',
      },
    ],
    scriptTitle: 'Script di rilevamento iCloud',
    notesTitle: 'Note e risoluzione problemi',
    notes: [
      'Su un dispositivo attivato senza «Autorizza questo computer», lockdown non può leggere il dominio privato com.apple.fmip: completa prima l’abbinamento USB o verifica tramite IMEI/SN.',
      'Assicurati che il traffico HTTPS in uscita (porta 443) verso albert.apple.com sia consentito.',
      'I modelli meno recenti senza supporto Tunnel1 passano automaticamente al fallback lockdown ActivationInfo.',
    ],
  },

  mdm: {
    title: 'Rilevamento MDM, DEP e Supervisione',
    subtitle:
      'Verifica CloudConfiguration (MCInstall), i profili installati e i flag chaperone di lockdown per individuare iscrizioni ABM/ASM (DEP), profili MDM attivi e supervisione aziendale.',
    principlesTitle: 'Come funziona il rilevamento in 4 fasi',
    principles: [
      {
        step: '01',
        title: 'Leggere CloudConfiguration (GetCloudConfiguration)',
        detail:
          'Interroga com.apple.mobile.MCInstall per controllare ConfigurationURL, IsSupervised, IsMandatory, IsMDMUnremovable, OrganizationName e ConfigurationSource.',
      },
      {
        step: '02',
        title: 'Ispezionare i profili installati (GetProfileList)',
        detail:
          'Esamina ProfileMetadata e PayloadContent alla ricerca di payload com.apple.mdm, HasRemovalPasscode o profili gestiti non rimovibili.',
      },
      {
        step: '03',
        title: 'Verificare i flag di supervisione lockdown',
        detail:
          'Controlla DeviceIsChaperoned nel dominio com.apple.mobile.chaperone e la chiave radice IsSupervised per intercettare dispositivi supervisionati via Apple Configurator.',
      },
      {
        step: '04',
        title: 'Distinguere DEP/MDM dal SkipSetup locale',
        detail:
          'L’attivazione automatica scrive ConfigurationSource=2 senza ConfigurationURL e con IsSupervised=false. Segnala MDM solo in presenza di ConfigurationURL, ConfigurationSource=1, supervisione/obbligo o payload com.apple.mdm.',
      },
    ],
    calloutTitle: 'Evitare falsi positivi dal SkipSetup locale',
    calloutBody:
      'Come illustrato in Attivazione e profilo Wi-Fi, lo script di attivazione scrive ConfigurationSource=2 per saltare la configurazione iniziale. Non giudicare MDM solo perché CloudConfiguration è presente: verifica sempre ConfigurationURL, IsSupervised, IsMandatory o IsMDMUnremovable.',
    signalsTitle: 'Segnali chiave di rilevamento',
    signals: [
      {
        signal: 'ConfigurationURL',
        source: 'MCInstall CloudConfiguration',
        normal: 'Vuoto / assente',
        meaning: 'Un URL presente conferma l’iscrizione in Apple Business / School Manager (DEP)',
      },
      {
        signal: 'IsSupervised / DeviceIsChaperoned',
        source: 'MCInstall / lockdown',
        normal: 'false',
        meaning: 'Indica che il dispositivo è supervisionato da un’organizzazione',
      },
      {
        signal: 'IsMandatory / IsMDMUnremovable',
        source: 'MCInstall CloudConfiguration',
        normal: 'false',
        meaning: 'Iscrizione MDM obbligatoria o profilo non rimovibile dall’utente',
      },
      {
        signal: 'PayloadType == com.apple.mdm',
        source: 'MCInstall ProfileList',
        normal: 'Nessuna corrispondenza',
        meaning: 'Profilo MDM attivo installato sul dispositivo (contiene ServerURL / CheckInURL)',
      },
    ],
    scriptTitle: 'Script di rilevamento MDM e Supervisione',
    notesTitle: 'Note e risoluzione problemi',
    notes: [
      'Un dispositivo DEP aggirato (bypass) può non mostrare profili MDM in uso normale, ma scaricherà nuovamente ConfigurationURL dopo il ripristino.',
      'La lettura di GetProfileList e com.apple.mobile.chaperone su dispositivi attivati richiede l’abbinamento USB autorizzato.',
      'OrganizationName e OrganizationSupportPhone mostrano direttamente l’ente gestore per le verifiche in ingresso magazzino.',
    ],
  },

  oem: {
    title: 'Verifica componenti originali OEM',
    subtitle:
      'Raccoglie seriali hardware e segnali di autenticità (batteria, schermo, fotocamere, biometria e scheda logica) tramite DiagnosticsRelay, IORegistry e MobileGestalt per distinguere dispositivi completamente OEM da quelli riparati.',
    principlesTitle: 'Come funziona il rilevamento in 4 fasi',
    principles: [
      {
        step: '01',
        title: 'Raccogliere gli identificativi di fabbrica',
        detail:
          'Leggi MLBSerialNumber, BatterySerialNumber, seriali di schermo/vetro, fotocamere anteriore/posteriore e moduli Face ID (Pearl/Savage) o Touch ID (Mesa) da lockdown e MobileGestalt.',
      },
      {
        step: '02',
        title: 'Leggere i nodi hardware attivi in IORegistry',
        detail:
          'Interroga AppleSmartBattery, IOMobileFramebuffer / AppleCLCD e AppleH*CamIn tramite DiagnosticsRelay per ottenere seriali reali, cicli batteria e capacità nominale.',
      },
      {
        step: '03',
        title: 'Verificare autenticità e indicatori di riparazione',
        detail:
          'Controlla la telemetria GasGauge, i flag di autenticazione hardware e gli indicatori legati a Cronologia parti e assistenza iOS per rilevare componenti non originali.',
      },
      {
        step: '04',
        title: 'Confrontare con la baseline di fabbrica (Match / Repaired)',
        detail:
          'Confronta ogni componente attivo con il record SysCfg di fabbrica: piena corrispondenza = Match (All OEM parts match); discrepanze o errori di autenticazione = Repaired con il componente interessato (es. Battery·Repair).',
      },
    ],
    calloutTitle: 'Verifica multi-sorgente tra versioni iOS',
    calloutBody:
      'La disponibilità delle chiavi MobileGestalt varia tra versioni iOS e modelli (iOS 17+ limita diverse chiavi). Combina DiagnosticsRelay GasGauge, nodi IORegistry e baseline SysCfg di fabbrica per evitare falsi allarmi.',
    signalsTitle: 'Componenti e campi verificati',
    signals: [
      {
        signal: 'AppleSmartBattery / Serial & CycleCount',
        source: 'IORegistry / GasGauge',
        normal: 'Conforme fabbrica + Auth OK',
        meaning: 'Verifica seriale batteria, NominalChargeCapacity, DesignCapacity e numero di cicli',
      },
      {
        signal: 'PanelSerialNumber / CoverglassSerialNumber',
        source: 'MobileGestalt / IORegistry',
        normal: 'Corrisponde al SN schermo di fabbrica',
        meaning: 'Controlla l’autenticità del gruppo display e touch insieme allo stato True Tone',
      },
      {
        signal: 'Front / Rear Camera Module Serial',
        source: 'MobileGestalt / IORegistry',
        normal: 'Corrisponde ai moduli di fabbrica',
        meaning: 'Confronta i seriali della fotocamera anteriore TrueDepth e del modulo posteriore',
      },
      {
        signal: 'MLBSerialNumber / Pearl / Mesa',
        source: 'lockdown / DiagnosticsRelay',
        normal: 'Scheda logica e biometria abbinate',
        meaning: 'Conferma che scheda madre, baseband e moduli Face ID / Touch ID siano originali',
      },
    ],
    scriptTitle: 'Script di verifica OEM',
    notesTitle: 'Note e risoluzione problemi',
    notes: [
      'L’accesso a IORegistry e GasGauge via DiagnosticsRelay richiede un dispositivo sbloccato e autorizzato tramite fiducia USB.',
      'Le batterie con cella sostituita possono mantenere il seriale del flex BMS originale: controlla sempre anche NominalChargeCapacity, DesignCapacity e CycleCount.',
      'Chiavi MobileGestalt vuote per hardware non presente sul modello (es. Mesa su iPhone con Face ID) sono normali e non vanno segnalate come sostituzioni.',
    ],
  },
}

export const apiDetectionCopy: Record<Locale, ApiDetectionCopy> = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  en,
  ja,
  fr,
  es,
  it,
}

export interface DetectionScriptComments {
  depsTitle: string
  depsOptional: string

  // Pure libimobiledevice Bash
  libListUdid: string
  libIcAlbertProbe: string
  libMdmChaperone: string
  libMdmCfgutil: string
  libOemBattery: string
  libOemIoreg: string
  libOemGestalt: string

  // iCloud Bash & Python
  icListUdid: string
  icReadBasic: string
  icActivatedPath: string
  icUnactivatedPath: string
  icPyDoc: string
  icPyLocalCheck: string
  icPyAlbertProbe: string
  icPyReadOnlyNote: string

  // MDM Bash & Python
  mdmListUdid: string
  mdmReadCloud: string
  mdmReadProfiles: string
  mdmReadChaperone: string
  mdmIgnoreLocalSkip: string
  mdmPyDoc: string

  // OEM Bash & Python
  oemListUdid: string
  oemReadLockdown: string
  oemReadBattery: string
  oemReadGestalt: string
  oemPyDoc: string
  oemPyCompareNote: string
}

export const detectionScriptComments: Record<Locale, DetectionScriptComments> = {
  'zh-CN': {
    depsTitle: '方式 A：原生 C 工具链 (libimobiledevice + libideviceactivation)',
    depsOptional: '方式 B：Python 工具链 (pymobiledevice3，支持 MCInstall / Tunnel1 完整检测)',
    libListUdid: '列出已连接设备 UDID：idevice_id -l',
    libIcAlbertProbe: '3. 未激活设备：提取 ActivationInfo plist 并用 curl 向 Apple Albert 发起只读探测',
    libMdmChaperone: '1. 通过 ideviceinfo 读取 lockdown 监管与限制域',
    libMdmCfgutil: '2. 可选（macOS 安装 Apple Configurator 时）：通过 cfgutil 读取监管状态与描述文件列表',
    libOemBattery: '2. 通过 idevicediagnostics 读取电池 GasGauge 信息',
    libOemIoreg: '3. 通过 idevicediagnostics 查询 IORegistry AppleSmartBattery 节点',
    libOemGestalt: '4. 通过 idevicediagnostics mobilegestalt 查询各核心部件序列号',
    icListUdid: '列出已连接设备 UDID：pymobiledevice3 usbmux list',
    icReadBasic: '1. 读取基础激活状态、序列号与 IMEI',
    icActivatedPath: '2. 已激活设备：检查本地 com.apple.fmip / IsAssociated',
    icUnactivatedPath: '3. 未激活设备：调用只读 Albert DRM 探测脚本（不回写激活票据）',
    icPyDoc: '检测 iCloud 激活锁：已激活查本地 FMI，未激活执行只读 Apple Albert 探测',
    icPyLocalCheck: '已激活设备：读取本地 com.apple.fmip 关联状态',
    icPyAlbertProbe: '未激活设备：与 Apple Albert 执行只读 Tunnel1/Legacy 探测',
    icPyReadOnlyNote: '注意：不发送 HandleActivationInfoWithSessionRequest，保持设备未激活状态',
    mdmListUdid: '列出已连接设备 UDID：pymobiledevice3 usbmux list',
    mdmReadCloud: '1. 读取 MCInstall CloudConfiguration（DEP / 监管 / 强制注册标记）',
    mdmReadProfiles: '2. 读取已安装描述文件列表，检索 com.apple.mdm 载荷',
    mdmReadChaperone: '3. 读取 lockdown 监管标记（com.apple.mobile.chaperone）',
    mdmIgnoreLocalSkip: '4. 综合判定（排除本地激活写入的 ConfigurationSource=2 无 URL 配置）',
    mdmPyDoc: '综合检测 DEP CloudConfiguration、已安装 MDM 描述文件与设备监管状态',
    oemListUdid: '列出已连接设备 UDID：pymobiledevice3 usbmux list',
    oemReadLockdown: '1. 读取主板与设备基础识别码（MLB / SN / ProductType）',
    oemReadBattery: '2. 通过 DiagnosticsRelay 读取电池 GasGauge 与 IORegistry AppleSmartBattery',
    oemReadGestalt: '3. 批量查询 MobileGestalt 部件序列号（电池 / 屏幕 / 摄像头 / 生物识别）',
    oemPyDoc: '采集电池、屏幕、摄像头、生物识别与主板序列号并核验 OEM 原装状态',
    oemPyCompareNote: '如已有出厂 SysCfg 基线字典，可将 live_serials 逐项比对定位具体更换部件',
  },
  'zh-TW': {
    depsTitle: '方式 A：原生 C 工具鏈 (libimobiledevice + libideviceactivation)',
    depsOptional: '方式 B：Python 工具鏈 (pymobiledevice3，支援 MCInstall / Tunnel1 完整檢測)',
    libListUdid: '列出已連接裝置 UDID：idevice_id -l',
    libIcAlbertProbe: '3. 未啟用裝置：擷取 ActivationInfo plist 並以 curl 向 Apple Albert 發起唯讀探測',
    libMdmChaperone: '1. 透過 ideviceinfo 讀取 lockdown 監管與限制域',
    libMdmCfgutil: '2. 選用（macOS 安裝 Apple Configurator 時）：透過 cfgutil 讀取監管狀態與描述檔清單',
    libOemBattery: '2. 透過 idevicediagnostics 讀取電池 GasGauge 資訊',
    libOemIoreg: '3. 透過 idevicediagnostics 查詢 IORegistry AppleSmartBattery 節點',
    libOemGestalt: '4. 透過 idevicediagnostics mobilegestalt 查詢各核心零件序號',
    icListUdid: '列出已連接裝置 UDID：pymobiledevice3 usbmux list',
    icReadBasic: '1. 讀取基礎啟用狀態、序號與 IMEI',
    icActivatedPath: '2. 已啟用裝置：檢查本機 com.apple.fmip / IsAssociated',
    icUnactivatedPath: '3. 未啟用裝置：呼叫唯讀 Albert DRM 探測（不寫回啟用憑證）',
    icPyDoc: '檢測 iCloud 啟用鎖定：已啟用查本機 FMI，未啟用執行唯讀 Apple Albert 探測',
    icPyLocalCheck: '已啟用裝置：讀取本機 com.apple.fmip 關聯狀態',
    icPyAlbertProbe: '未啟用裝置：向 Apple Albert 執行唯讀 Tunnel1/Legacy 探測',
    icPyReadOnlyNote: '注意：不發送 HandleActivationInfoWithSessionRequest，維持裝置未啟用狀態',
    mdmListUdid: '列出已連接裝置 UDID：pymobiledevice3 usbmux list',
    mdmReadCloud: '1. 讀取 MCInstall CloudConfiguration（DEP / 監管 / 強制註冊標記）',
    mdmReadProfiles: '2. 讀取已安裝描述檔清單，搜尋 com.apple.mdm 承載',
    mdmReadChaperone: '3. 讀取 lockdown 監管標記（com.apple.mobile.chaperone）',
    mdmIgnoreLocalSkip: '4. 綜合判定（排除本機啟用寫入的 ConfigurationSource=2 無 URL 配置）',
    mdmPyDoc: '綜合檢測 DEP CloudConfiguration、已安裝 MDM 描述檔與裝置監管狀態',
    oemListUdid: '列出已連接裝置 UDID：pymobiledevice3 usbmux list',
    oemReadLockdown: '1. 讀取主機板與裝置基礎識別碼（MLB / SN / ProductType）',
    oemReadBattery: '2. 透過 DiagnosticsRelay 讀取電池 GasGauge 與 IORegistry AppleSmartBattery',
    oemReadGestalt: '3. 批次查詢 MobileGestalt 零件序號（電池 / 螢幕 / 相機 / 生物辨識）',
    oemPyDoc: '採集電池、螢幕、相機、生物辨識與主機板序號並檢核 OEM 原裝狀態',
    oemPyCompareNote: '若已有出廠 SysCfg 基線字典，可與 live_serials 逐項比對定位更換部件',
  },
  en: {
    depsTitle: 'Option A: Native C toolchain (libimobiledevice + libideviceactivation)',
    depsOptional: 'Option B: Python toolchain (pymobiledevice3, full MCInstall / Tunnel1 support)',
    libListUdid: 'List connected USB devices: idevice_id -l',
    libIcAlbertProbe: '3. Unactivated device: export ActivationInfo plist and send a read-only curl probe to Apple Albert',
    libMdmChaperone: '1. Read lockdown supervision and restriction domains via ideviceinfo',
    libMdmCfgutil: '2. Optional (macOS with Apple Configurator): query supervision and profiles via cfgutil',
    libOemBattery: '2. Read battery GasGauge telemetry via idevicediagnostics',
    libOemIoreg: '3. Query IORegistry AppleSmartBattery node via idevicediagnostics',
    libOemGestalt: '4. Query component serials via idevicediagnostics mobilegestalt',
    icListUdid: 'List connected USB devices: pymobiledevice3 usbmux list',
    icReadBasic: '1. Read ActivationState, SerialNumber, and IMEI',
    icActivatedPath: '2. Activated device: inspect local com.apple.fmip / IsAssociated',
    icUnactivatedPath: '3. Unactivated device: run read-only Albert DRM probe (does not activate)',
    icPyDoc: 'Check iCloud Activation Lock via local FMI (activated) or read-only Apple Albert probe (unactivated)',
    icPyLocalCheck: 'Activated device: read local com.apple.fmip association flag',
    icPyAlbertProbe: 'Unactivated device: perform read-only Tunnel1/legacy probe against Apple Albert',
    icPyReadOnlyNote: 'Read-only: never send HandleActivationInfoWithSessionRequest back to the device',
    mdmListUdid: 'List connected USB devices: pymobiledevice3 usbmux list',
    mdmReadCloud: '1. Query MCInstall CloudConfiguration (DEP / supervision / mandatory flags)',
    mdmReadProfiles: '2. List installed configuration profiles and check for com.apple.mdm payloads',
    mdmReadChaperone: '3. Read lockdown supervision flag (com.apple.mobile.chaperone)',
    mdmIgnoreLocalSkip: '4. Compute verdict (ignoring local SkipSetup ConfigurationSource=2 with no URL)',
    mdmPyDoc: 'Detect DEP CloudConfiguration, active MDM profiles, and device supervision',
    oemListUdid: 'List connected USB devices: pymobiledevice3 usbmux list',
    oemReadLockdown: '1. Read logic board & device identifiers (MLB / SN / ProductType)',
    oemReadBattery: '2. Query battery GasGauge and IORegistry AppleSmartBattery via DiagnosticsRelay',
    oemReadGestalt: '3. Query MobileGestalt component serials (battery / display / cameras / biometrics)',
    oemPyDoc: 'Collect battery, display, camera, biometric, and MLB serials to verify OEM authenticity',
    oemPyCompareNote: 'Pass an optional factory_baseline dict (SysCfg) to diff every live serial against factory records',
  },
  ja: {
    depsTitle: '方法 A：ネイティブ C ツールチェーン (libimobiledevice + libideviceactivation)',
    depsOptional: '方法 B：Python ツールチェーン (pymobiledevice3、MCInstall / Tunnel1 対応)',
    libListUdid: '接続端末の UDID 一覧：idevice_id -l',
    libIcAlbertProbe: '3. 未アクティベート端末：ActivationInfo plist を取得し curl で Apple Albert へ読み取り専用プローブ送信',
    libMdmChaperone: '1. ideviceinfo で lockdown の監視・制限ドメインを取得',
    libMdmCfgutil: '2. 任意（macOS に Apple Configurator 導入時）：cfgutil で監視状態とプロファイル一覧を取得',
    libOemBattery: '2. idevicediagnostics でバッテリー GasGauge 情報を取得',
    libOemIoreg: '3. idevicediagnostics で IORegistry AppleSmartBattery ノードを照会',
    libOemGestalt: '4. idevicediagnostics mobilegestalt で主要部品のシリアルを取得',
    icListUdid: '接続端末の UDID 一覧：pymobiledevice3 usbmux list',
    icReadBasic: '1. ActivationState・シリアル番号・IMEI を取得',
    icActivatedPath: '2. アクティベート済み端末：ローカル com.apple.fmip / IsAssociated を確認',
    icUnactivatedPath: '3. 未アクティベート端末：読み取り専用 Albert DRM プローブを実行',
    icPyDoc: 'iCloud アクティベーションロックを判定（アクティベート済みは FMI、未アクティベートは Albert 読み取り専用プローブ）',
    icPyLocalCheck: 'アクティベート済み端末：ローカル com.apple.fmip の関連付けを取得',
    icPyAlbertProbe: '未アクティベート端末：Apple Albert へ読み取り専用 Tunnel1/Legacy プローブを送信',
    icPyReadOnlyNote: '読み取り専用：HandleActivationInfoWithSessionRequest は送信せず未アクティベートを維持',
    mdmListUdid: '接続端末の UDID 一覧：pymobiledevice3 usbmux list',
    mdmReadCloud: '1. MCInstall CloudConfiguration を取得（DEP / 監視 / 強制登録フラグ）',
    mdmReadProfiles: '2. インストール済みプロファイルから com.apple.mdm ペイロードを検索',
    mdmReadChaperone: '3. lockdown 監視フラグ（com.apple.mobile.chaperone）を取得',
    mdmIgnoreLocalSkip: '4. 総合判定（URL なしのローカル ConfigurationSource=2 は除外）',
    mdmPyDoc: 'DEP CloudConfiguration・MDM プロファイル・監視モードを横断判定',
    oemListUdid: '接続端末の UDID 一覧：pymobiledevice3 usbmux list',
    oemReadLockdown: '1. ロジックボードと端末基本情報（MLB / SN / ProductType）を取得',
    oemReadBattery: '2. DiagnosticsRelay で GasGauge と IORegistry AppleSmartBattery を取得',
    oemReadGestalt: '3. MobileGestalt で各部品シリアル（バッテリー / 画面 / カメラ / 生体認証）を取得',
    oemPyDoc: 'バッテリー・画面・カメラ・生体認証・MLB のシリアルを収集し OEM 純正性を検証',
    oemPyCompareNote: '出荷時 SysCfg 基準辞書を渡すと実機シリアルとの差分部品を自動抽出',
  },
  fr: {
    depsTitle: 'Option A : Chaîne C native (libimobiledevice + libideviceactivation)',
    depsOptional: 'Option B : Chaîne Python (pymobiledevice3, support complet MCInstall / Tunnel1)',
    libListUdid: 'Lister les UDID connectés : idevice_id -l',
    libIcAlbertProbe: '3. Appareil non activé : extraire ActivationInfo plist et lancer une sonde curl en lecture seule vers Apple Albert',
    libMdmChaperone: '1. Lire les domaines de supervision et de restriction lockdown via ideviceinfo',
    libMdmCfgutil: '2. Optionnel (macOS avec Apple Configurator) : lire la supervision et les profils via cfgutil',
    libOemBattery: '2. Lire la télémétrie batterie GasGauge via idevicediagnostics',
    libOemIoreg: '3. Interroger le nœud IORegistry AppleSmartBattery via idevicediagnostics',
    libOemGestalt: '4. Interroger les séries des composants via idevicediagnostics mobilegestalt',
    icListUdid: 'Lister les UDID connectés : pymobiledevice3 usbmux list',
    icReadBasic: '1. Lire ActivationState, SerialNumber et IMEI',
    icActivatedPath: '2. Appareil activé : lire com.apple.fmip / IsAssociated',
    icUnactivatedPath: '3. Appareil non activé : sonde Albert DRM en lecture seule',
    icPyDoc: 'Détecter le verrou iCloud via FMI local (activé) ou sonde Albert en lecture seule (non activé)',
    icPyLocalCheck: 'Appareil activé : lire l’indicateur local com.apple.fmip',
    icPyAlbertProbe: 'Appareil non activé : sonde Tunnel1/Legacy en lecture seule sur Apple Albert',
    icPyReadOnlyNote: 'Lecture seule : ne jamais renvoyer HandleActivationInfoWithSessionRequest',
    mdmListUdid: 'Lister les UDID connectés : pymobiledevice3 usbmux list',
    mdmReadCloud: '1. Lire MCInstall CloudConfiguration (DEP / supervision / obligation)',
    mdmReadProfiles: '2. Lister les profils installés et rechercher com.apple.mdm',
    mdmReadChaperone: '3. Lire le drapeau de supervision lockdown (com.apple.mobile.chaperone)',
    mdmIgnoreLocalSkip: '4. Verdict global (exclut le SkipSetup local ConfigurationSource=2 sans URL)',
    mdmPyDoc: 'Détecter DEP CloudConfiguration, profils MDM actifs et supervision',
    oemListUdid: 'Lister les UDID connectés : pymobiledevice3 usbmux list',
    oemReadLockdown: '1. Lire les identifiants carte mère et appareil (MLB / SN / ProductType)',
    oemReadBattery: '2. Lire GasGauge et IORegistry AppleSmartBattery via DiagnosticsRelay',
    oemReadGestalt: '3. Interroger les séries MobileGestalt (batterie / écran / caméras / biométrie)',
    oemPyDoc: 'Collecter les séries matérielles et vérifier l’authenticité OEM',
    oemPyCompareNote: 'Fournir un dict factory_baseline (SysCfg) optionnel pour comparer chaque pièce',
  },
  es: {
    depsTitle: 'Opción A: Herramientas C nativas (libimobiledevice + libideviceactivation)',
    depsOptional: 'Opción B: Herramientas Python (pymobiledevice3, soporte completo MCInstall / Tunnel1)',
    libListUdid: 'Listar UDID conectados: idevice_id -l',
    libIcAlbertProbe: '3. Equipo sin activar: extraer ActivationInfo plist y lanzar una sonda curl de solo lectura a Apple Albert',
    libMdmChaperone: '1. Leer dominios de supervisión y restricciones de lockdown con ideviceinfo',
    libMdmCfgutil: '2. Opcional (macOS con Apple Configurator): consultar supervisión y perfiles con cfgutil',
    libOemBattery: '2. Leer telemetría de batería GasGauge con idevicediagnostics',
    libOemIoreg: '3. Consultar el nodo IORegistry AppleSmartBattery con idevicediagnostics',
    libOemGestalt: '4. Consultar series de componentes con idevicediagnostics mobilegestalt',
    icListUdid: 'Listar UDID conectados: pymobiledevice3 usbmux list',
    icReadBasic: '1. Leer ActivationState, SerialNumber e IMEI',
    icActivatedPath: '2. Equipo activado: consultar com.apple.fmip / IsAssociated',
    icUnactivatedPath: '3. Equipo sin activar: sonda DRM de solo lectura contra Apple Albert',
    icPyDoc: 'Detectar bloqueo iCloud mediante FMI local (activado) o sonda Albert de solo lectura (sin activar)',
    icPyLocalCheck: 'Equipo activado: leer el indicador local com.apple.fmip',
    icPyAlbertProbe: 'Equipo sin activar: sonda Tunnel1/Legacy de solo lectura contra Apple Albert',
    icPyReadOnlyNote: 'Solo lectura: nunca enviar HandleActivationInfoWithSessionRequest al dispositivo',
    mdmListUdid: 'Listar UDID conectados: pymobiledevice3 usbmux list',
    mdmReadCloud: '1. Consultar MCInstall CloudConfiguration (DEP / supervisión / obligatoriedad)',
    mdmReadProfiles: '2. Listar perfiles instalados y buscar payloads com.apple.mdm',
    mdmReadChaperone: '3. Leer la bandera de supervisión lockdown (com.apple.mobile.chaperone)',
    mdmIgnoreLocalSkip: '4. Calcular veredicto (ignorando SkipSetup local ConfigurationSource=2 sin URL)',
    mdmPyDoc: 'Detectar DEP CloudConfiguration, perfiles MDM activos y supervisión del dispositivo',
    oemListUdid: 'Listar UDID conectados: pymobiledevice3 usbmux list',
    oemReadLockdown: '1. Leer identificadores de placa base y dispositivo (MLB / SN / ProductType)',
    oemReadBattery: '2. Consultar GasGauge e IORegistry AppleSmartBattery vía DiagnosticsRelay',
    oemReadGestalt: '3. Consultar series MobileGestalt (batería / pantalla / cámaras / biometría)',
    oemPyDoc: 'Recopilar series de hardware y verificar autenticidad de piezas OEM',
    oemPyCompareNote: 'Pasa un dict factory_baseline (SysCfg) opcional para detectar piezas reemplazadas',
  },
  it: {
    depsTitle: 'Opzione A: Toolchain C nativa (libimobiledevice + libideviceactivation)',
    depsOptional: 'Opzione B: Toolchain Python (pymobiledevice3, supporto completo MCInstall / Tunnel1)',
    libListUdid: 'Elenca UDID connessi: idevice_id -l',
    libIcAlbertProbe: '3. Dispositivo non attivato: esporta ActivationInfo plist e invia una sonda curl in sola lettura ad Apple Albert',
    libMdmChaperone: '1. Leggi i domini di supervisione e restrizione lockdown tramite ideviceinfo',
    libMdmCfgutil: '2. Opzionale (macOS con Apple Configurator): verifica supervisione e profili tramite cfgutil',
    libOemBattery: '2. Leggi la telemetria batteria GasGauge tramite idevicediagnostics',
    libOemIoreg: '3. Interroga il nodo IORegistry AppleSmartBattery tramite idevicediagnostics',
    libOemGestalt: '4. Interroga i seriali dei componenti tramite idevicediagnostics mobilegestalt',
    icListUdid: 'Elenca UDID connessi: pymobiledevice3 usbmux list',
    icReadBasic: '1. Leggi ActivationState, SerialNumber e IMEI',
    icActivatedPath: '2. Dispositivo attivato: controlla com.apple.fmip / IsAssociated',
    icUnactivatedPath: '3. Dispositivo non attivato: sonda DRM in sola lettura verso Apple Albert',
    icPyDoc: 'Rileva il blocco iCloud tramite FMI locale (attivato) o sonda Albert in sola lettura (non attivato)',
    icPyLocalCheck: 'Dispositivo attivato: leggi il flag locale com.apple.fmip',
    icPyAlbertProbe: 'Dispositivo non attivato: esegui sonda Tunnel1/Legacy in sola lettura su Apple Albert',
    icPyReadOnlyNote: 'Sola lettura: non inviare mai HandleActivationInfoWithSessionRequest al dispositivo',
    mdmListUdid: 'Elenca UDID connessi: pymobiledevice3 usbmux list',
    mdmReadCloud: '1. Leggi MCInstall CloudConfiguration (DEP / supervisione / obbligatorietà)',
    mdmReadProfiles: '2. Elenca i profili installati e cerca payload com.apple.mdm',
    mdmReadChaperone: '3. Leggi il flag di supervisione lockdown (com.apple.mobile.chaperone)',
    mdmIgnoreLocalSkip: '4. Calcola il verdetto (ignorando SkipSetup locale ConfigurationSource=2 senza URL)',
    mdmPyDoc: 'Rileva DEP CloudConfiguration, profili MDM attivi e stato di supervisione',
    oemListUdid: 'Elenca UDID connessi: pymobiledevice3 usbmux list',
    oemReadLockdown: '1. Leggi gli identificativi scheda logica e dispositivo (MLB / SN / ProductType)',
    oemReadBattery: '2. Leggi GasGauge e IORegistry AppleSmartBattery tramite DiagnosticsRelay',
    oemReadGestalt: '3. Interroga i seriali MobileGestalt (batteria / schermo / fotocamere / biometria)',
    oemPyDoc: 'Raccoglie i seriali hardware e verifica l’autenticità dei componenti OEM',
    oemPyCompareNote: 'Passa un dict factory_baseline (SysCfg) opzionale per confrontare ogni componente attivo',
  },
}
