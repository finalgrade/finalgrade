import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { CourseSettingsSchema } from '#api/library/entites/course-config/course-settings.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'

export const CourseConfigInputSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  schoolYearId: SchoolYearIdSchema,
  settings: CourseSettingsSchema,
  subjectId: SubjectIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
})

export type CourseConfigInput = z.infer<typeof CourseConfigInputSchema>
