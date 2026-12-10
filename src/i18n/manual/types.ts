export type ManualTabKey = 'ios' | 'pda' | 'desktop'

export interface ManualStep {
  title: string
  detail: string
  result?: string
}

export interface ManualReferenceItem {
  label: string
  detail: string
}

export interface ManualCallout {
  tone: 'info' | 'warning'
  title: string
  body: string
}

export interface ManualDirectoryOsItem {
  os: 'macos' | 'windows' | 'linux'
  label: string
  path: string
  altPath?: string
  shortcut: string
  howToOpen: string
}

export interface ManualDirectoryGuide {
  title: string
  items: ManualDirectoryOsItem[]
  namingLabel: string
  namingDetail: string
}

export interface ManualSampleTable {
  title: string
  subtitle?: string
  fileName: string
  sheetName: string
  columns: string[]
  rows: string[][]
}

export interface ManualChapter {
  id: string
  parentId?: string
  navTitle: string
  title: string
  lead: string
  prerequisites?: string[]
  steps?: ManualStep[]
  referenceTitle?: string
  references?: ManualReferenceItem[]
  directoryGuide?: ManualDirectoryGuide
  sampleTable?: ManualSampleTable
  callout?: ManualCallout
}

export interface ManualProductBook {
  tabLabel: string
  badge: string
  audience: string
  title: string
  intro: string
  chapters: ManualChapter[]
}

export interface ManualTranslation {
  navLabel: string
  eyebrow: string
  title: string
  subtitle: string
  tocTitle: string
  prerequisitesTitle: string
  expectedResultLabel: string
  prevChapter: string
  nextChapter: string
  chapterPrefix: string
  books: Record<ManualTabKey, ManualProductBook>
}
