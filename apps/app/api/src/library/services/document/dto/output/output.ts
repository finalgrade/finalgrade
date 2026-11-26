import z from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { DocumentDataSchema } from '#api/library/entites/document-data/document-data.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'

export const StudentDocumentDataOutputSchema = z.object({
  classGroupId: ClassGroupIdSchema,
  documentData: DocumentDataSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
  templateName: TemplateNameSchema,
})

export type StudentDocumentDataOutput = z.infer<
  typeof StudentDocumentDataOutputSchema
>
