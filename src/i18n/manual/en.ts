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
          navTitle: '1. Install, Permissions & Settings',
          title: 'Install, Permissions & Settings',
          lead: 'Allow the three startup permissions first, then adjust your plan or upload URL in Settings if needed.',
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
            {
              title: 'Adjust Settings if needed',
              detail: 'Open the Settings tab to set Theme/Language, pull Inspection Plans (default: Standard QC, 40 of 43 enabled), toggle Inspection Items, pick Allowed Grades (A+ / A / A2 / B / C), or edit Upload URL and Automatic Upload (on by default).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Tapped "Don’t Allow" by mistake?',
            body: 'Go to iPhone Settings → Giggle Check, turn the permission back on, then retest that item.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navigation & Progress',
          title: 'Navigation & Progress',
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
          navTitle: '3. All 43 Checks & Key Rules',
          title: 'All 43 Checks & Key Interactions',
          lead: 'Standard QC enables 40 items by default (Proximity, Glass Condition, and Screen Rotation are off). Phones without a Telephoto lens auto-skip both telephoto checks.',
          referenceTitle: 'Categories & how each works',
          references: [
            {
              label: 'Wireless & SIM (5)',
              detail: 'Wi-Fi and Bluetooth auto-pass. SIM Reader includes a one-tap Call test. SIM Remove shows the tray diagram by model (eSIM-only models auto-skip). NFC auto-passes on tag tap (optional NDEF mode).',
            },
            {
              label: 'Display & Touch (3)',
              detail: 'LCD cycles white/red/green/blue for dead pixels. Glass Condition shows solid black for scratches. Touchscreen auto-passes once all edge and diagonal dots are traced (top-right menu has manual override).',
            },
            {
              label: 'Buttons, Vibration & Flash (6)',
              detail: 'Power + Volume Up share one screen — press both together to take a screenshot and pass both. Volume Down and Action/Mute switch auto-pass on press. Vibration and Flashlight are manual.',
            },
            {
              label: 'Biometrics & Sensors (6)',
              detail: 'TrueDepth (Face ID) auto-passes once your face is in the frame (no manual Pass). Accelerometer and Gyroscope auto-pass when the ball hits 3 edges. Also includes Proximity, Rotation, and Compass.',
            },
            {
              label: 'Audio & 3 Mics (7)',
              detail: 'Speaker and Earpiece each cover playback + quality; Bottom, Rear, and Front mics record and replay. Passed unlocks only after playback/recording finishes.',
            },
            {
              label: 'Cameras & Video (10)',
              detail: 'Front, Rear, Ultra-Wide, and Telephoto auto-pass on shutter tap and jump straight to Quality review. Front/Rear Video unlock Passed after >1s of playback.',
            },
            {
              label: 'Cosmetics & Grade (6)',
              detail: 'Screen, Frame & back, Camera lenses, Ports & buttons, Battery (shows Desktop-synced health & cycle count), then Appearance grade (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Reports, Upload & Export',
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
          navTitle: '4. Batch Activate, Reset & Reports',
          title: 'Batch Activate, Reset & Report Lookup',
          lead: 'Handles up to 8 phones in parallel with hourly/daily counters and automatic local Excel logs.',
          steps: [
            {
              title: 'Configure batch settings',
              detail: 'Pick Device Language (8 options), enter a Batch Number (archived to auto_activate/YYYY-MM-DD-batch.xlsx), and select or enter Wi-Fi credentials.',
            },
            {
              title: 'Toggle automation',
              detail: 'Enable Auto-activate (skips Setup Assistant; flags iCloud lock immediately), Auto-send Wi-Fi, Auto-install app (installs Giggle Check over USB and pushes the selected Inspection Plan + device info), or Shut down after activation.',
            },
            {
              title: 'Per-device notes & Initialize',
              detail: 'On each card you can set Grade, Phone No, Remark, or click Print Label. If Giggle Check is already installed, click Initialize at the bottom to push updated metadata & plan without reinstalling.',
            },
            {
              title: 'Reset & Inspection Reports',
              detail: 'Switch to "Reset devices" to batch-erase (preserves eSIM/data plan; supports Auto-reset). Click "Search inspection reports" to look up by IMEI or batch-backfill QA results into auto_activate/*.xlsx.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Internet requirements',
            body: 'Activation requires Apple’s servers; installing Giggle Check, fetching plans, and querying reports need internet. Plain erase and USB reading work offline.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '5. Printer, Templates & Labeling',
          title: 'Printer, Templates & Local Labeling',
          lead: 'Local printing uses live USB data plus the local device_mapping.xlsx table. Set your printer and template once before printing.',
          steps: [
            {
              title: '1) Printer & DPI setup',
              detail: 'Open Settings to pick your thermal printer and set DPI (usually 203 or 300; saved per printer). On macOS, click "Install or repair label printer driver" for Deli DL-888D-PRO / DL-888B / DL-760DW or Generic TSPL.',
            },
            {
              title: '2) Design label templates',
              detail: 'Open Template editor to set paper size (mm) and margins, then drag from 40 built-in fields (IMEI/SN barcodes & QR, model, color, battery health, cycles, defect table, CE/WEEE/Triman icons). Supports multi-page templates and custom text/tables/images.',
            },
            {
              title: '3) Print live or in batches',
              detail: 'Open Label printing: plug in a phone, check or nudge the live preview on the right, and print. Left toggles cover Auto-print, Auto-activate, Auto-erase, Auto-shutdown, and Battery exchange threshold; Excel batch export/import is also built in.',
            },
            {
              title: 'Mapping tables & Logs',
              detail: 'Check Model mapping and Color mapping (click Refresh to sync the latest table). If printing or USB reading fails, copy details from Logs.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Print 1 test label first',
            body: 'Unlisted new models print raw USB strings. Always print 1 test label after changing paper or templates before turning on Auto-print.',
          },
        },
      ],
    },
  },
}
