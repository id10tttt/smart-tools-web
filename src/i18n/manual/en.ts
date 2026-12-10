import {
  ACTIVATE_EXCEL_SAMPLE_COLUMNS,
  ACTIVATE_EXCEL_SAMPLE_FILE,
  ACTIVATE_EXCEL_SAMPLE_ROWS,
  ACTIVATE_EXCEL_SAMPLE_SHEET,
} from './samples'
import type { ManualTranslation } from './types'

export const enManual: ManualTranslation = {
  navLabel: 'Manual',
  eyebrow: 'User Manual',
  title: 'Giggle User Manual',
  subtitle: 'Setup, daily workflow, and troubleshooting by client. Short and to the point.',
  tocTitle: 'Chapters',
  prerequisitesTitle: 'Before you start',
  expectedResultLabel: 'Result',
  prevChapter: 'Previous',
  nextChapter: 'Next',
  chapterPrefix: 'Ch.',
  books: {
    ios: {
      tabLabel: 'iOS Inspection',
      badge: 'Giggle Check · iOS 16+',
      audience: 'iPhone QA testers',
      title: 'iOS Inspection Manual',
      intro: '43 hardware & cosmetic checks with auto-advance, USB plan sync from Desktop, offline queue, and automatic report upload.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. Install & Permissions',
          title: 'Install & Startup Permissions',
          lead: 'Allow the 3 startup permissions on first launch to start testing right away.',
          prerequisites: [
            'iOS 16+, at least 20% battery recommended.',
            'Wi-Fi connected and Bluetooth on; insert a test SIM if checking calls/tray.',
          ],
          steps: [
            {
              title: 'Install the app',
              detail: 'Download Giggle Check from a non-Mainland China App Store, or let Giggle Desktop auto-install it over USB (Desktop also pushes device info and the inspection plan automatically).',
            },
            {
              title: 'Allow startup permissions',
              detail: 'Tap Allow for Bluetooth, Camera, and Microphone on first launch.',
              result: 'The app opens straight into the inspection flow (starting at Wi-Fi).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Tapped "Don’t Allow" by mistake?',
            body: 'Go to iPhone Settings → Giggle Check, turn the permission back on, then retest that item.',
          },
        },
        {
          id: 'ios-settings',
          navTitle: '2. Settings & Plans',
          title: 'Settings & Inspection Plans',
          lead: 'Open the Settings tab at the bottom to configure plans, enabled checks, allowed grades, and upload target.',
          steps: [
            {
              title: 'Theme & Language',
              detail: 'Switch Light/Dark/System theme and 6 UI languages (System, Simplified Chinese, Traditional Chinese HK, English, French, Spanish) without changing iOS system language.',
            },
            {
              title: 'Inspection Plans & Items',
              detail: 'Pull plans online in Inspection Plans or receive them via USB from Desktop. Toggle any of the 43 checks in Inspection Items — linked groups (Camera + Quality, Audio + Quality, 3 Mics) toggle together.',
            },
            {
              title: 'Allowed Grades & Upload',
              detail: 'Pick Allowed Grades (A+ / A / A2 / B / C), set Upload URL (HTTP/HTTPS) and Automatic Upload (on by default). Tap Phone Information at the bottom to check Desktop-synced IMEI, Serial, and Battery Health.',
            },
          ],
        },
        {
          id: 'ios-flow',
          navTitle: '3. Progress & Navigation',
          title: 'Test Progress & Navigation',
          lead: 'Opening the app resumes the next pending test automatically; each completed check advances to the next.',
          steps: [
            {
              title: 'Test Progress home',
              detail: 'Top card shows model, capacity, and progress. Tap Resume to continue, or Retest to clear all results. Tap a pending item to run it, tap a completed item to retest, or long-press any item to Skip.',
            },
            {
              title: 'Switching tests safely',
              detail: 'Swipe left/right or tap < / > beside the title; tap the top-left menu to return to Test Progress. Swiping onto a completed step shows a read-only view so you don’t overwrite it by accident.',
            },
            {
              title: 'Retest & Skip',
              detail: 'Use Retest or Skip at top-right. Linked steps (Power + Vol Up, Camera + Quality, Audio + Quality) retest together as a group.',
            },
            {
              title: 'Remarks & Failed items',
              detail: 'Type notes in "Enter remarks..." at the bottom (drafts stay if you swipe away). Tapping Failed on hardware checks opens "Quality issues" — pick at least one defect or enter a remark to confirm. The 5 cosmetic checks show defect checkboxes inline.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '4. Hardware Checks & Criteria',
          title: 'Hardware Checks & Pass/Fail Criteria (37 Items)',
          lead: 'Covers 37 hardware checks (enabled items follow your active inspection plan; non-telephoto models auto-skip telephoto). Pass/Fail criteria:',
          referenceTitle: 'Categories & Pass / Fail criteria',
          references: [
            {
              label: 'Wireless, SIM & NFC (5)',
              detail: 'Wi-Fi/Bluetooth auto-pass. SIM Reader tests calls (fail if no signal or unread SIM). SIM Remove confirms card ejection (eSIM-only auto-skips). NFC auto-passes on tag tap (fail if no read).',
            },
            {
              label: 'Display & Touch (3)',
              detail: 'LCD cycles white/red/green/blue — Pass if clean with no dead pixels, bright/dark spots, yellowing, burn-in, or flicker. Glass checks deep scratches on black. Touchscreen auto-passes if all edge & diagonal dots register cleanly.',
            },
            {
              label: 'Buttons, Vibration & Flash (6)',
              detail: 'Power + Vol Up share one screen (screenshot passes both); Vol Down and Action/Mute auto-pass. Pass if tactile and crisp, vibration is strong/clean, and torch lights evenly; Fail if stuck, sunken, weak, or unresponsive.',
            },
            {
              label: 'Biometrics & Sensors (6)',
              detail: 'TrueDepth (Face ID) auto-passes in frame (no manual Pass; Fail if unrecognized). Accelerometer & Gyroscope pass when hitting 3 edges. Compass, Proximity, and Rotation pass if readings respond smoothly.',
            },
            {
              label: 'Audio & 3 Mics (7)',
              detail: 'Speaker, Earpiece, and Bottom/Rear/Front mics unlock Passed only after playback/recording finishes. Pass if clear and loud; Fail if silent, faint, crackling, distorted, or noisy.',
            },
            {
              label: 'Cameras & Video (10)',
              detail: 'Front/Rear/UltraWide/Telephoto auto-advance to Quality review; Front/Rear Video unlock Passed after >1s playback. Pass if sharp, fast focus, true color, and synced audio; Fail for dust/dark spots, watermarks, fogging, shake, focus failure, black frame, or color cast.',
            },
          ],
        },
        {
          id: 'ios-appearance',
          navTitle: '5. Cosmetics, Battery & Grade',
          title: 'Cosmetics, Battery & Grading (6 Items)',
          lead: 'Check any defect directly on screen — selecting a defect disables Passed so you confirm with Failed; if clean, tap Passed.',
          referenceTitle: 'Inspection points',
          references: [
            {
              label: 'Screen',
              detail: 'Pass if glass is intact and flush; check Cover glass damage, Glass polishing, Bulging display, or Lifted display if present.',
            },
            {
              label: 'Frame and back',
              detail: 'Pass if original and clean; check Repainted/Replaced housing, Lifted rear housing, Visible dents/chipped paint, or Frame scratches.',
            },
            {
              label: 'Camera lenses & Ports (2)',
              detail: 'Pass if rings and charging port are intact; check Repainted camera ring, Charging port wear, or Damaged charging port mesh.',
            },
            {
              label: 'Battery',
              detail: 'Shows Desktop-synced Health % and Cycle Count at top. Pass if within spec and charging normally; flag below-requirement health, >800 cycles, charging/wireless issues, swollen/loose battery, rapid drain/overheating, or unexpected restarts.',
            },
            {
              label: 'Appearance grade',
              detail: 'Pick the final cosmetic grade from allowed options (e.g. A+ / A / A2 / B / C) and tap Passed.',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '6. Reports, Upload & Export',
          title: 'Reports, Upload & Export',
          lead: 'Every result is saved locally right away — locking the screen or switching apps won’t lose progress.',
          steps: [
            {
              title: 'View Report',
              detail: 'When all checks finish, View Report and Upload Report appear at the bottom. Failed items are sorted to the top; expand the header to check IMEI, Serial, Battery Health, and Cycle Count.',
            },
            {
              title: 'Auto & manual upload',
              detail: 'With Automatic Upload on, completed reports POST automatically to your Upload URL. If offline, they stay queued locally and retry automatically once back online.',
            },
            {
              title: 'Export JSON',
              detail: 'At the bottom of the report: Fullscreen JSON preview, Copy JSON, Share/AirDrop JSON, and View Payload (raw upload body).',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Works offline',
            body: 'Everything except Wi-Fi and online upload runs offline. Queued reports upload automatically once the phone reconnects.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'Warehouse receiving, inventory & picking',
      title: 'Android PDA Manual',
      intro: 'Built for handheld scanners (hardware trigger + camera) covering receiving, counts, transfers, packing, and floor QA/labeling.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. Install & Sign In',
          title: 'Install & Sign In',
          lead: 'Install the APK and sign in to open the warehouse home screen.',
          prerequisites: [
            'Android 8.0+ connected to warehouse Wi-Fi.',
            'Operator credentials or a login QR code from an admin.',
          ],
          steps: [
            {
              title: 'Unzip & install',
              detail: 'Scan the Android QR on this page. If it downloads a .zip, unzip it first, tap giggle.apk, and allow "Install unknown apps".',
            },
            {
              title: 'Sign in',
              detail: 'Enter your username/password, or tap QR login to scan the login code from Desktop/ERP.',
              result: 'Home screen opens with operator name and warehouse shown at the top.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Scanning & Duplicate Guard',
          title: 'Scanning & Duplicate Guard',
          lead: 'Just press the hardware scan key inside any workflow — no need to tap the input box first.',
          steps: [
            {
              title: 'Hardware scan key (recommended)',
              detail: 'Press the side or front trigger to scan barcodes or IMEIs directly.',
            },
            {
              title: 'Camera scan fallback',
              detail: 'Tap the in-page camera icon for screen QR codes or damaged labels.',
            },
            {
              title: 'Audio cues',
              detail: 'Valid scans give a short beep and highlight the row. Duplicate scans trigger a warning tone and block re-entry.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Hardware trigger not responding?',
            body: 'Open the PDA’s built-in Scanner Settings, make sure scanning is enabled, and set output mode to Broadcast or Keyboard.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Core Modules',
          title: 'Core Modules',
          lead: 'Jump straight into your assigned workflow:',
          referenceTitle: 'Modules',
          references: [
            {
              label: 'IMEI / Stock Lookup / Pending Shipments',
              detail: 'Scan to check bin location, grade, status, history, and pending dispatch orders.',
            },
            {
              label: 'Stock Count / Transfers / Cross-Dock',
              detail: 'Pick a bin and continuous-scan for counts, transfers, or cross-docking with bin checks.',
            },
            {
              label: 'Sales Reserve / Packing / Supplier Returns',
              detail: 'Scan-pick orders, pack outbound shipments, or process supplier returns.',
            },
            {
              label: 'QA Entry / Grading / Repair / Labeling',
              detail: 'Record QA, grade, and repair status on the floor, or reprint IMEI labels in one tap.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Drafts, Logs & Updates',
          title: 'Drafts, Logs & Updates',
          lead: 'Built for flaky warehouse Wi-Fi and quick support handoffs.',
          steps: [
            {
              title: 'Auto-saved drafts',
              detail: 'Switching apps or dropping Wi-Fi mid-scan keeps scanned items in a local draft so you can resume and submit later.',
            },
            {
              title: 'Copy runtime logs',
              detail: 'Go to Me → Runtime Logs (keeps the latest 200 entries) and tap Copy to send to support.',
            },
            {
              title: 'In-app updates',
              detail: 'New releases download in-app, verify SHA-256 and signature, then launch the system installer.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Desktop (No-Login)',
      badge: 'No-Login Mode · macOS / Win / Linux',
      audience: 'Device reading, activation & local labeling',
      title: 'Desktop Manual (No-Login Mode)',
      intro: 'No account needed: read USB device info, batch-activate or erase iPhones, push Giggle Check, design templates, and print local labels.',
      chapters: [
        {
          id: 'desktop-install',
          navTitle: '1. Install (macOS / Win / Linux)',
          title: 'Installation (macOS / Windows / Linux)',
          lead: 'Download the build for your OS from this page. Future releases update automatically inside the app.',
          steps: [
            {
              title: 'macOS (Apple Silicon / Intel)',
              detail: 'Check  → About This Mac first: pick arm64 for Apple M-series, or x86_64 for Intel. Open the .dmg, drag Giggle.app into Applications, and launch (signed & notarized).',
            },
            {
              title: 'Windows (Windows 10 / 11 64-bit)',
              detail: 'Run GiggleSetup.exe to install (or extract the portable ZIP). To read iPhones over USB, make sure Apple Mobile Device drivers are installed (via iTunes or Apple Devices).',
            },
            {
              title: 'Linux (Ubuntu / Debian x86_64)',
              detail: 'Extract the ZIP and run ./giggle/giggle from Terminal. For USB iOS workflows, install dependencies first: sudo apt install libimobiledevice-utils libimobiledevice6 usbmuxd, and ensure usbmuxd is running.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Automatic updates',
            body: 'Built-in SHA-256 verification and auto-updater handle future versions in-app — no need to reinstall manually.',
          },
        },
        {
          id: 'desktop-entry',
          navTitle: '2. Overview & No-Login Mode',
          title: 'Overview & No-Login Mode',
          lead: 'Giggle Desktop combines USB reading, batch activation/reset, and thermal label printing — usable right away without an internal account.',
          steps: [
            {
              title: 'Open No-Login mode',
              detail: 'Click "Use without signing in" at the bottom-right of the login screen. If you only need iDevice or Activate & Reset, launch them straight from the login title bar.',
            },
            {
              title: 'Language & tabs',
              detail: 'Switch between 7 languages and light/dark mode in the top bar. Right-click any open tab to close other or all tabs. Close open tabs before exiting the window.',
            },
          ],
          referenceTitle: 'What’s included in No-Login mode',
          references: [
            {
              label: 'Included',
              detail: 'Top bar: iDevice, Activate & Reset. Sidebar: Label printing, Template editor, Model mapping, Color mapping, Settings, Logs.',
            },
            {
              label: 'Not included',
              detail: 'No internal ERP inventory, no online print queue, and no internal product codes.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '3. USB Reader (iDevice)',
          title: 'USB Reader (iDevice)',
          lead: 'Plug in a phone and parameters load automatically in stages — no manual refresh needed.',
          steps: [
            {
              title: 'Connect & Trust',
              detail: 'Plug in via data cable, tap Trust on the iPhone, and enter the passcode. Model, capacity, color, UDID, IMEI/IMEI2, Serial, iOS version, Battery Health, and Cycle Count appear automatically.',
            },
            {
              title: 'Details & raw JSON',
              detail: 'Click "View Details" for ECID, SIM tray status, baseband, and component serials (logic board, cameras, display). You can view raw JSON or open it in your text editor.',
            },
            {
              title: 'Quick actions',
              detail: 'Click Activate or Reset on any device card to jump straight into Batch Activation with that phone pre-selected.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Device not showing up?',
            body: 'Check that the cable supports data (not charge-only). On Windows, install Apple Mobile Device drivers; on Linux, make sure usbmuxd is running. Click Refresh or replug and tap Trust.',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '4. Batch Activation & Init',
          title: 'Batch Activation & Initialization',
          lead: 'Runs up to 8 phones in parallel with hourly/daily counters and automatic local Excel archiving.',
          steps: [
            {
              title: 'Configure batch settings',
              detail: 'Pick Device Language (8 options), enter a Batch Number (saved to auto_activate/YYYY-MM-DD-batch.xlsx), and select or enter Wi-Fi credentials.',
            },
            {
              title: 'Toggle automation',
              detail: 'Enable Auto-activate (skips Setup Assistant; flags iCloud lock immediately), Auto-send Wi-Fi, Auto-install app (installs Giggle Check over USB and pushes the selected Inspection Plan + device info), or Shut down after activation.',
            },
            {
              title: 'Per-card notes & Initialize',
              detail: 'Set Grade, Phone No, Remark, or click Print Label on each card. If Giggle Check is already installed, click Initialize at the bottom to push updated metadata and plan without reinstalling.',
            },
          ],
          directoryGuide: {
            title: 'Auto-Activation Excel Folder & How to Find It by OS',
            items: [
              {
                os: 'macos',
                label: 'macOS',
                path: '~/Library/Application Support/Giggle/auto_activate/',
                shortcut: '⌘ + Shift + G',
                howToOpen: 'Open Finder → Go → Go to Folder…, paste the path above, and press Return.',
              },
              {
                os: 'windows',
                label: 'Windows',
                path: '%LOCALAPPDATA%\\Giggle\\auto_activate\\',
                altPath: 'Full path: C:\\Users\\<Username>\\AppData\\Local\\Giggle\\auto_activate\\',
                shortcut: 'Win + R',
                howToOpen: 'Press Win + R, paste the path above, and press Enter — or paste it directly into File Explorer’s address bar.',
              },
              {
                os: 'linux',
                label: 'Linux',
                path: '~/.local/share/Giggle/auto_activate/',
                altPath: 'Or $XDG_DATA_HOME/Giggle/auto_activate/ when $XDG_DATA_HOME is set',
                shortcut: 'Ctrl + H',
                howToOpen: 'Press Ctrl + H in your file manager to reveal hidden folders, or run xdg-open ~/.local/share/Giggle/auto_activate in Terminal.',
              },
            ],
            namingLabel: 'File naming & custom directory',
            namingDetail: 'Saved as YYYY-MM-DD.xlsx (e.g. 2026-12-10.xlsx) without a batch number, or YYYY-MM-DD-<batch>.xlsx when a batch number is set. If you changed the Data Directory in Settings, open the auto_activate subfolder inside that custom path.',
          },
          sampleTable: {
            title: 'Auto-Generated Excel Sample (scroll horizontally for all 19 columns)',
            subtitle: 'Each activated or read device appends one row to the Records sheet with hardware specs, battery health/cycles, timestamps, and full DeviceInfo JSON (click "JSON" in the last cell to expand & copy).',
            fileName: ACTIVATE_EXCEL_SAMPLE_FILE,
            sheetName: ACTIVATE_EXCEL_SAMPLE_SHEET,
            columns: ACTIVATE_EXCEL_SAMPLE_COLUMNS,
            rows: ACTIVATE_EXCEL_SAMPLE_ROWS,
          },
          callout: {
            tone: 'info',
            title: 'Internet required',
            body: 'Activation connects to Apple’s servers; installing Giggle Check and fetching inspection plans also require internet.',
          },
        },
        {
          id: 'desktop-reset',
          navTitle: '5. Batch Reset (Erase)',
          title: 'Batch Reset Devices',
          lead: 'Switch to the "Reset devices" tab inside Activate & Reset to wipe iPhones in batches offline.',
          steps: [
            {
              title: 'Manual batch erase',
              detail: 'Select target devices (or Select All), click "Reset Selected", and confirm. Erasing preserves eSIM/data plans by default.',
            },
            {
              title: 'Auto-reset mode',
              detail: 'Enable "Auto-reset" to wipe newly connected phones automatically (mutually exclusive with activation auto-toggles).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Data cannot be recovered',
            body: 'Before turning on Auto-reset, make sure no active phones are plugged into that station by mistake.',
          },
        },
        {
          id: 'desktop-report-query',
          navTitle: '6. QA Report Lookup & Backfill',
          title: 'Inspection Report Lookup & Excel Backfill',
          lead: 'Click "Search inspection reports" at the bottom of Activate & Reset to query a single IMEI or backfill Excel files.',
          steps: [
            {
              title: 'Single IMEI lookup',
              detail: 'Enter a 15-digit IMEI — the app looks up its serial from local auto_activate/*.xlsx automatically (prompts if missing/ambiguous) and displays grade, remark, completion time, and itemized results.',
            },
            {
              title: 'Batch Excel backfill',
              detail: 'Select one or more auto_activate/*.xlsx workbooks (optionally overwrite existing rows) to write 6 QA columns (grade, remark, detailed report, timestamp, JSON) into *-质检查询.xlsx.',
            },
          ],
        },
        {
          id: 'desktop-settings',
          navTitle: '7. Printer & Settings',
          title: 'Printer & General Settings',
          lead: 'Open Settings in the left sidebar to configure your thermal printer, DPI, and default template before printing.',
          steps: [
            {
              title: 'Printer & per-printer DPI',
              detail: 'Choose your default thermal printer and DPI (typically 203 or 300). Save separate DPI profiles per printer at the bottom, and store credentials for network printers if required.',
            },
            {
              title: 'macOS one-click driver fix',
              detail: 'On macOS, click "Install or repair label printer driver" to auto-detect USB thermal printers and configure PPD queues (Deli DL-888D-PRO / DL-888B / DL-760DW and Generic TSPL).',
            },
            {
              title: 'Defaults & diagnostics options',
              detail: 'Configure default template, Auto-print, Auto-shutdown, battery-exchange threshold, battery health rounding mode, reader mode, UI font, and data directory.',
            },
          ],
        },
        {
          id: 'desktop-template',
          navTitle: '8. Template Editor',
          title: 'Visual Template Editor',
          lead: 'Open Template editor in the sidebar to design labels at exact millimeter dimensions.',
          steps: [
            {
              title: 'Canvas & multi-page setup',
              detail: 'Set width/height (mm, default 40×30), margins, and DPI (changing DPI scales items proportionally). Supports multi-page templates and footer lines.',
            },
            {
              title: '40 built-in fields & icons',
              detail: 'Drag IMEI/SN barcodes & QR, phone-info QR, model/color/region, battery health & cycles, defect table, plus compliance icons (CE, WEEE, Triman, etc.).',
            },
            {
              title: 'Custom blocks & saving',
              detail: 'Add custom text, barcodes, QR codes, images, and custom tables; supports multi-select alignment, font styling, borders, and saving to JSON templates.',
            },
          ],
        },
        {
          id: 'desktop-print',
          navTitle: '9. Label Printing & Batch Excel',
          title: 'Local Label Printing & Batch Excel',
          lead: 'Open Label printing in the sidebar to print from live USB readouts or batch Excel files.',
          steps: [
            {
              title: 'Live preview & print',
              detail: 'Plug in a phone to populate fields on the left (editable) and render a live preview on the right (drag, resize, or double-click to tweak), then click Print.',
            },
            {
              title: 'Automation & device actions',
              detail: 'Toggle Auto-print, Auto-activate, Auto-erase, Auto-shutdown, and Battery exchange threshold on the left; quick Shutdown / Activate / Erase buttons sit below.',
            },
            {
              title: 'Batch Excel printing',
              detail: 'Click Export Template, fill in your rows, then click Select Batch File to print labels sequentially.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Print 1 test label first',
            body: 'Unlisted new models print raw USB strings. Always print 1 test label after changing paper or templates before turning on Auto-print.',
          },
        },
        {
          id: 'desktop-mapping',
          navTitle: '10. Model & Color Mapping',
          title: 'Model Mapping & Color Mapping',
          lead: 'No-Login reading and printing use local device_mapping.xlsx to translate internal codes into readable models, capacities, and colors.',
          steps: [
            {
              title: 'Filter & verify entries',
              detail: 'Open Model mapping or Color mapping in the sidebar to filter by model, capacity, SKU, or color.',
            },
            {
              title: 'Refresh from server',
              detail: 'Click Refresh to pull the latest mapping table with 3-way merge (preserving your local edits). Unlisted models fall back to raw USB values.',
            },
          ],
        },
        {
          id: 'desktop-logs',
          navTitle: '11. Runtime Logs',
          title: 'Runtime Logs & Troubleshooting',
          lead: 'Open Logs in the sidebar to inspect live USB, activation, and printing output.',
          steps: [
            {
              title: 'View & copy logs',
              detail: 'Loads the latest 400 lines (up to 5,000 visible) with Auto-scroll, text selection / right-click Copy for support, and Clear.',
            },
          ],
        },
      ],
    },
  },
}
