import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'

export const ClassGroupReportListOutputSchema = z.object({
  currentSemesterId: SemesterIdSchema,
  displayName: NameSchema,
  firstStudentId: StudentIdSchema,
  gradeLevel: GradeLevelSchema,
  id: ClassGroupIdSchema,
  index: z.number(),
  studentsCount: z.number(),
})

export type ClassGroupReportListOutput = z.infer<
  typeof ClassGroupReportListOutputSchema
>
