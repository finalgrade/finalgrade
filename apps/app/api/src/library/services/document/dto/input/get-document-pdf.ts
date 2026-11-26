import z from 'zod'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'

export const GetDocumentPDFInputSchema = z.object({
  semesterId: SemesterIdSchema,
  studentIds: StudentIdSchema.array().max(1000),
  templateName: TemplateNameSchema,
})

export type GetDocumentPDFInput = z.infer<typeof GetDocumentPDFInputSchema>
