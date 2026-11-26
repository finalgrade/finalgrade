import { NameSchema } from '@repo/utils'
import z from 'zod'
import { UploadContentTypeSchema } from '#api/library/entites/uploads/content-type.js'
import { UploadIdSchema } from '#api/library/entites/uploads/upload.js'

export const UploadOutputSchema = z.object({
  content: UploadContentTypeSchema,
  createdAt: z.iso.datetime(),
  displayName: NameSchema,
  extension: z.string(),
  id: UploadIdSchema,
  mimeType: z.string(),
  sizeBytes: z.number(),
  updatedAt: z.iso.datetime(),
  userId: z.string().nullable(),
})

export type UploadOutput = z.infer<typeof UploadOutputSchema>
