import z from 'zod'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'

export const UpdateTemplateInputSchema = z.object({
  isVisible: z.boolean(),
  name: TemplateNameSchema,
})

export type UpdateTemplateInput = z.infer<typeof UpdateTemplateInputSchema>
