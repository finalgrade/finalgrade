import z from 'zod'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { TemplateSemesterConfigSchema } from '#api/library/entites/template-semester/template-semester-config.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'

export const TemplateSemesterOutputSchema = z.object({
  config: TemplateSemesterConfigSchema,
  id: z.string(),
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  templateName: TemplateNameSchema,
})

export type TemplateSemesterOutput = z.infer<
  typeof TemplateSemesterOutputSchema
>
