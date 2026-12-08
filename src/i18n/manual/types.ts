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

export interface ManualChapter {
  id: string
  navTitle: string
  title: string
  lead: string
  prerequisites?: string[]
  steps?: ManualStep[]
  referenceTitle?: string
  references?: ManualReferenceItem[]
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
