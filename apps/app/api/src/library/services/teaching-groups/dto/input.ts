import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'

export const UpsertTeachingGroupInputSchema = z.object({
  gradeLevels: GradeLevelSchema.array(),
  id: TeachingGroupIdSchema,
  index: z.number(),
  schoolYearId: SchoolYearIdSchema,
  subjectId: SubjectIdSchema,
})

export type UpsertTeachingGroupInput = z.infer<
  typeof UpsertTeachingGroupInputSchema
>
