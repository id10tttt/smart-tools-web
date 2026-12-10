import type { Locale } from '../types'
import { enManual } from './en'
import { esManual } from './es'
import { frManual } from './fr'
import { itManual } from './it'
import { jaManual } from './ja'
import type { ManualTranslation } from './types'
import { zhCNManual } from './zhCN'
import { zhTWManual } from './zhTW'

export type {
  ManualCallout,
  ManualChapter,
  ManualProductBook,
  ManualReferenceItem,
  ManualStep,
  ManualTabKey,
  ManualTranslation,
} from './types'

export {
  CHAPTER_SCREENSHOTS,
  SCREENSHOT_UI_LABELS,
  resolveChapterCapture,
  resolveChapterScreenshotSrc,
} from './screenshots'
export type { ChapterScreenshot, ScreenshotFrame } from './screenshots'

export const manualTranslations: Record<Locale, ManualTranslation> = {
  en: enManual,
  'zh-CN': zhCNManual,
  'zh-TW': zhTWManual,
  ja: jaManual,
  fr: frManual,
  es: esManual,
  it: itManual,
}
