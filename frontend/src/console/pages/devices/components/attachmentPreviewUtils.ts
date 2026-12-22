import type { DeviceAttachment } from '../../../api/types'

export type AttachmentMediaKind = 'image' | 'video' | 'audio' | 'pdf' | 'other'

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp|svg|avif|heic|heif)$/i
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogg)$/i
const AUDIO_EXT = /\.(mp3|wav|m4a|aac|flac|oga)$/i
const PDF_EXT = /\.pdf$/i

export function getAttachmentMediaKind(att: Pick<DeviceAttachment, 'content_type' | 'filename'>): AttachmentMediaKind {
  const mime = (att.content_type || '').toLowerCase()
  const name = att.filename || ''

  if (mime.startsWith('image/') || IMAGE_EXT.test(name)) return 'image'
  if (mime.startsWith('video/') || VIDEO_EXT.test(name)) return 'video'
  if (mime.startsWith('audio/') || AUDIO_EXT.test(name)) return 'audio'
  if (mime === 'application/pdf' || PDF_EXT.test(name)) return 'pdf'
  return 'other'
}
