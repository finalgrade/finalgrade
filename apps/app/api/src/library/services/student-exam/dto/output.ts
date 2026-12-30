import { z } from 'zod'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { GraduationTypeSchema } from '#api/library/entites/student-exam/graduation-type.js'
import { StudentExamIdSchema } from '#api/library/entites/student-exam/student-exam.js'

export const ListStudentExamArgsSchema = z.object({
  schoolYearIds: SchoolYearIdSchema.array(),
  studentIds: StudentIdSchema.array(),
})

export type ListStudentExamArgs = z.infer<typeof ListStudentExamArgsSchema>

export const StudentExamOutputSchema = z.object({
  attempt: z.number().int().positive(),
  createdAt: z.iso.datetime(),
  graduationType: GraduationTypeSchema,
  id: StudentExamIdSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
  updatedAt: z.iso.datetime(),
})

export type StudentExamOutput = z.infer<typeof StudentExamOutputSchema>
