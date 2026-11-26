import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { StudentSemesterConfigSchema } from '#api/library/entites/student-semester/student-semester-config.js'

export const UpsertStudentSemesterInputSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  config: StudentSemesterConfigSchema.optional(),
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
})

export type UpsertStudentSemesterInput = z.infer<
  typeof UpsertStudentSemesterInputSchema
>
