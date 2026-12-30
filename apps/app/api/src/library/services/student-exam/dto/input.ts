import { z } from 'zod'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { GraduationTypeSchema } from '#api/library/entites/student-exam/graduation-type.js'
import { StudentExamIdSchema } from '#api/library/entites/student-exam/student-exam.js'

export const StudentExamInputSchema = z.object({
  attempt: z.number().int().positive(),
  graduationType: GraduationTypeSchema,
  id: StudentExamIdSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
})

export type StudentExamInput = z.infer<typeof StudentExamInputSchema>
