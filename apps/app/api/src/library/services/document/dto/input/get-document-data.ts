import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'

export const GetDocumentValuesInputSchema = z.object({
  documentTemplateName: TemplateNameSchema,
  semesterId: SemesterIdSchema,
  userId: UserIdSchema,
})

export type GetDocumentValuesInput = z.infer<
  typeof GetDocumentValuesInputSchema
>

export const GetStudentDocumentDataOutputSchemaArgsSchema = z.object({
  classGroupId: ClassGroupIdSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  templateName: TemplateNameSchema,
})

export type GetStudentDocumentDataOutputSchemaArgs = z.infer<
  typeof GetStudentDocumentDataOutputSchemaArgsSchema
>
