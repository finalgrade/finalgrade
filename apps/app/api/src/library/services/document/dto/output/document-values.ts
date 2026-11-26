import { z } from 'zod'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'

const TextFieldValue = z.object({
  type: z.literal('text'),
  value: z.string(),
})

const ImageFieldValue = z.object({
  type: z.literal('image'),
  value: z.string(),
})

export const FieldValueSchema = TextFieldValue.or(ImageFieldValue)
export type FieldValue = z.infer<typeof FieldValueSchema>

export const DocumentValuesOutputSchema = z.object({
  documentTemplateName: TemplateNameSchema,
  userId: UserIdSchema,
  values: z.record(z.string(), FieldValueSchema),
})

export type DocumentValuesOutput = z.infer<typeof DocumentValuesOutputSchema>
