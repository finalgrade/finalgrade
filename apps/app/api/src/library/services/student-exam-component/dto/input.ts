import { z } from 'zod'
import { StudentExamComponentIdSchema } from '#api/library/entites/student-exam-component/student-exam-component.js'
import { StudentExamComponentTypeSchema } from '#api/library/entites/student-exam-component/student-exam-component-type.js'
import { StudentExamSubjectIdSchema } from '#api/library/entites/student-exam-subject/student-exam-subject.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const StudentExamComponentInputSchema = z.object({
  date: IsoDateSchema.nullable(),
  examSubjectId: StudentExamSubjectIdSchema,
  grade: z.string(),
  id: StudentExamComponentIdSchema,
  type: StudentExamComponentTypeSchema,
})

export type StudentExamComponentInput = z.infer<
  typeof StudentExamComponentInputSchema
>
