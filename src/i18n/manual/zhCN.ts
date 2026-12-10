import {
  ACTIVATE_EXCEL_SAMPLE_COLUMNS,
  ACTIVATE_EXCEL_SAMPLE_FILE,
  ACTIVATE_EXCEL_SAMPLE_ROWS,
  ACTIVATE_EXCEL_SAMPLE_SHEET,
} from './samples'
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
          navTitle: '1. 安装与权限',
          title: '安装与首次权限',
          lead: '装完打开先放行 3 项权限即可开始检测。',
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
          ],
          callout: {
            tone: 'warning',
            title: '权限误点“不允许”？',
            body: '去 iPhone「设置 → Giggle Check」重新打开对应权限，再回 App 重测。',
          },
        },
        {
          id: 'ios-settings',
          navTitle: '2. 设置与质检方案',
          title: '设置与质检方案（Settings）',
          lead: '底部切到「Settings」配置质检方案、检测项开关、允许定级和上传地址。',
          steps: [
            {
              title: '外观与语言',
              detail: '支持深浅色切换及 6 种语言（跟随系统、简中、繁中香港、英、法、西），仅影响 App 界面，不改系统语言。',
            },
            {
              title: '质检方案与检测项',
              detail: '「Inspection Plans」可在线拉取方案，或由桌面端 USB 直接下发；「Inspection Items」支持按需开关 43 项检测，联动项（如相机+画质、音频+音质、三麦克风）自动成组开关。',
            },
            {
              title: '允许定级与上传设置',
              detail: '「Allowed Grades」勾选可选成色（A+ / A / A2 / B / C）；「Upload URL」填 HTTP/HTTPS 接收地址，「Automatic Upload」默认开启；底部「Phone Information」可看桌面端同步过来的 IMEI、序列号与电池健康。',
            },
          ],
        },
        {
          id: 'ios-flow',
          navTitle: '3. 进度主页与操作',
          title: '进度主页与检测操作',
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
          navTitle: '4. 硬件检测与判定标准',
          title: '硬件检测清单与判定标准（37 项）',
          lead: '涵盖 37 项硬件检测（启用项随质检方案配置；无长焦机型自动跳过长焦两项）。各项通过/异常标准如下：',
          referenceTitle: '硬件分类与通过/异常标准',
          references: [
            {
              label: '网络、SIM 与 NFC（5 项）',
              detail: 'Wi-Fi/蓝牙自动过；SIM 识别可拨号测通话（无信号/不读卡判 Failed）；SIM 移除确认取卡（无卡槽 eSIM 机自动跳过）；NFC 贴标签自动过（不识别判 Failed）。',
            },
            {
              label: '屏幕与触控（3 项）',
              detail: 'LCD 切白/红/绿/蓝查屏幕：无坏点、亮斑、暗斑、发黄、烧屏或闪烁算通过；玻璃黑屏查明显划痕；触屏划完四边与双对角全响应不断触自动过。',
            },
            {
              label: '按键、震动与闪光灯（6 项）',
              detail: '电源键 + 音量上一起按截屏同时过；音量下、操作按钮/静音键按压触发自动过。手感清脆不卡滞、震动干脆无异响、闪光灯正常点亮算通过；卡键/塌陷/失灵/微弱判 Failed。',
            },
            {
              label: '面容与传感器（6 项）',
              detail: 'TrueDepth（Face ID）对准方框自动过（无手动通过，无法识别判 Failed）；加速度计、陀螺仪让小球碰 3 边自动过；指南针、距离感应、旋转响应准确无卡顿算通过。',
            },
            {
              label: '音频与三麦克风（7 项）',
              detail: '扬声器、听筒及底/后/前三个麦克风需播完/录完才解锁 Passed。声音清晰洪亮无杂音算通过；无声、偏小、破音、沙哑或电流声判 Failed。',
            },
            {
              label: '四摄与录像（10 项）',
              detail: '前/后/超广角/长焦拍完自动进画质复核；前后录像回放满 1 秒解锁 Passed。画面清晰、对焦快、色彩正常且录像音画同步算通过；出现黑斑/灰点、水印、起雾、抖动、无法对焦、黑屏或偏色判 Failed。',
            },
          ],
        },
        {
          id: 'ios-appearance',
          navTitle: '5. 外观、电池与定级',
          title: '外观核查、电池与定级（6 项）',
          lead: '外观 5 项直接在页面勾选不良；有勾选时自动禁用 Passed，仅点 Failed 确认，无不良直接点 Passed。',
          referenceTitle: '外观与电池核查要点',
          references: [
            {
              label: '屏幕外观（Screen）',
              detail: '无裂痕、无异常抛光、贴合平整算通过；出现盖板破损、抛光痕、顶屏/鼓包、翘屏按项勾选并判 Failed。',
            },
            {
              label: '边框与背板（Frame and back）',
              detail: '原装无变形、无明显磕碰掉漆算通过；有喷漆、换壳、后盖翘起、明显磕碰掉漆或边框划痕按项勾选。',
            },
            {
              label: '镜头与接口按键（2 项）',
              detail: '镜头圈无补漆刮花、充电口无严重磨损且防尘网完好算通过；有镜头圈补漆、充电口磨损或防尘网破损按项勾选。',
            },
            {
              label: '电池核查（Battery）',
              detail: '顶部自动显示桌面端同步的健康度与循环次数。健康度达标、循环未超限且充放电正常算通过；低于标准、超 800 次循环、不充电/无线充异常、鼓包、掉电发热或异常重启按项勾选。',
            },
            {
              label: '外观定级（Appearance grade）',
              detail: '按公司成色标准从允许选项（如 A+ / A / A2 / B / C）选定最终等级后点 Passed。',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '6. 报告、上传与导出',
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
          navTitle: '4. 批量激活与初始化',
          title: '批量激活与初始化（Activate）',
          lead: '最多 8 台并发，顶部统计本小时/上小时/今日台数，记录自动存本地 Excel。',
          steps: [
            {
              title: '填好基础配置',
              detail: '顶部选设备语言（8 种）、填批次号（归档到 auto_activate/日期-批次.xlsx）、选或填 Wi-Fi 账号密码。',
            },
            {
              title: '勾选自动化开关',
              detail: '按需勾「自动激活」（自动跳过开机向导，遇激活锁立刻提示）、「自动推送 Wi-Fi」、「自动安装软件」（USB 装 Giggle Check 并同步所选质检方案与本机参数）、「激活后关机」。',
            },
            {
              title: '单卡标注与初始化',
              detail: '每张卡片可标等级、编号、备注并一键「打印标签」；若手机已装 Giggle Check，点底部「初始化」可直接下发最新方案和机子信息，不用重装。',
            },
          ],
          directoryGuide: {
            title: '自动激活 Excel 归档目录与各系统查找方式',
            items: [
              {
                os: 'macos',
                label: 'macOS',
                path: '~/Library/Application Support/Giggle/auto_activate/',
                shortcut: '⌘ + Shift + G',
                howToOpen: '打开 Finder（访达）→ 菜单栏点「前往 → 前往文件夹…」→ 粘贴上方路径回车即可直达。',
              },
              {
                os: 'windows',
                label: 'Windows',
                path: '%LOCALAPPDATA%\\Giggle\\auto_activate\\',
                altPath: '实际路径：C:\\Users\\<用户名>\\AppData\\Local\\Giggle\\auto_activate\\',
                shortcut: 'Win + R',
                howToOpen: '按 Win + R 打开「运行」，粘贴上方路径回车；或在文件资源管理器地址栏直接粘贴打开。',
              },
              {
                os: 'linux',
                label: 'Linux',
                path: '~/.local/share/Giggle/auto_activate/',
                altPath: '若设置了 $XDG_DATA_HOME，则位于 $XDG_DATA_HOME/Giggle/auto_activate/',
                shortcut: 'Ctrl + H',
                howToOpen: '在文件管理器按 Ctrl + H 显示隐藏目录后依次进入，或在终端运行 xdg-open ~/.local/share/Giggle/auto_activate。',
              },
            ],
            namingLabel: '文件命名与自定义目录',
            namingDetail: '未填批次号生成「YYYY-MM-DD.xlsx」（如 2026-12-10.xlsx），填了批次号生成「YYYY-MM-DD-批次号.xlsx」。若在左侧「配置 → 数据目录」改过存储位置，进入该目录下的 auto_activate 文件夹即可。',
          },
          sampleTable: {
            title: '自动生成 Excel 数据样例（左右滑动查看全部 19 列）',
            subtitle: '每激活或读取一台设备自动写入一行，包含基础参数、电池健康与循环次数、时间戳及完整 DeviceInfo JSON（点最后一列「JSON」可展开查看与复制）。',
            fileName: ACTIVATE_EXCEL_SAMPLE_FILE,
            sheetName: ACTIVATE_EXCEL_SAMPLE_SHEET,
            columns: ACTIVATE_EXCEL_SAMPLE_COLUMNS,
            rows: ACTIVATE_EXCEL_SAMPLE_ROWS,
          },
          callout: {
            tone: 'info',
            title: '联网说明',
            body: '激活需连苹果服务器，安装 Giggle Check 与拉取质检方案需联网。',
          },
        },
        {
          id: 'desktop-reset',
          navTitle: '5. 批量重置（抹机）',
          title: '批量重置设备（Reset）',
          lead: '在「激活与重置」窗口顶部切到「重置设备」，可离线批量清空 iPhone。',
          steps: [
            {
              title: '手动批量重置',
              detail: '勾选目标设备（或点全选），点「重置所选」并在弹窗二次确认。抹机默认保留 eSIM 数据方案。',
            },
            {
              title: '自动重置模式',
              detail: '勾选「自动重置」后，插线识别即自动抹机（与自动激活/自动装软件互斥，勾选后会自动关闭激活侧自动开关）。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '不可恢复',
            body: '抹机会清空手机本地数据，开启「自动重置」前务必确认工位不会误插非待抹设备。',
          },
        },
        {
          id: 'desktop-report-query',
          navTitle: '6. 质检报告查询与回填',
          title: '质检报告查询与 Excel 回填',
          lead: '在「激活与重置」窗口底部点「查询质检报告」，可单机查结果或批量回填到本地 Excel。',
          steps: [
            {
              title: '按 IMEI 单查',
              detail: '输入 15 位 IMEI，软件会先在本地 auto_activate/*.xlsx 匹配序列号（未找到或有重复时手动补填），查询后展示等级、备注、完成时间与逐项明细。',
            },
            {
              title: '批量回填 Excel',
              detail: '选择一份或多份 auto_activate/*.xlsx 文件，可按需勾选覆盖已有结果，系统批量拉取报告并写入「质检等级、质检备注、详细质检报告、完成时间、JSON」等 6 列，生成 *-质检查询.xlsx。',
            },
          ],
        },
        {
          id: 'desktop-settings',
          navTitle: '7. 打印机与基础配置',
          title: '打印机与基础配置（Settings）',
          lead: '左侧进「配置」，先设好热敏打印机、DPI 和默认模板，再开始打标。',
          steps: [
            {
              title: '选打印机与独立 DPI',
              detail: '选择默认热敏打印机并设定 DPI（常见 203 / 300）；下方支持给多台打印机分别保存 DPI，切换打印机自动带出。网络共享打印机支持保存认证账号密码。',
            },
            {
              title: 'macOS 一键装/修驱动',
              detail: 'macOS 找不到打印机或打不出纸时，点「安装 / 修复标签打印机驱动」，自动识别 USB 热敏机并配置驱动（支持得力 DL-888D-PRO / DL-888B / DL-760DW 及通用 TSPL）。',
            },
            {
              title: '默认模板与作业参数',
              detail: '可设默认模板、自动打标、自动关机、换电开关与参考值、电池健康取整方式、读取模式、界面字体及数据目录。',
            },
          ],
        },
        {
          id: 'desktop-template',
          navTitle: '8. 模板配置',
          title: '可视化模板配置（Template editor）',
          lead: '左侧进「模板配置」，按标签纸实际毫米尺寸拖拽排版。',
          steps: [
            {
              title: '纸张与多页设置',
              detail: '设置宽高（mm，默认 40×30）、边距与 DPI（改 DPI 会按比例缩放元素）；支持新建多页模板和底部分隔线。',
            },
            {
              title: '拖入内置字段与图标',
              detail: '左侧提供 40 项内置字段：IMEI/SN 条码与二维码、手机信息码、型号/颜色/版本、电池健康与循环次数、问题分类表，以及 CE / WEEE / Triman / 环保等合规图标。',
            },
            {
              title: '自定义内容与保存',
              detail: '支持添加自定义文字、条码、二维码、图片与任意行列数表格；支持多选对齐、字号/粗斜体和边框设置，改完保存为模板 JSON。',
            },
          ],
        },
        {
          id: 'desktop-print',
          navTitle: '9. 本地打标与批量打标',
          title: '本地打标与批量打标（Label printing）',
          lead: '左侧进「打标」，基于 USB 直读数据与本地映射表直接出签，也支持 Excel 批量打标。',
          steps: [
            {
              title: '插线预览并打印',
              detail: '连线后左侧显示直读参数（可手动微调），右侧实时出标签预览（支持直接拖动、缩放、双击改内容），核对无误点「打标」。',
            },
            {
              title: '自动化开关与快捷动作',
              detail: '左侧可按需勾「自动打标」「自动激活」「自动抹除」「自动关机」「换电」与换电参考值；下方提供单机「关机」「激活」「抹除」快捷按钮。',
            },
            {
              title: 'Excel 批量打标',
              detail: '点「导出模板」拿到表头，填好数据后点「选择批量文件」导入，即可按表连续打印。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '批量打印前先试打 1 张',
            body: '映射表未收录的新机型会按直读原文打印；换纸或改模板后先打 1 张看位置和清晰度，确认不偏再开自动打标。',
          },
        },
        {
          id: 'desktop-mapping',
          navTitle: '10. 型号与颜色映射',
          title: '型号映射与颜色映射',
          lead: '免登录打标与读机依赖本地 device_mapping.xlsx 把设备代号转成可读型号、容量和颜色。',
          steps: [
            {
              title: '筛选核对映射表',
              detail: '左侧进「型号映射」或「颜色映射」，支持按型号、容量、SKU、颜色关键字筛选核对。',
            },
            {
              title: '刷新同步最新表',
              detail: '点「刷新」可从服务端拉取最新映射并做三方合并（保留你本地改过的条目）；表里没有的新机型会直接显示设备原始字段。',
            },
          ],
        },
        {
          id: 'desktop-logs',
          navTitle: '11. 运行日志',
          title: '运行日志与问题排查（Logs）',
          lead: '左侧进「日志」实时查看连机、激活与打印输出，方便定位报错。',
          steps: [
            {
              title: '查看与复制日志',
              detail: '默认载入最近 400 行（上限 5000 行），支持「自动滚动」、选中复制（或右键复制）发给技术排查，以及「清空」当前视图。',
            },
          ],
        },
      ],
    },
  },
}
