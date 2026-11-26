import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { ClassGroupSemesterConfigSchema } from '#api/library/entites/class-group/class-group-semester-config.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'

export const ListClassGroupArgsSchema = z.object({
  schoolYearIds: SchoolYearIdSchema.array(),
})

export type ListClassGroupArgs = z.infer<typeof ListClassGroupArgsSchema>

export const ClassGroupOutputSchema = z.object({
  createdAt: z.iso.datetime(),
  gradeLevel: GradeLevelSchema,
  id: ClassGroupIdSchema,
  index: z.number(),
  schoolYearId: SchoolYearIdSchema,
  semesterConfig: z.record(SemesterIdSchema, ClassGroupSemesterConfigSchema),
  updatedAt: z.iso.datetime(),
})

export type ClassGroupOutput = z.infer<typeof ClassGroupOutputSchema>
