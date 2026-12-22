import { DOCS_IMAGE_BASE_URL } from '../../config/releases'
import type { Locale } from '../types'
import type { ChapterScreenshot } from './screenshots'
import type { ManualChapter } from './types'

const docImg = (path: string) => `${DOCS_IMAGE_BASE_URL}/${path}`

function makeIosShot(file: string, zhCN: string, zhTW: string, en: string): ChapterScreenshot {
  return {
    src: docImg(`ios/${file}`),
    frame: 'mobile',
    captions: {
      'zh-CN': zhCN,
      'zh-TW': zhTW,
      en,
      ja: en,
      fr: en,
      es: en,
      it: en,
    },
  }
}

export const IOS_SUB_CHAPTER_SCREENSHOTS: Record<string, ChapterScreenshot[]> = {
  'ios-tests-connectivity': [
    makeIosShot(
      '20-sim-reader.jpg',
      'SIM 识别与网络：支持一键拨号测试 SIM 卡通信与蜂窝信号',
      'SIM 識別與網路：支援一鍵撥號測試 SIM 卡通訊與行動網路',
      'SIM Reader & Network: one-tap dial test to verify SIM cellular signal'
    ),
    makeIosShot(
      '21-sim-remove.jpg',
      'SIM 移除：提醒取出测试 SIM 卡，无卡槽 eSIM 机型自动跳过',
      'SIM 移除：提醒取出測試 SIM 卡，無卡槽 eSIM 機型自動略過',
      'SIM Remove: reminds you to eject the test SIM (eSIM-only models auto-skip)'
    ),
    makeIosShot(
      '09-nfc-test.jpg',
      'NFC 检测：将 NFC 标签贴近手机顶部自动验证（支持切换 NDEF 模式）',
      'NFC 檢測：將 NFC 標籤貼近手機頂部自動驗證（支援切換 NDEF 模式）',
      'NFC: hold an NFC tag near the top of the iPhone to verify automatically'
    ),
  ],
  'ios-tests-display': [
    makeIosShot(
      '05-lcd-check.jpg',
      '屏幕显示（LCD）与屏幕玻璃：切换纯色查坏点/亮斑/烧屏，黑屏查明显划痕',
      '螢幕顯示（LCD）與螢幕玻璃：切換純色查壞點／亮斑／烙印，黑屏查明顯刮痕',
      'LCD & Glass: cycle solid colors for dead pixels/burn-in and inspect glass for scratches'
    ),
    makeIosShot(
      '06-touchscreen.jpg',
      '触屏（Touchscreen）：划过四边与双对角全部白点，不断触即自动通过',
      '觸控（Touchscreen）：滑過四邊與雙對角全部白點，不斷觸即自動通過',
      'Touchscreen: trace all edge and diagonal targets without dead zones to auto-pass'
    ),
  ],
  'ios-tests-buttons': [
    makeIosShot(
      '14-buttons.jpg',
      '电源键 + 音量上：同时按下截屏一次通过两项，音量下单独按压触发',
      '電源鍵 + 音量上：同時按下截圖一次通過兩項，音量下單獨按壓觸發',
      'Power & Volume Buttons: press Power + Volume Up together to auto-pass both; press Volume Down to verify'
    ),
    makeIosShot(
      '15-action-button.jpg',
      '操作按钮 / 静音键：按压或拨动即可自动判定',
      '動作按鈕／靜音鍵：按壓或撥動即可自動判定',
      'Action Button / Mute Switch: press or toggle to verify automatically'
    ),
    makeIosShot(
      '13-vibration.jpg',
      '震动（Vibration）：触发马达震动，确认干脆有力无异响',
      '震動（Vibration）：觸發馬達震動，確認乾脆有力無異響',
      'Vibration: triggers haptic motor to verify crisp feedback without rattle'
    ),
    makeIosShot(
      '16-flashlight.jpg',
      '闪光灯（Flashlight）：点亮后置补光灯并人工确认亮度正常',
      '閃光燈（Flashlight）：點亮後置補光燈並人工確認亮度正常',
      'Flashlight: illuminates rear LED torch for manual confirmation'
    ),
  ],
  'ios-tests-sensors': [
    makeIosShot(
      '08-accelerometer.jpg',
      '加速度计与陀螺仪：倾斜机身让笑脸小球碰 3 条边自动通过',
      '加速度計與陀螺儀：傾斜機身讓笑臉小球碰 3 條邊自動通過',
      'Accelerometer & Gyroscope: tilt the iPhone until the ball hits 3 edges to auto-pass'
    ),
    makeIosShot(
      '19-compass.jpg',
      '指南针（Compass）：转动手机观察方位角与读数灵敏响应',
      '指南針（Compass）：轉動手機觀察方位角與讀數靈敏回應',
      'Compass: rotate the iPhone to confirm smooth heading updates'
    ),
  ],
  'ios-tests-audio': [
    makeIosShot(
      '07-audio-outputs.jpg',
      '扬声器与听筒（含音质）：分别播完测试音并确认清晰洪亮无破音',
      '揚聲器與聽筒（含音質）：分別播完測試音並確認清晰洪亮無破音',
      'Speaker & Earpiece (+ Quality): play test audio and verify clear sound without distortion'
    ),
    makeIosShot(
      '17-microphones.jpg',
      '三麦克风（底部 / 后置 / 前置）：依次录音并回放完成才解锁 Passed',
      '三麥克風（底部／後置／前置）：依序錄音並回放完成才解鎖 Passed',
      '3 Microphones (Bottom / Rear / Front): record and replay each mic to unlock Passed'
    ),
  ],
  'ios-tests-camera': [
    makeIosShot(
      '22-front-camera.jpg',
      '前置相机：切换焦段拍照并自动进入画质复核',
      '前置相機：切換焦段拍照並自動進入畫質覆核',
      'Front Camera: capture photo and proceed to quality check'
    ),
    makeIosShot(
      '10-rear-camera.jpg',
      '后置相机：支持 1x / 2x / 5x 切换拍照与对焦验证',
      '後置相機：支援 1x / 2x / 5x 切換拍照與對焦驗證',
      'Rear Camera: verify 1x / 2x / 5x focus and image clarity'
    ),
    makeIosShot(
      '23-ultrawide-camera.jpg',
      '超广角相机：支持 0.5x / Macro 切换，检查有无黑斑、暗角或起雾',
      '超廣角相機：支援 0.5x / Macro 切換，檢查有無黑斑、暗角或起霧',
      'Ultra Wide Camera: 0.5x / Macro check for dust spots, vignetting, or fog'
    ),
    makeIosShot(
      '24-telephoto-camera.jpg',
      '长焦相机：检查长焦对焦与防抖（无长焦机型自动跳过）',
      '望遠相機：檢查望遠對焦與防手震（無望遠機型自動略過）',
      'Telephoto Camera: verify zoom focus & stabilization (auto-skipped if unsupported)'
    ),
    makeIosShot(
      '25-camera-quality.jpg',
      '画质复核与前后录像：确认成片无黑斑/水印/失焦、录像音画同步后点 Passed',
      '畫質覆核與前後錄影：確認成片無黑斑／浮水印／失焦、錄影音畫同步後點 Passed',
      'Camera Quality & Video: confirm clean photos and synced audio/video before marking Passed'
    ),
  ],
  'ios-appearance-screen': [
    makeIosShot(
      '26-appearance-screen.jpg',
      '屏幕外观：核查盖板破损、抛光痕、顶屏/鼓包与翘屏',
      '螢幕外觀：核查蓋板破損、拋光痕、頂屏／鼓包與翹屏',
      'Screen Appearance: inspect cover glass, polishing marks, bulging, or lifted screen'
    ),
  ],
  'ios-appearance-frame': [
    makeIosShot(
      '27-appearance-frame.jpg',
      '边框与背板：核查喷漆、换壳、后盖翘起、磕碰掉漆与边框划痕',
      '邊框與背板：核查噴漆、換殼、後蓋翹起、磕碰掉漆與邊框刮痕',
      'Frame & Back: inspect housing replacement, repainted frame, lifted back, dents, or scratches'
    ),
  ],
  'ios-appearance-lenses': [
    makeIosShot(
      '28-appearance-lenses.jpg',
      '镜头外观：核查镜头圈补漆、刮花或镜片破损',
      '鏡頭外觀：核查鏡頭圈補漆、刮花或鏡片破損',
      'Camera Lenses: inspect camera ring repainting, scratches, or cracked glass'
    ),
  ],
  'ios-appearance-ports': [
    makeIosShot(
      '29-appearance-ports.jpg',
      '接口与按键：核查充电口磨损与防尘网破损',
      '連接埠與按鍵：核查充電口磨損與防塵網破損',
      'Ports & Controls: inspect charging port wear and speaker/mic mesh condition'
    ),
  ],
  'ios-appearance-battery': [
    makeIosShot(
      '30-appearance-battery.jpg',
      '电池核查：顶部展示桌面端同步的健康度与循环次数，按标准核查异常',
      '電池核查：頂部展示桌面端同步的健康度與循環次數，依標準核查異常',
      'Battery: review Desktop-synced battery health and cycle count, and log any defects'
    ),
  ],
  'ios-appearance-grade': [
    makeIosShot(
      '31-appearance-grade.jpg',
      '外观等级：从允许的成色选项（A+ / A / A2 / B / C）选定最终等级',
      '外觀等級：從允許的成色選項（A+ / A / A2 / B / C）選定最終等級',
      'Appearance Grade: select the final cosmetic tier from configured allowed grades'
    ),
  ],
}

