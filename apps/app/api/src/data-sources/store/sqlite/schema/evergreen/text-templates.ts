import { NameSchema, VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import type { DocumentText } from '#api/library/entites/text-template/document-text.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const TextTemplateDataSchema = new VersionedSchema(
  'v1',
  z.object({
    delimiter: z.string(),
    description: z.string(),
    gradeLevels: GradeLevelSchema.array(),
    multiSelect: z.boolean(),
    type: z.enum(['student', 'performance', 'document']),
    variants: z.array(
      z.object({
        content: z.string().transform((content) => content as DocumentText),
        displayName: NameSchema,
        id: z.string(),
      })
    ),
  })
)

export type TextTemplateData = z.infer<typeof TextTemplateDataSchema.currentSchema>

export type SqliteTextTemplate = SqliteDB['text_templates']
