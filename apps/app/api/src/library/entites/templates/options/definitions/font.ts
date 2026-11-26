import { RegisteredFontIdSchema } from '@repo/template-fonts'
import { NameSchema } from '@repo/utils'
import z from 'zod'

export const FontOptionTypeSchema = z.object({
  defaultValue: RegisteredFontIdSchema,
  displayName: NameSchema,
  fontVarName: NameSchema.optional(),
  type: z.literal('font'),
})