function buildZhCnSubChapters(): { tests: ManualChapter[]; appearance: ManualChapter[] } {
  return {
    tests: [
      {
        id: 'ios-tests-connectivity',
        parentId: 'ios-tests',
        navTitle: '4.1 网络、SIM 与 NFC',
        title: '4.1 网络、SIM 与 NFC（5 项）',
        lead: '涵盖无线网络、蓝牙、SIM 识别与网络、SIM 移除及 NFC 检测，验证整机无线通信与读卡能力。',
        referenceTitle: '逐项判定标准',
        references: [
          { label: '01 · 无线网络（Wi-Fi）', detail: '连接测试 Wi-Fi 后自动验证通过；无法开启、搜不到热点或频繁断连判 Failed。' },
          { label: '02 · 蓝牙（Bluetooth）', detail: '放行蓝牙权限后自动扫描验证通过；蓝牙灰显或无法扫描判 Failed。' },
          { label: '03 · SIM 识别与网络', detail: '插入测试 SIM 卡确认识别与信号，支持一键拨号测试通话；不读卡或无服务判 Failed。' },
          { label: '04 · SIM 移除', detail: '弹出测试卡确认状态变更，防漏取卡；无实体卡槽的 eSIM 机型自动跳过。' },
          { label: '05 · NFC 检测', detail: '将 NFC 标签贴近手机顶部自动识别通过（支持切 NDEF 模式）；无响应判 Failed。' },
        ],
      },
      {
        id: 'ios-tests-display',
        parentId: 'ios-tests',
        navTitle: '4.2 屏幕与触控',
        title: '4.2 屏幕与触控（3 项）',
        lead: '依次检查 LCD 显示面板、屏幕玻璃表面与全屏多点触控轨迹。',
        referenceTitle: '逐项判定标准',
        references: [
          { label: '06 · 屏幕显示（LCD）', detail: '点击切换白/红/绿/蓝纯色检查：无坏点、亮斑、暗斑、发黄、烧屏或闪烁算通过。' },
          { label: '07 · 屏幕玻璃', detail: '黑屏反光角度检查盖板表面有无明显划痕、裂纹或镀膜脱落。' },
          { label: '08 · 触屏（Touchscreen）', detail: '沿四边与双对角划过全部白色目标点，全响应不断触即自动通过。' },
        ],
      },
      {
        id: 'ios-tests-buttons',
        parentId: 'ios-tests',
        navTitle: '4.3 按键、震动与闪光灯',
        title: '4.3 按键、震动与闪光灯（6 项）',
        lead: '验证实体按键触发与手感、线性马达震动及后置闪光灯。',
        referenceTitle: '逐项判定标准',
        references: [
          { label: '09–10 · 电源键 + 音量加键', detail: '同时按下电源键与音量上截屏，一次自动通过两项；卡键、塌陷或无回弹判 Failed。' },
          { label: '11 · 音量减键', detail: '按下音量下自动触发通过；失灵或手感异常判 Failed。' },
          { label: '12 · 操作按钮 / 静音键', detail: '按压操作按钮或拨动静音键自动判定通过。' },
          { label: '13 · 震动（Vibration）', detail: '触发马达震动，确认干脆有力、无异响松动。' },
          { label: '14 · 闪光灯（Flashlight）', detail: '点亮后置补光灯，确认亮度正常、无频闪或不亮。' },
        ],
      },
      {
        id: 'ios-tests-sensors',
        parentId: 'ios-tests',
        navTitle: '4.4 面容与传感器',
        title: '4.4 面容与传感器（6 项）',
        lead: '验证 TrueDepth 面容识别以及距离、运动与方向类传感器。',
        referenceTitle: '逐项判定标准',
        references: [
          { label: '15 · 面容识别（Face ID）', detail: '对准取景框完成 TrueDepth 识别自动通过（不支持手动点过，报错或无法识别判 Failed）。' },
          { label: '16 · 距离感应（Proximity）', detail: '遮挡听筒附近传感器触发熄屏/状态切换自动通过。' },
          { label: '17–18 · 加速度计与陀螺仪', detail: '倾斜机身让笑脸小球触碰 3 条边自动通过，响应需灵敏无卡顿。' },
          { label: '19 · 屏幕旋转（Rotation）', detail: '横竖旋转手机确认画面跟随切换正常。' },
          { label: '20 · 指南针（Compass）', detail: '转动手机观察方位角读数连续变化、无卡死飘移。' },
        ],
      },
      {
        id: 'ios-tests-audio',
        parentId: 'ios-tests',
        navTitle: '4.5 音频与三麦克风',
        title: '4.5 音频与三麦克风（7 项）',
        lead: '检测底部扬声器、听筒及其音质，以及底部、后置、前置三枚麦克风的拾音回放。',
        referenceTitle: '逐项判定标准',
        references: [
          { label: '21–22 · 扬声器 & 扬声器音质', detail: '播完测试音频后解锁 Passed；声音洪亮清晰算通过，无声、偏小、破音或电流声判 Failed。' },
          { label: '23–24 · 听筒 & 听筒音质', detail: '贴耳听取测试音，确认声音清晰无沙哑杂音。' },
          { label: '25 · 底部麦克风音质', detail: '对着机身底部说话录音并回放，音质清晰无底噪解锁通过。' },
          { label: '26 · 后置麦克风音质', detail: '对着后置镜头旁麦克风录音回放，确认拾音正常无杂音。' },
          { label: '27 · 前置麦克风音质', detail: '对着听筒旁前置麦克风录音回放，确认清晰洪亮。' },
        ],
      },
      {
        id: 'ios-tests-camera',
        parentId: 'ios-tests',
        navTitle: '4.6 摄像头',
        title: '4.6 摄像头（10 项）',
        lead: '覆盖前置、后置、超广角、长焦四颗镜头的拍照与画质复核，以及前后置录像测试。',
        referenceTitle: '逐项判定标准',
        references: [
          { label: '28–29 · 前置相机 & 画质', detail: '切换焦段拍照后自动进画质复核：清晰无黑斑/灰点/偏色算通过。' },
          { label: '30–31 · 后置相机 & 画质', detail: '支持 1x / 2x / 5x 切换，检查对焦速度、防抖与成片锐度。' },
          { label: '32–33 · 超广角相机 & 画质', detail: '切换 0.5x / Macro，重点排查黑斑、水印、起雾或暗角。' },
          { label: '34–35 · 长焦相机 & 画质', detail: '检查长焦对焦与防抖（无长焦镜头机型自动跳过两项）。' },
          { label: '36–37 · 前置录像 & 后置录像', detail: '录制并回放满 1 秒解锁 Passed，确认画面流畅且音画同步。' },
        ],
      },
    ],
    appearance: [
      {
        id: 'ios-appearance-screen',
        parentId: 'ios-appearance',
        navTitle: '5.1 屏幕外观',
        title: '5.1 屏幕外观（Screen）',
        lead: '直接在页面勾选屏幕物理不良；有勾选时自动禁用 Passed，无异常直接点 Passed。',
        referenceTitle: '核查要点',
        references: [
          { label: '38 · 屏幕外观判定', detail: '无裂痕、无异常抛光、贴合平整算通过；出现盖板破损、抛光痕、顶屏/鼓包、翘屏按项勾选并判 Failed。' },
        ],
      },
      {
        id: 'ios-appearance-frame',
        parentId: 'ios-appearance',
        navTitle: '5.2 边框与背板',
        title: '5.2 边框与背板（Frame and back）',
        lead: '核查中框与后盖原装完整性及磕碰划痕情况。',
        referenceTitle: '核查要点',
        references: [
          { label: '39 · 边框与背板判定', detail: '原装无变形、无明显磕碰掉漆算通过；有喷漆、换壳、后盖翘起、明显磕碰掉漆或边框划痕按项勾选。' },
        ],
      },
      {
        id: 'ios-appearance-lenses',
        parentId: 'ios-appearance',
        navTitle: '5.3 镜头外观',
        title: '5.3 镜头外观（Camera lenses）',
        lead: '检查后置镜头模组外圈与蓝宝石镜片外观。',
        referenceTitle: '核查要点',
        references: [
          { label: '40 · 镜头外观判定', detail: '镜头圈无补漆刮花、镜片无裂纹划痕算通过；存在镜头圈补漆、掉漆或刮花按项勾选。' },
        ],
      },
      {
        id: 'ios-appearance-ports',
        parentId: 'ios-appearance',
        navTitle: '5.4 接口与按键',
        title: '5.4 接口与按键（Ports and buttons）',
        lead: '核查底部充电口、防尘网及侧面实体按键外观。',
        referenceTitle: '核查要点',
        references: [
          { label: '41 · 接口与按键判定', detail: '充电口无严重磨损、防尘网完好无破损算通过；有充电口严重磨损或防尘网破损按项勾选。' },
        ],
      },
      {
        id: 'ios-appearance-battery',
        parentId: 'ios-appearance',
        navTitle: '5.5 电池核查',
        title: '5.5 电池核查（Battery）',
        lead: '页面顶部自动展示桌面端同步的电池健康度与循环次数。',
        referenceTitle: '核查要点',
        references: [
          { label: '42 · 电池核查判定', detail: '健康度达标、循环未超限且充放电正常算通过；低于标准、超 800 次循环、不充电/无线充异常、鼓包、掉电发热或异常重启按项勾选。' },
        ],
      },
      {
        id: 'ios-appearance-grade',
        parentId: 'ios-appearance',
        navTitle: '5.6 外观等级',
        title: '5.6 外观等级（Appearance grade）',
        lead: '综合整机成色标准，从配置的允许等级中选定最终定级。',
        referenceTitle: '核查要点',
        references: [
          { label: '43 · 外观定级', detail: '按公司成色标准从允许选项（如 A+ / A / A2 / B / C）中选定最终等级后点击 Passed，随即生成整机质检报告。' },
        ],
      },
    ],
  }
}

