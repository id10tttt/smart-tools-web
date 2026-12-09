import type { ManualTranslation } from './types'

export const zhCNManual: ManualTranslation = {
  navLabel: '操作手册',
  eyebrow: '操作手册',
  title: 'Giggle 使用手册',
  subtitle: '按端查操作：安装配置、日常流程与常见问题，无废话直奔重点。',
  tocTitle: '目录',
  prerequisitesTitle: '准备',
  expectedResultLabel: '结果',
  prevChapter: '上一章',
  nextChapter: '下一章',
  chapterPrefix: '第',
  books: {
    ios: {
      tabLabel: 'iOS 质检',
      badge: 'Giggle Check · iOS 16+',
      audience: 'iPhone 质检员',
      title: 'iOS 质检手册',
      intro: '内置 43 项硬件与外观检测，支持自动推进、桌面端 USB 下发方案、离线缓存与自动上传。',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. 安装、权限与设置',
          title: '安装、权限与设置',
          lead: '装完打开先放行权限，再按需在「Settings」调方案和上传地址。',
          prerequisites: [
            'iOS 16 及以上，电量建议 20% 以上。',
            '连好 Wi-Fi、开蓝牙；测通话和卡槽需插测试卡。',
          ],
          steps: [
            {
              title: '安装 App',
              detail: '用非大陆区 Apple ID 在 App Store 下载 Giggle Check；也可直接用 Giggle 桌面端 USB 自动安装（装完会自动写入机子信息与质检方案，不用手动配）。',
            },
            {
              title: '首次放行权限',
              detail: '启动时依次允许「蓝牙」「相机」「麦克风」权限。',
              result: '放行后自动进入检测页（默认从 Wi-Fi 开始）。',
            },
            {
              title: '按需调整 Settings',
              detail: '底部切到「Settings」：可改语言/深浅色、拉取「Inspection Plans」（默认 Standard QC，开 40/43 项）、开关「Inspection Items」、勾选「Allowed Grades」（A+ / A / A2 / B / C），以及配置「Upload URL」和「Automatic Upload」（默认开启）。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '权限误点“不允许”？',
            body: '去 iPhone「设置 → Giggle Check」重新打开对应权限，再回 App 重测。',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. 操作与进度控制',
          title: '操作与进度控制',
          lead: '有未测项时打开 App 会直接续测；每测完一项自动跳下一项。',
          steps: [
            {
              title: '主页（Test Progress）',
              detail: '顶部显示机型、容量和进度。「Resume」继续下一项，「Retest」清空重测。点待测项直接进，点已测项可单独重测，长按某一项可直接 Skip。',
            },
            {
              title: '切项与防误改',
              detail: '页面左右滑动，或点顶部「< / >」切换；点左上角菜单回进度列表。滑到已测项会显示只读结果，防止误操作覆盖。',
            },
            {
              title: '重测与跳过',
              detail: '右上角「Retest」重测当前项，「Skip」跳过当前项。联动项（如电源+音量上、相机+画质、音频+音质）会成组重测。',
            },
            {
              title: '备注与不良判定',
              detail: '底部可随时填「Enter remarks...」（切走保留草稿）。硬件项点「Failed」会弹「Quality issues」，至少选一个不良原因或写备注才能确认；外观 5 项直接在页面勾选不良。',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. 43 项清单与要点',
          title: '43 项检测清单与关键交互',
          lead: 'Standard QC 默认启 40 项（关闭距离感应、屏幕玻璃、屏幕旋转）；无长焦机型自动跳过长焦两项。',
          referenceTitle: '分类清单与操作要点',
          references: [
            {
              label: '网络与无线（5 项）',
              detail: 'Wi-Fi、蓝牙自动过；SIM 识别可一键拨号测试；SIM 移除按机型提示卡槽位置（无卡槽 eSIM 机自动跳过）；NFC 贴标签自动过（可切 NDEF 模式）。',
            },
            {
              label: '屏幕与触控（3 项）',
              detail: 'LCD 点屏切白/红/绿/蓝查坏点；屏幕玻璃纯黑查划痕；触屏沿四边和双对角划完所有白点自动过（右上角菜单可手动处理）。',
            },
            {
              label: '按键、震动与闪光灯（6 项）',
              detail: '电源键 + 音量上同页测试，一起按截屏即可同时通过；音量下、静音键/操作按钮按一下自动过；震动与闪光灯人工确认。',
            },
            {
              label: '面容与传感器（6 项）',
              detail: 'TrueDepth（Face ID）对准方框自动过（无手动通过）；加速度计、陀螺仪倾斜让小球碰 3 条边自动过；另含距离感应、屏幕旋转、指南针。',
            },
            {
              label: '音频与三麦克风（7 项）',
              detail: '扬声器、听筒各含播放+音质；底/后/前三个麦克风录音回放。这类项需播完/录完才解锁「Passed」。',
            },
            {
              label: '四摄与录像（10 项）',
              detail: '前/后/超广角/长焦拍完自动过并进画质页复核；前后录像需回放满 1 秒以上才解锁「Passed」。',
            },
            {
              label: '外观与定级（6 项）',
              detail: '屏幕、边框背板、镜头、接口按键、电池（自动显示桌面端同步的健康度与循环次数），最后选外观等级（A+ / A / A2 / B / C）。',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. 报告、上传与导出',
          title: '报告查看、上传与导出',
          lead: '每测完一项实时存本机，锁屏或切后台不丢进度。',
          steps: [
            {
              title: '查看报告（View Report）',
              detail: '全项测完后底部出现「View Report」和「Upload Report」。报告默认把 Failed 项排在最前，顶部可展开核对 IMEI、序列号、电池健康与循环次数。',
            },
            {
              title: '自动与手动上传',
              detail: '开启「Automatic Upload」时，测完自动 POST 到配置的 Upload URL。断网不丢，报告留在本地队列，连上网打开 App 会自动补传。',
            },
            {
              title: '导出 JSON',
              detail: '报告页底部支持「全屏预览」「复制 JSON」「AirDrop / 系统分享导出 JSON」以及查看原始上传 Payload。',
            },
          ],
          callout: {
            tone: 'info',
            title: '支持离线测机',
            body: '除 Wi-Fi 和在线上传外，其余项目全程可离线完成；恢复网络后待传队列自动补传。',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: '仓库收发、盘点、移库与扫码',
      title: 'Android PDA 手册',
      intro: '支持实体扫码键与摄像头扫码，覆盖收货、盘点、调拨、拣货打包与现场质检打标。',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. 安装与登录',
          title: '安装与登录',
          lead: '装完 APK 登录账号即可开工。',
          prerequisites: [
            'Android 8.0+，已连仓库 Wi-Fi。',
            '准备好作业账号，或管理员生成的扫码登录二维码。',
          ],
          steps: [
            {
              title: '解压安装',
              detail: '扫本页二维码下载安装包；如果是 .zip 先解压，点 giggle.apk 安装并允许「安装未知应用」。',
            },
            {
              title: '登录工作台',
              detail: '输账号密码，或点扫码登录扫后台/桌面端二维码。',
              result: '进入首页工作台，顶部显示当前操作员与仓库。',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. 扫码与防重',
          title: '扫码方式与防重提示',
          lead: '进业务页直接按实体键扫，不用先点输入框。',
          steps: [
            {
              title: '实体扫码键（推荐）',
              detail: '按下侧面或正面扫描键对准条码/IMEI 自动录入。',
            },
            {
              title: '摄像头扫码',
              detail: '扫屏幕码或破损码不方便时，点页面相机图标切摄像头扫。',
            },
            {
              title: '听音辨重',
              detail: '正常扫入短提示音并高亮；扫到重复码会响告警音并弹窗拦截。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '按扫码键没反应？',
            body: '打开 PDA 自带「扫描工具 / Scanner Settings」，确认扫描服务已开，输出模式设为广播（Broadcast）或键盘输入。',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. 业务模块速查',
          title: '业务模块速查',
          lead: '按岗位进对应模块：',
          referenceTitle: '主要模块',
          references: [
            {
              label: 'IMEI 查询 / 库存查询 / 待发分析',
              detail: '扫码查库位、成色、状态与流转记录，查看待发汇总。',
            },
            {
              label: '盘点 / 调拨移库 / 越库作业',
              detail: '选库位后连扫实盘、移库或越库收发，自动校库位。',
            },
            {
              label: '销售留货 / 销售打包 / 采购退货',
              detail: '按单配货锁库、复核打包，或扫描退回异常来料。',
            },
            {
              label: '质检录入 / 定级 / 维修 / 打标',
              detail: '现场录质检、成色与维修状态，支持一键补打 IMEI 标签。',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. 草稿、日志与更新',
          title: '本地草稿、日志与更新',
          lead: '弱网断网防丢数据，报错可一键提日志。',
          steps: [
            {
              title: '草稿自动保存',
              detail: '批量扫码时切后台或断网，已扫明细存本地草稿，重进可继续提交。',
            },
            {
              title: '导出运行日志',
              detail: '报错时进「我的 → 运行日志」（保留最近 200 条），点「复制」发给技术支持。',
            },
            {
              title: '应用内更新',
              detail: '检测到新版本后自动下载并做 SHA-256 与签名校验，确认安装即可。',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: '桌面端（免登录）',
      badge: '免登录模式 · macOS / Win / Linux',
      audience: '验机、激活重置与本地打标',
      title: '桌面端手册（免登录模式）',
      intro: '不用登账号，直接做 USB 读机、批量激活/重置、推 Giggle Check、编模板与本地打标。',
      chapters: [
        {
          id: 'desktop-install',
          navTitle: '1. 三系统安装方式',
          title: '安装方式（macOS / Windows / Linux）',
          lead: '从本页下载对应系统安装包，首次装好后软件内置自动更新。',
          steps: [
            {
              title: 'macOS（Apple Silicon / Intel）',
              detail: '先点左上角  →「关于本机」看芯片：M 系列下 arm64，Intel 下 x86_64。双击 .dmg，把 Giggle.app 拖进「应用程序」打开即可（已签名公证）。',
            },
            {
              title: 'Windows（Win 10 / 11 64位）',
              detail: '运行 GiggleSetup.exe 按提示安装（也可下便携 ZIP 解压即用）。连 iPhone 读机前，需确保电脑已装 Apple 移动设备驱动（安装 iTunes 或 Apple Devices）。',
            },
            {
              title: 'Linux（Ubuntu / Debian x86_64）',
              detail: '解压 ZIP 后在终端运行 ./giggle/giggle。如需 USB 连 iOS 设备，先装依赖：sudo apt install libimobiledevice-utils libimobiledevice6 usbmuxd，并确保 usbmuxd 已启动。',
            },
          ],
          callout: {
            tone: 'info',
            title: '后续升级',
            body: '桌面端内置 SHA-256 校验与自动更新，有新版本时在软件内确认即可升级，不用反复重装。',
          },
        },
        {
          id: 'desktop-entry',
          navTitle: '2. 软件介绍与免登录入口',
          title: '软件介绍与免登录入口',
          lead: 'Giggle 桌面端集成验机、批量激活重置与热敏打标；无需内部账号，打开即可用免登录工具模式。',
          steps: [
            {
              title: '进免登录窗口',
              detail: '登录页点右下角「Use without signing in（免登录使用）」打开工具主窗口；如果只读机或激活，登录页顶栏就能直接开「iDevice」和「Activate & Reset」。',
            },
            {
              title: '语言与多标签',
              detail: '顶栏可切 7 种语言与深浅色；已开标签右键支持「关闭其他」或「关闭全部」。关主窗口前需先关掉已开标签。',
            },
          ],
          referenceTitle: '免登录开放模块',
          references: [
            {
              label: '可用模块',
              detail: '顶栏「iDevice」「激活与重置」；左侧「打标」「模板配置」「型号映射」「颜色映射」「配置」「日志」。',
            },
            {
              label: '不包含',
              detail: '不连内部 ERP 库存、不拉在线打印队列，也不生成内部产品编码。',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '3. USB 读机（iDevice）',
          title: 'USB 读机（iDevice）',
          lead: '插线自动识别，分阶段读取整机参数，不用手动刷新。',
          steps: [
            {
              title: '连线并信任',
              detail: '用数据线连 iPhone，手机端点「信任」并输密码。列表自动出型号、容量、颜色、UDID、IMEI/IMEI2、序列号、iOS 版本、电池健康与循环次数。',
            },
            {
              title: '查看详情与原始 JSON',
              detail: '点「查看详情」可看 ECID、卡槽状态、基带、主板/摄像头/屏幕等组件序列号；弹窗支持看完整 JSON 或在文本编辑器打开。',
            },
            {
              title: '快捷跳转',
              detail: '卡片上可直接点「激活」或「重置」，带着当前设备进批量窗口。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '插线没反应？',
            body: '换根支持传输的数据线；Windows 确认装了 Apple 移动设备驱动；Linux 确认 usbmuxd 在运行；仍不出设备点「重新检测」或重插再点信任。',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '4. 批量激活、重置与查报告',
          title: '批量激活、重置与查报告',
          lead: '最多 8 台并发处理，顶部统计本小时/上小时/今日台数，记录自动存本地 Excel。',
          steps: [
            {
              title: '填好基础配置',
              detail: '选设备语言（8 种）、填批次号（归档到 auto_activate/日期-批次.xlsx）、选或填 Wi-Fi 账号密码。',
            },
            {
              title: '勾选自动化项',
              detail: '按需勾「自动激活」（自动跳过开机向导，遇激活锁立刻提示）、「自动推送 Wi-Fi」、「自动安装软件」（USB 装 Giggle Check 并同步所选质检方案与本机参数）、「激活后关机」。',
            },
            {
              title: '单机标注与初始化',
              detail: '每张卡片可标等级、编号、备注并一键「打印标签」；若手机已装 Giggle Check，点底部「初始化」可直接下发最新方案和机子信息，不用重装。',
            },
            {
              title: '重置与查质检报告',
              detail: '切到「重置设备」可批量抹机（保留 eSIM 数据方案，支持「自动重置」）；点「查询质检报告」可按 IMEI 单查，或把质检结果批量回填到 auto_activate/*.xlsx。',
            },
          ],
          callout: {
            tone: 'info',
            title: '联网说明',
            body: '激活需连苹果服务器，安装 Giggle Check / 拉方案 / 查报告需联网；纯重置和本地读机可离线。',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '5. 打印机、模板与本地打标',
          title: '打印机、模板与本地打标',
          lead: '打标基于 USB 直读数据和本地 device_mapping.xlsx 映射表，首次打印先配好打印机和模板。',
          steps: [
            {
              title: '1) 配打印机与 DPI',
              detail: '进「配置」选热敏打印机并设 DPI（常见 203 / 300，支持多台打印机分别记 DPI）。macOS 缺驱动可直接点「安装 / 修复标签打印机驱动」（支持得力 DL-888D-PRO / DL-888B / DL-760DW 及通用 TSPL）。',
            },
            {
              title: '2) 编辑标签模板',
              detail: '进「模板配置」设纸张宽高（mm）与边距，拖入内置字段（40 项：IMEI/SN 条码与二维码、型号、颜色、电池健康、循环次数、问题表、CE/WEEE/Triman 图标等），支持多页模板和自定义文字/表格/图片。',
            },
            {
              title: '3) 现场打标与批量打标',
              detail: '进「打标」，插线后右侧实时预览（可直接拖动微调）。左侧可勾「自动打标」「自动激活」「自动抹除」「自动关机」「换电参考值」；也支持导出/导入 Excel 批量打标。',
            },
            {
              title: '映射表与日志',
              detail: '「型号映射」「颜色映射」可筛选核对并点「刷新」同步最新表；打印或连机报错可到「日志」复制排查。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '批量打印前先试打 1 张',
            body: '映射表未收录的新机型会按直读原文打印；换纸或改模板后先打 1 张看位置和清晰度，确认不偏再开自动打标。',
          },
        },
      ],
    },
  },
}
