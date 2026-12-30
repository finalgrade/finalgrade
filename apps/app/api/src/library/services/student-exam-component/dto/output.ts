import { z } from 'zod'
import { StudentExamComponentIdSchema } from '#api/library/entites/student-exam-component/student-exam-component.js'
import { StudentExamComponentTypeSchema } from '#api/library/entites/student-exam-component/student-exam-component-type.js'
import { StudentExamSubjectIdSchema } from '#api/library/entites/student-exam-subject/student-exam-subject.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const ListStudentExamComponentArgsSchema = z.object({
  examSubjectIds: StudentExamSubjectIdSchema.array(),
})

export type ListStudentExamComponentArgs = z.infer<
  typeof ListStudentExamComponentArgsSchema
>

export const StudentExamComponentOutputSchema = z.object({
  createdAt: z.iso.datetime(),
  date: IsoDateSchema.nullable(),
  examSubjectId: StudentExamSubjectIdSchema,
  grade: z.string(),
  id: StudentExamComponentIdSchema,
  type: StudentExamComponentTypeSchema,
  updatedAt: z.iso.datetime(),
})

export type StudentExamComponentOutput = z.infer<
  typeof StudentExamComponentOutputSchema
>