function buildZhTwSubChapters(): { tests: ManualChapter[]; appearance: ManualChapter[] } {
  const base = buildZhCnSubChapters()
  return {
    tests: base.tests.map((ch) => ({
      ...ch,
      navTitle: ch.navTitle
        .replace('网络', '網路')
        .replace('屏幕与触控', '螢幕與觸控')
        .replace('按键、震动与闪光灯', '按鍵、震動與閃光燈')
        .replace('面容与传感器', '面容與感測器')
        .replace('音频与三麦克风', '音訊與三麥克風')
        .replace('摄像头', '鏡頭'),
      title: ch.title
        .replace('网络', '網路')
        .replace('屏幕与触控', '螢幕與觸控')
        .replace('按键、震动与闪光灯', '按鍵、震動與閃光燈')
        .replace('面容与传感器', '面容與感測器')
        .replace('音频与三麦克风', '音訊與三麥克風')
        .replace('摄像头', '鏡頭')
        .replace('项', '項'),
    })),
    appearance: base.appearance.map((ch) => ({
      ...ch,
      navTitle: ch.navTitle
        .replace('屏幕外观', '螢幕外觀')
        .replace('边框与背板', '邊框與背板')
        .replace('镜头外观', '鏡頭外觀')
        .replace('接口与按键', '連接埠與按鍵')
        .replace('电池核查', '電池核查')
        .replace('外观等级', '外觀等級'),
      title: ch.title
        .replace('屏幕外观', '螢幕外觀')
        .replace('边框与背板', '邊框與背板')
        .replace('镜头外观', '鏡頭外觀')
        .replace('接口与按键', '連接埠與按鍵')
        .replace('电池核查', '電池核查')
        .replace('外观等级', '外觀等級'),
    })),
  }
}

