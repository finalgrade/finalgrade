import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { StudentSemesterIdSchema } from '#api/library/entites/student-semester/student-semester.js'
import { StudentSemesterConfigSchema } from '#api/library/entites/student-semester/student-semester-config.js'

export const GetStudentSemestersArgsSchema = z.object({
  classGroupIds: ClassGroupIdSchema.array().optional(),
  schoolYearIds: SchoolYearIdSchema.array(),
})

export type GetStudentSemestersArgs = z.infer<
  typeof GetStudentSemestersArgsSchema
>

export const StudentSemesterOutputSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  config: StudentSemesterConfigSchema,
  id: StudentSemesterIdSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
})

export type StudentSemesterOutput = z.infer<typeof StudentSemesterOutputSchema>
