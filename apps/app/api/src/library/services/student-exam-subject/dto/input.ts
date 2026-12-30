import { z } from 'zod'
import { StudentExamIdSchema } from '#api/library/entites/student-exam/student-exam.js'
import { StudentExamSubjectIdSchema } from '#api/library/entites/student-exam-subject/student-exam-subject.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'

export const StudentExamSubjectInputSchema = z.object({
  examId: StudentExamIdSchema,
  finalGrade: z.string(),
  id: StudentExamSubjectIdSchema,
  subjectId: SubjectIdSchema,
  yearlyGrade: z.string(),
})

export type StudentExamSubjectInput = z.infer<
  typeof StudentExamSubjectInputSchema
>
