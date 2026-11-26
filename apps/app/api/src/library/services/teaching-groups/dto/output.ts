import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'

export const TeachingGroupOutputSchema = z.object({
  createdAt: z.iso.datetime(),
  gradeLevels: GradeLevelSchema.array(),
  id: TeachingGroupIdSchema,
  index: z.number(),
  schoolYearId: SchoolYearIdSchema,
  subjectId: SubjectIdSchema,
  updatedAt: z.iso.datetime(),
})

export type TeachingGroupOutput = z.infer<typeof TeachingGroupOutputSchema>
