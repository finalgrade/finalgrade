import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { DocumentTextSchema } from '#api/library/entites/text-template/document-text.js'
import {
  TextTemplateIdSchema,
  TextTemplateTypeSchema,
} from '#api/library/entites/text-template/text-template.js'

export const TextTemplateOutputSchema = z.object({
  delimiter: z.string(),
  description: z.string().nullable(),
  displayName: NameSchema,
  gradeLevels: GradeLevelSchema.array(),
  id: TextTemplateIdSchema,
  multiSelect: z.boolean(),
  type: TextTemplateTypeSchema,
  variants: z.array(
    z.object({
      content: DocumentTextSchema,
      displayName: NameSchema,
      id: z.string(),
    })
  ),
})

export type TextTemplateOutput = z.infer<typeof TextTemplateOutputSchema>
