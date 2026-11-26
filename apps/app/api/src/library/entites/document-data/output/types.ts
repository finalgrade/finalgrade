import { z } from 'zod'
import type { DocumentDataV1 } from '../../../contracts/document-data/v1/document-data-schema.js'
import { CurriculumItemIdSchema } from '../../curriculum-item/curriculum-item.js'
import { SubjectIdSchema } from '../../subject/subject.js'
import { UploadContentTypeSchema } from '../../uploads/content-type.js'
import { UploadIdSchema } from '../../uploads/upload.js'

export const DocumentDataVersionLiteralSchema = z.literal('v1')

export type DocumentDataVersionLiteral = z.infer<
  typeof DocumentDataVersionLiteralSchema
>

export type DocumentDataOfAnyVersion = DocumentDataV1

export const MinimalUploadSchmema = z.object({
  content: UploadContentTypeSchema,
  id: UploadIdSchema,
  mimeType: z.string(),
})

export type MinimalUpload = z.infer<typeof MinimalUploadSchmema>

export const DocumentDataVersionOptions = z.object({
  origin: z.string(),
  subjects: z
    .object({
      curriculumItemId: CurriculumItemIdSchema,
      id: SubjectIdSchema,
    })
    .array(),
  uploads: MinimalUploadSchmema.array(),
  version: DocumentDataVersionLiteralSchema,
})

export type DocumentDataVersionOptions = z.infer<
  typeof DocumentDataVersionOptions
>
