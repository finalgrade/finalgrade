import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { ClassGroupTeacherIdSchema } from '#api/library/entites/class-group-teacher/class-group-teacher.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'

export const GetClassGroupTeachersArgsSchema = z.object({
  schoolYearIds: SchoolYearIdSchema.array(),
})

export type GetClassGroupTeachersArgs = z.infer<
  typeof GetClassGroupTeachersArgsSchema
>

export const ClassGroupTeacherOutputSchema = z.object({
  classGroupId: ClassGroupIdSchema,
  id: ClassGroupTeacherIdSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  teacherId: TeacherIdSchema,
})

export type ClassGroupTeacherOutput = z.infer<
  typeof ClassGroupTeacherOutputSchema
>
