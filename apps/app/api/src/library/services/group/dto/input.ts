import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { ClassGroupSemesterConfigSchema } from '#api/library/entites/class-group/class-group-semester-config.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'

export const UpsertClassGroupInputSchema = z.object({
  gradeLevel: GradeLevelSchema,
  id: ClassGroupIdSchema,
  index: z.number(),
  schoolYearId: SchoolYearIdSchema,
  semesterConfig: z.record(SemesterIdSchema, ClassGroupSemesterConfigSchema),
})

export type UpsertClassGroupInput = z.infer<typeof UpsertClassGroupInputSchema>
