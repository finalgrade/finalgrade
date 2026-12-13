import z from 'zod'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { TemplateSemesterConfigSchema } from '#api/library/entites/template-semester/template-semester-config.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'

export const UpdateTemplateSemesterInputSchema = z.object({
  config: TemplateSemesterConfigSchema,
  semesterId: SemesterIdSchema,
  templateName: TemplateNameSchema,
})

export type UpdateTemplateSemesterInput = z.infer<
  typeof UpdateTemplateSemesterInputSchema
>
