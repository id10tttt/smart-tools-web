import type { DeviceAttachment } from '../../../api/types'

export type AttachmentMediaKind = 'image' | 'video' | 'audio' | 'pdf' | 'other'

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp|svg|avif|heic|heif)$/i
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogg)$/i
const AUDIO_EXT = /\.(mp3|wav|m4a|aac|flac|oga)$/i
const PDF_EXT = /\.pdf$/i

export const HIGHLIGHT_GIF_CATEGORY = 'inspection_highlight_gif'

export interface HighlightGifMeta {
  durationSec: number | null
  frameCount: number | null
  maskedFaces: number | null
  completedSteps: number | null
}

export function isHighlightGifAttachment(att: Pick<DeviceAttachment, 'category'>): boolean {
  return att.category === HIGHLIGHT_GIF_CATEGORY
}

export function getHighlightGifMeta(att: Pick<DeviceAttachment, 'metadata'>): HighlightGifMeta {
  const meta = att.metadata ?? {}
  const durationMs = typeof meta.duration_ms === 'number' && Number.isFinite(meta.duration_ms) ? meta.duration_ms : null
  const frameCount = typeof meta.frame_count === 'number' && Number.isFinite(meta.frame_count) ? meta.frame_count : null
  const maskedFaces = typeof meta.masked_faces === 'number' && Number.isFinite(meta.masked_faces) ? meta.masked_faces : null
  const completedSteps =
    typeof meta.completed_steps === 'number' && Number.isFinite(meta.completed_steps) ? meta.completed_steps : null
  return {
    durationSec: durationMs !== null ? Math.round((durationMs / 1000) * 10) / 10 : null,
    frameCount,
    maskedFaces,
    completedSteps,
  }
}

export function getAttachmentMediaKind(att: Pick<DeviceAttachment, 'content_type' | 'filename'>): AttachmentMediaKind {
  const mime = (att.content_type || '').toLowerCase()
  const name = att.filename || ''

  if (mime.startsWith('image/') || IMAGE_EXT.test(name)) return 'image'
  if (mime.startsWith('video/') || VIDEO_EXT.test(name)) return 'video'
  if (mime.startsWith('audio/') || AUDIO_EXT.test(name)) return 'audio'
  if (mime === 'application/pdf' || PDF_EXT.test(name)) return 'pdf'
  return 'other'
}
