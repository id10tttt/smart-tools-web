import type { Locale } from '../types'
import { enManual } from './en'
import { esManual } from './es'
import { frManual } from './fr'
import { IOS_SUB_CHAPTER_SCREENSHOTS, getIosSubChapters } from './iosSubChapters'
import { itManual } from './it'
import { jaManual } from './ja'
import {
  CHAPTER_SCREENSHOTS as BASE_CHAPTER_SCREENSHOTS,
  SCREENSHOT_UI_LABELS,
  resolveChapterCapture,
  resolveChapterScreenshotSrc,
  type ChapterScreenshot,
  type ScreenshotFrame,
} from './screenshots'
import type { ManualChapter, ManualTranslation } from './types'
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
  SCREENSHOT_UI_LABELS,
  resolveChapterCapture,
  resolveChapterScreenshotSrc,
}
export type { ChapterScreenshot, ScreenshotFrame }

export const CHAPTER_SCREENSHOTS: Record<string, ChapterScreenshot[]> = {
  ...BASE_CHAPTER_SCREENSHOTS,
  ...IOS_SUB_CHAPTER_SCREENSHOTS,
}

function withIosSubChapters(manual: ManualTranslation, locale: Locale): ManualTranslation {
  const subs = getIosSubChapters(locale)
  const expandedChapters: ManualChapter[] = []
  for (const ch of manual.books.ios.chapters) {
    expandedChapters.push(ch)
    if (ch.id === 'ios-tests') {
      expandedChapters.push(...subs.tests)
    } else if (ch.id === 'ios-appearance') {
      expandedChapters.push(...subs.appearance)
    }
  }
  return {
    ...manual,
    books: {
      ...manual.books,
      ios: {
        ...manual.books.ios,
        chapters: expandedChapters,
      },
    },
  }
}

export const manualTranslations: Record<Locale, ManualTranslation> = {
  en: withIosSubChapters(enManual, 'en'),
  'zh-CN': withIosSubChapters(zhCNManual, 'zh-CN'),
  'zh-TW': withIosSubChapters(zhTWManual, 'zh-TW'),
  ja: withIosSubChapters(jaManual, 'ja'),
  fr: withIosSubChapters(frManual, 'fr'),
  es: withIosSubChapters(esManual, 'es'),
  it: withIosSubChapters(itManual, 'it'),
}
