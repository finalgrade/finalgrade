import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { User } from '../user/user.js'
import type { UploadContentType } from './content-type.js'

export const UploadIdSchema = NanoIdSchema.transform((id) => id as Upload['id'])

export interface Upload {
  id: Brand<string, 'UploadId'>
  userId: User['id'] | null
  originalName: string
  displayName: string
  mimeType: string
  extension: string
  sizeBytes: number
  SHA256Checksum: string
  filePath: string
  content: UploadContentType
  createdAt: Date
  updatedAt: Date
}
