import type { ManualTranslation } from './types'

export const enManual: ManualTranslation = {
  navLabel: 'User Manual',
  eyebrow: 'First-Time User Manual',
  title: 'Giggle Getting Started Manual',
  subtitle: 'A structured handbook for first-time operators covering setup, permissions, daily workflows, and quick troubleshooting.',
  tocTitle: 'Chapters',
  prerequisitesTitle: 'Before You Start',
  expectedResultLabel: 'Expected Result',
  prevChapter: 'Previous',
  nextChapter: 'Next',
  chapterPrefix: 'Ch.',
  books: {
    ios: {
      tabLabel: 'iOS Inspection',
      badge: 'Giggle Check · iOS 16+',
      audience: 'For first-time QA operators using Giggle Check on iPhone / iPad',
      title: 'iOS Quality Inspection Manual',
      intro: 'Giggle Check walks you through standardized hardware, display, audio, and cosmetic checks step by step — no prior training required.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. First Launch & Permissions',
          title: 'First Launch & Permissions',
          lead: 'Granting hardware permissions on the first launch ensures every diagnostic module runs smoothly.',
          prerequisites: [
            'iOS 16 or later with at least 20% battery recommended.',
            'Connect to an active Wi-Fi network and enable Bluetooth so the initial checks pass automatically.',
            'Insert an active test SIM card if cellular/SIM testing is required.',
          ],
          steps: [
            {
              title: 'Install from App Store & Launch',
              detail: 'Download Giggle Check using a non-Mainland China Apple ID and tap the app icon to launch.',
              result: 'The app opens directly into the first step: Wi-Fi connectivity test.',
            },
            {
              title: 'Allow Hardware Permissions',
              detail: 'When prompted for Camera, Microphone, Bluetooth, Local Network, and Face ID access, tap "Allow" on each prompt.',
              result: 'Camera, audio, Bluetooth, and biometric checks will run without interruption.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Accidentally tapped "Don’t Allow"?',
            body: 'Open iOS Settings → Giggle Check, re-enable Camera, Microphone, and Bluetooth, then return to the app and re-run that item.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navigation & Progress',
          title: 'Checklist Navigation & Progress Control',
          lead: 'Tests advance automatically in sequence, while the sidebar menu gives you full control to jump, skip, or re-test.',
          steps: [
            {
              title: 'Follow the Guided Sequence',
              detail: 'Once an item passes automatically or you tap Passed / Failed, Giggle Check advances to the next test automatically.',
            },
            {
              title: 'Swipe Left/Right or Tap Top Arrows',
              detail: 'Swipe left or right on any inspection screen to move to the previous or next test item, or tap the left/right arrows (< / >) beside the top title bar.',
            },
            {
              title: 'Use the Top-Left Progress Menu',
              detail: 'Tap the top-left menu icon at any time to inspect Pass / Fail / Skipped / Pending status and jump directly to any item.',
            },
            {
              title: 'Retest, Skip & Record Remarks',
              detail: 'Tap "Retest" or "Skip" at the top-right whenever needed. Use the bottom "Enter remarks..." box for notes, or choose structured defect reasons when marking Failed.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. All 43 Inspection Items',
          title: 'Complete Inspection Checklist (43 Items)',
          lead: 'Giggle Check includes 43 built-in checks across 8 categories (all configurable in Settings → Inspection Items). Screenshots below are representative examples only:',
          referenceTitle: 'Complete Checklist by Category (43 Items)',
          references: [
            {
              label: 'Connectivity & Wireless (5)',
              detail: 'Wi-Fi, Bluetooth, SIM Reader, SIM Remove, and NFC Test (NFC / NDEF).',
            },
            {
              label: 'Display & Touch (3)',
              detail: 'LCD Color Cycle, Glass Condition (black screen), and Touchscreen (edge & diagonal targets).',
            },
            {
              label: 'Buttons, Haptics & Flash (6)',
              detail: 'Power Button, Volume Up, Volume Down, Action Button / Mute Switch, Vibration, and Flashlight.',
            },
            {
              label: 'Biometrics & Sensors (6)',
              detail: 'Face ID, Proximity Sensor, Accelerometer, Gyroscope, Screen Rotation, and Compass.',
            },
            {
              label: 'Audio Outputs & 3 Microphones (7)',
              detail: 'Speaker, Earpiece, Loudspeaker Quality, Earpiece Quality, Bottom Mic Quality, Rear Mic Quality, and Front Mic Quality.',
            },
            {
              label: 'Quad Cameras & Quality Review (8)',
              detail: 'Front Camera & Quality, Rear Camera & Quality, Ultra-Wide Camera & Quality, Telephoto Camera & Quality.',
            },
            {
              label: 'Video Recording (2)',
              detail: 'Front Video and Rear Video recording checks.',
            },
            {
              label: 'Cosmetics & Grading (6)',
              detail: 'Screen Appearance, Frame & Back Glass, Camera Lens, Ports & Controls, Battery Appearance, and Cosmetic Grade (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Saving & Exporting Reports',
          title: 'Local Storage & Report Export',
          lead: 'Every result is saved locally in real time so locking the screen or switching apps will not erase progress.',
          steps: [
            {
              title: 'Review the Summary',
              detail: 'When the checklist finishes, review the summary screen to make sure no required items remain Pending or Skipped.',
            },
            {
              title: 'Export the Inspection Report',
              detail: 'Tap Export to share or archive the inspection report via AirDrop, Files, or the iOS share sheet.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Offline-Ready & Local Privacy',
            body: 'Except for the Wi-Fi internet check, all diagnostics work offline and remain stored locally on the device until exported.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'For warehouse staff onboarding onto Android handheld scanners',
      title: 'Android Warehouse PDA Manual',
      intro: 'Built natively for industrial Android PDAs, Giggle PDA supports both hardware scan triggers and camera scanning across receiving, counting, transfers, packing, and grading.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. First Install & Sign-In',
          title: 'First-Time Installation & Sign-In',
          lead: 'Install the release package on a new PDA and sign in to access your warehouse workspace.',
          prerequisites: [
            'Android 8.0 (API 26) or higher connected to warehouse Wi-Fi.',
            'Your assigned operator account or a QR login ticket from an administrator.',
          ],
          steps: [
            {
              title: 'Install the Package',
              detail: 'Scan the Android QR code on this page. If a .zip file is downloaded, extract it in File Manager, tap giggle.apk, and allow "Install unknown apps" if prompted.',
            },
            {
              title: 'Sign In to the Workspace',
              detail: 'Sign in with your username/password or scan a PDA login QR ticket.',
              result: 'The home dashboard opens with your operator identity and warehouse context.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Scanning & Duplicate Alerts',
          title: 'Scanning Workflow & Audio Feedback',
          lead: 'Mastering hardware scan triggers and audio cues helps prevent missed or duplicate scans during high-speed floor work.',
          steps: [
            {
              title: 'Use the Hardware Scan Trigger (Recommended)',
              detail: 'Inside any task screen, press the PDA physical scan key directly — no need to tap into an input box first.',
            },
            {
              title: 'Fallback to Camera Scanning',
              detail: 'Tap the camera icon when scanning screen QR codes or damaged labels that a laser scanner cannot read.',
            },
            {
              title: 'Listen for Duplicate Alerts',
              detail: 'Valid scans emit a crisp confirmation beep; duplicate barcodes trigger a distinct alert tone and visual highlight.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Hardware scan key not responding?',
            body: 'Open the PDA system "Scanner Settings" app and confirm scanning is enabled with Broadcast output mode.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Core Warehouse Modules',
          title: 'Warehouse & Floor Modules Reference',
          lead: 'Choose the module matching your warehouse role from the home dashboard:',
          referenceTitle: 'Available Modules',
          references: [
            {
              label: 'IMEI Query / Stock Query / Pending Delivery',
              detail: 'Instantly inspect device location, grade, status, movement history, and pending outbound orders.',
            },
            {
              label: 'Inventory Count / Stock Transfer / Cross-Dock',
              detail: 'Select a bin location and scan continuously for cycle counts, transfers, or cross-docking.',
            },
            {
              label: 'Sales Reserve / Packing / Purchase Return',
              detail: 'Pick, reserve, and pack outbound sales orders or scan defective stock for supplier returns.',
            },
            {
              label: 'Quality Inspection / Grading / Repair / Printing',
              detail: 'Record QA checks, cosmetic grades, and repair actions on-device, and print IMEI labels on demand.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Drafts, Logs & Updates',
          title: 'Local Drafts, Logs & In-App Updates',
          lead: 'Built-in safeguards protect your work during Wi-Fi drops and simplify field support.',
          steps: [
            {
              title: 'Automatic Local Drafts',
              detail: 'Unsubmitted scan lists are saved locally as drafts so you can resume without losing progress after interruptions.',
            },
            {
              title: 'Copy Diagnostic Logs',
              detail: 'Open "Profile → Runtime Logs" to inspect or copy the latest 200 persisted logs when reporting an issue.',
            },
            {
              title: 'Verified In-App Updates',
              detail: 'When a new build is released, the app downloads, verifies SHA-256 and signature, and opens the Android installer automatically.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Desktop (No-Login)',
      badge: 'No-Login Mode · macOS / Win / Linux',
      audience: 'For first-time users operating Giggle Desktop without an enterprise account',
      title: 'Desktop User Manual (No-Login Mode)',
      intro: 'This manual covers the No-Login Tool Mode of Giggle Desktop — everything you need to read USB device info, activate/reset devices, and print local labels with zero account setup.',
      chapters: [
        {
          id: 'desktop-entry',
          navTitle: '1. Enter No-Login Mode & Scope',
          title: 'Launch & Enter No-Login Tool Mode',
          lead: 'On first launch, you can bypass the login form completely and open the standalone local tool window.',
          prerequisites: [
            'macOS: drag Giggle.app to Applications; Windows: run GiggleSetup.exe; Linux: extract ZIP and run ./giggle/giggle.',
            'Linux USB workflows require libimobiledevice and usbmuxd installed on the host.',
          ],
          steps: [
            {
              title: 'Click "Use Without Login"',
              detail: 'On the sign-in screen, skip username and server fields and click "Use Without Login".',
              result: 'The standalone tool window opens with all local utility modules ready.',
            },
          ],
          referenceTitle: 'What Is Included in No-Login Mode',
          references: [
            {
              label: 'Included Tools',
              detail: 'iDevice USB reader, Activation & Reset, Local Label Printing, Template Config, Settings, Logs, and More.',
            },
            {
              label: 'Not Used in No-Login Mode',
              detail: 'Does not query internal inventory, pull online print queues, call server product mapping, or generate internal product codes.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '2. USB Connection & iDevice',
          title: 'Connect USB Devices & Read Specs (iDevice)',
          lead: 'Plug in iOS devices to read hardware fields directly and match them against built-in model/color tables.',
          steps: [
            {
              title: 'Connect via Data Cable & Tap Trust',
              detail: 'Connect the iOS device using a data-capable USB cable. On first connection, tap "Trust This Computer" on the phone and enter its passcode.',
            },
            {
              title: 'Inspect Live Device Information',
              detail: 'Open the iDevice tab to view model, storage, color, serial number (SN), IMEI, and battery info.',
              result: 'Recognized models display friendly names from built-in tables; unknown models keep raw read values.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Device not showing up?',
            body: 'Verify the cable supports data (not charge-only), confirm Apple Mobile Device drivers on Windows or usbmuxd on Linux, and reconnect to re-prompt "Trust".',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '3. Activation & Reset',
          title: 'Run Device Activation & Reset',
          lead: 'Initialize or reset connected devices directly from the desktop station.',
          steps: [
            {
              title: 'Open Activation & Reset',
              detail: 'Select the connected device(s) and start activation or reset. Keep the USB cable connected until completion.',
              result: 'Progress updates live on screen and is recorded in local Logs.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Internet Requirement for Activation',
            body: 'While No-Login mode does not connect to internal servers, Apple device activation itself requires an active internet connection on the computer.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '4. Printer, Templates & Local Printing',
          title: 'Configure Thermal Printer & Print Labels Locally',
          lead: 'Complete two one-time setup steps — selecting your printer and template — then print directly from live USB device data.',
          steps: [
            {
              title: 'Step 1: Select Printer in Settings',
              detail: 'Open Settings, choose your installed thermal label printer, verify paper size, and save.',
            },
            {
              title: 'Step 2: Customize Fields in Template Config',
              detail: 'Open Template Config to choose which fields appear on your label (model, capacity, color, IMEI barcode, SN, etc.) and save.',
            },
            {
              title: 'Step 3: Preview & Print in Label Printing',
              detail: 'Open Label Printing, select a connected device, double-check the live preview, and click Print.',
              result: 'Your label prints immediately and the action is recorded in Logs.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Print 1 test label before batch runs',
            body: 'No-Login printing relies solely on direct device data and built-in tables (no internal product codes). Always check the preview and run 1 test label first.',
          },
        },
      ],
    },
  },
}
