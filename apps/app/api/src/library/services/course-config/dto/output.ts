import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { CourseSettingsSchema } from '#api/library/entites/course-config/course-settings.js'
import { CourseConfigIdSchema } from '#api/library/entites/course-config/group-config-id.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'

export const ListCourseConfigArgsSchema = z.object({
  schoolYearIds: SchoolYearIdSchema.array(),
})

export type ListCourseConfigArgs = z.infer<typeof ListCourseConfigArgsSchema>

export const CourseConfigOutputSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  id: CourseConfigIdSchema,
  schoolYearId: SchoolYearIdSchema,
  settings: CourseSettingsSchema,
  subjectId: SubjectIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
  updatedAt: z.iso.datetime(),
})

export type CourseConfigOutput = z.infer<typeof CourseConfigOutputSchema>
