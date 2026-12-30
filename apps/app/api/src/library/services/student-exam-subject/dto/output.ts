import { z } from 'zod'
import { StudentExamIdSchema } from '#api/library/entites/student-exam/student-exam.js'
import { StudentExamSubjectIdSchema } from '#api/library/entites/student-exam-subject/student-exam-subject.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'

export const ListStudentExamSubjectArgsSchema = z.object({
  examIds: StudentExamIdSchema.array(),
  subjectIds: SubjectIdSchema.array().optional(),
})

export type ListStudentExamSubjectArgs = z.infer<
  typeof ListStudentExamSubjectArgsSchema
>

export const StudentExamSubjectOutputSchema = z.object({
  createdAt: z.iso.datetime(),
  examId: StudentExamIdSchema,
  finalGrade: z.string(),
  id: StudentExamSubjectIdSchema,
  subjectId: SubjectIdSchema,
  updatedAt: z.iso.datetime(),
  yearlyGrade: z.string(),
})

export type StudentExamSubjectOutput = z.infer<
  typeof StudentExamSubjectOutputSchema
>
