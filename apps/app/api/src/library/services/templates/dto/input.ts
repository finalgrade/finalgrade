import z from 'zod'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { TemplateConfigSchema } from '#api/library/entites/templates/template-config.js'

export const UpdateTemplateInputSchema = z.object({
  config: TemplateConfigSchema,
  name: TemplateNameSchema,
})

export type UpdateTemplateInput = z.infer<typeof UpdateTemplateInputSchema>
