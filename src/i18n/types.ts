export type Locale = 'en' | 'fr' | 'es' | 'it' | 'zh-TW' | 'zh-CN' | 'ja'

export interface LocaleMeta {
  code: Locale
  label: string
  shortLabel: string
  htmlLang: string
}

export const LOCALES: LocaleMeta[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', htmlLang: 'en' },
  { code: 'zh-CN', label: '简体中文', shortLabel: '简中', htmlLang: 'zh-CN' },
  { code: 'zh-TW', label: '繁體中文', shortLabel: '繁中', htmlLang: 'zh-TW' },
  { code: 'ja', label: '日本語', shortLabel: 'JA', htmlLang: 'ja' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', htmlLang: 'fr' },
  { code: 'es', label: 'Español', shortLabel: 'ES', htmlLang: 'es' },
  { code: 'it', label: 'Italiano', shortLabel: 'IT', htmlLang: 'it' },
]

export interface HeroShowcaseSlide {
  id: 'activate-reset' | 'label-printing' | 'activate-print-label' | 'idevice-inspect'
  tab: string
  windowTitle: string
  caption: string
  alt: string
}

export interface Translations {
  meta: {
    pageTitle: string
  }
  nav: {
    desktop: string
    mobile: string
    capabilities: string
    guide: string
    home: string
    toggleTheme: string
    selectLanguage: string
  }
  hero: {
    liveRelease: string
    loadingRelease: string
    titleLine1: string
    titleHighlight: string
    subtitle: string
    recommendedFor: string
    downloadFor: string
    openAppStore: string
    allPlatforms: string
    updatedAt: string
    trustSigned: string
    trustSha256: string
    trustAutoUpdate: string
    showcasePrev: string
    showcaseNext: string
    showcasePause: string
    showcasePlay: string
    showcaseSlides: HeroShowcaseSlide[]
  }
  platforms: {
    macos_arm64: string
    macos_arm64_sub: string
    macos_x86_64: string
    macos_x86_64_sub: string
    win: string
    win_sub: string
    linux: string
    linux_sub: string
    android: string
    ios: string
  }
  desktop: {
    badge: string
    title: string
    subtitle: string
    primaryInstaller: string
    portableZip: string
    downloadInstaller: string
    downloadZip: string
    versionLabel: string
    buildTimeLabel: string
    sha256Label: string
    copySha256: string
    copied: string
    macChipTip: string
    linuxTip: string
    unavailable: string
    manifestError: string
    retry: string
    features: [string, string, string]
  }
  android: {
    badge: string
    title: string
    subtitle: string
    requirement: string
    downloadZip: string
    downloadApk: string
    scanQr: string
    scanHint: string
    zipNote: string
    wechatWarning: string
    manifestError: string
    retry: string
  }
  ios: {
    badge: string
    title: string
    subtitle: string
    requirement: string
    downloadOnAppStore: string
    storefrontLabel: string
    scanQr: string
    scanHint: string
    cnNoticeTitle: string
    cnNoticeBody: string
    desktopPairNote: string
  }
  capabilities: {
    eyebrow: string
    title: string
    subtitle: string
    items: Array<{
      title: string
      description: string
      tag: string
    }>
  }
  guide: {
    eyebrow: string
    title: string
    subtitle: string
    items: Array<{
      question: string
      answer: string
    }>
  }
  footer: {
    tagline: string
    copyright: string
  }
}