function buildEnSubChapters(): { tests: ManualChapter[]; appearance: ManualChapter[] } {
  return {
    tests: [
      {
        id: 'ios-tests-connectivity',
        parentId: 'ios-tests',
        navTitle: '4.1 Network, SIM & NFC',
        title: '4.1 Network, SIM & NFC (5 items)',
        lead: 'Verifies Wi-Fi, Bluetooth, SIM cellular connectivity, SIM removal reminder, and NFC tag reading.',
        referenceTitle: 'Pass / Fail Criteria',
        references: [
          { label: '01 · Wi-Fi', detail: 'Auto-passes when connected to test Wi-Fi; mark Failed if toggle is greyed out or drops frequently.' },
          { label: '02 · Bluetooth', detail: 'Auto-passes after Bluetooth permission is granted and scan succeeds.' },
          { label: '03 · SIM Reader & Network', detail: 'Insert test SIM and use one-tap Call test; mark Failed if SIM is unreadable or no service.' },
          { label: '04 · SIM Remove', detail: 'Confirm test SIM ejection to avoid leaving cards inside (eSIM-only devices auto-skip).' },
          { label: '05 · NFC', detail: 'Tap an NFC tag near the top edge to auto-pass (supports NDEF toggle).' },
        ],
      },
      {
        id: 'ios-tests-display',
        parentId: 'ios-tests',
        navTitle: '4.2 Display & Touch',
        title: '4.2 Display & Touch (3 items)',
        lead: 'Inspects LCD panel uniformity, cover glass surface, and full-screen touch responsiveness.',
        referenceTitle: 'Pass / Fail Criteria',
        references: [
          { label: '06 · LCD Display', detail: 'Cycle white/red/green/blue screens: pass if free of dead pixels, bright/dark spots, yellowing, burn-in, or flicker.' },
          { label: '07 · Screen Glass', detail: 'Inspect black screen under angled light for deep scratches or cracks.' },
          { label: '08 · Touchscreen', detail: 'Trace all 4 edges and both diagonals; auto-passes when every target registers without breaks.' },
        ],
      },
      {
        id: 'ios-tests-buttons',
        parentId: 'ios-tests',
        navTitle: '4.3 Buttons, Haptics & Flash',
        title: '4.3 Buttons, Haptics & Flash (6 items)',
        lead: 'Tests physical hardware buttons, Taptic Engine vibration, and rear LED flashlight.',
        referenceTitle: 'Pass / Fail Criteria',
        references: [
          { label: '09–10 · Power + Volume Up', detail: 'Press Power + Volume Up together (screenshot) to pass both; fail if sticky or unresponsive.' },
          { label: '11 · Volume Down', detail: 'Press Volume Down to auto-pass.' },
          { label: '12 · Action Button / Mute', detail: 'Press Action Button or toggle Mute switch to auto-pass.' },
          { label: '13 · Vibration', detail: 'Trigger haptic motor and verify crisp feedback with no rattle.' },
          { label: '14 · Flashlight', detail: 'Turn on rear LED torch and confirm normal brightness.' },
        ],
      },
      {
        id: 'ios-tests-sensors',
        parentId: 'ios-tests',
        navTitle: '4.4 Biometrics & Sensors',
        title: '4.4 Biometrics & Sensors (6 items)',
        lead: 'Validates TrueDepth Face ID and motion/orientation sensors.',
        referenceTitle: 'Pass / Fail Criteria',
        references: [
          { label: '15 · Face ID', detail: 'Align face in frame to auto-pass TrueDepth check (no manual pass button).' },
          { label: '16 · Proximity Sensor', detail: 'Cover earpiece sensor area to confirm screen/state response.' },
          { label: '17–18 · Accelerometer & Gyroscope', detail: 'Tilt phone until the ball touches 3 edges to auto-pass.' },
          { label: '19 · Screen Rotation', detail: 'Rotate device to confirm orientation updates smoothly.' },
          { label: '20 · Compass', detail: 'Rotate phone and verify responsive heading readings.' },
        ],
      },
      {
        id: 'ios-tests-audio',
        parentId: 'ios-tests',
        navTitle: '4.5 Audio & 3 Microphones',
        title: '4.5 Audio & 3 Microphones (7 items)',
        lead: 'Checks speaker, earpiece, and bottom/rear/front microphones with mandatory playback.',
        referenceTitle: 'Pass / Fail Criteria',
        references: [
          { label: '21–22 · Speaker & Quality', detail: 'Passed unlocks after playback; pass if loud and clear, fail if silent, muffled, or crackling.' },
          { label: '23–24 · Earpiece & Quality', detail: 'Listen at earpiece for clean audio without static or distortion.' },
          { label: '25–27 · Bottom / Rear / Front Mics', detail: 'Record and replay each mic individually; Passed unlocks once playback finishes.' },
        ],
      },
      {
        id: 'ios-tests-camera',
        parentId: 'ios-tests',
        navTitle: '4.6 Cameras',
        title: '4.6 Cameras (10 items)',
        lead: 'Tests front, rear, ultra-wide, and telephoto cameras, photo quality review, and front/rear video.',
        referenceTitle: 'Pass / Fail Criteria',
        references: [
          { label: '28–29 · Front Camera & Quality', detail: 'Capture and review photo for sharp focus and accurate colors.' },
          { label: '30–31 · Rear Camera & Quality', detail: 'Test 1x / 2x / 5x lenses, autofocus speed, and clarity.' },
          { label: '32–33 · Ultra Wide & Quality', detail: 'Switch 0.5x / Macro and inspect for dust spots, watermarks, or fogging.' },
          { label: '34–35 · Telephoto & Quality', detail: 'Verify zoom focus & stabilization (auto-skipped on models without telephoto).' },
          { label: '36–37 · Front & Rear Video', detail: 'Passed unlocks after >1s playback; confirm smooth video and synced audio.' },
        ],
      },
    ],
    appearance: [
      {
        id: 'ios-appearance-screen',
        parentId: 'ios-appearance',
        navTitle: '5.1 Screen Appearance',
        title: '5.1 Screen Appearance',
        lead: 'Check physical screen condition; selecting any defect disables Passed and requires Failed.',
        referenceTitle: 'Inspection Criteria',
        references: [
          { label: '38 · Screen Appearance', detail: 'Pass if glass is intact and flush; check cover cracks, polishing marks, bulging, or lifted display.' },
        ],
      },
      {
        id: 'ios-appearance-frame',
        parentId: 'ios-appearance',
        navTitle: '5.2 Frame & Back',
        title: '5.2 Frame & Back',
        lead: 'Inspect frame alignment, back glass, dents, and paint condition.',
        referenceTitle: 'Inspection Criteria',
        references: [
          { label: '39 · Frame & Back', detail: 'Pass if original and undamaged; log repainted/replaced housing, lifted back, dents, or scratches.' },
        ],
      },
      {
        id: 'ios-appearance-lenses',
        parentId: 'ios-appearance',
        navTitle: '5.3 Camera Lenses',
        title: '5.3 Camera Lenses',
        lead: 'Inspect rear camera rings and sapphire lens glass.',
        referenceTitle: 'Inspection Criteria',
        references: [
          { label: '40 · Camera Lenses', detail: 'Pass if rings and glass are clean; log repainted rings, scratches, or chips.' },
        ],
      },
      {
        id: 'ios-appearance-ports',
        parentId: 'ios-appearance',
        navTitle: '5.4 Ports & Controls',
        title: '5.4 Ports & Controls',
        lead: 'Inspect charging port wear, mesh integrity, and physical buttons.',
        referenceTitle: 'Inspection Criteria',
        references: [
          { label: '41 · Ports & Controls', detail: 'Pass if charging port and mesh are intact; log heavy wear or damaged mesh.' },
        ],
      },
      {
        id: 'ios-appearance-battery',
        parentId: 'ios-appearance',
        navTitle: '5.5 Battery',
        title: '5.5 Battery',
        lead: 'Top header displays Desktop-synced battery health and cycle count automatically.',
        referenceTitle: 'Inspection Criteria',
        references: [
          { label: '42 · Battery', detail: 'Pass if health and cycles meet standard; log low health, >800 cycles, charging faults, swelling, or overheating.' },
        ],
      },
      {
        id: 'ios-appearance-grade',
        parentId: 'ios-appearance',
        navTitle: '5.6 Appearance Grade',
        title: '5.6 Appearance Grade',
        lead: 'Select the final cosmetic tier from configured allowed grades.',
        referenceTitle: 'Inspection Criteria',
        references: [
          { label: '43 · Appearance Grade', detail: 'Choose the final grade (e.g., A+ / A / A2 / B / C) and tap Passed to complete the inspection report.' },
        ],
      },
    ],
  }
}

export function getIosSubChapters(locale: Locale): {
  tests: ManualChapter[]
  appearance: ManualChapter[]
} {
  if (locale === 'zh-CN') return buildZhCnSubChapters()
  if (locale === 'zh-TW') return buildZhTwSubChapters()
  return buildEnSubChapters()
}
