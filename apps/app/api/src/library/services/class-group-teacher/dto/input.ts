import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { ClassGroupTeacherIdSchema } from '#api/library/entites/class-group-teacher/class-group-teacher.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'

export const UpsertClassGroupTeacherInputSchema = z.object({
  classGroupId: ClassGroupIdSchema,
  id: ClassGroupTeacherIdSchema,
  semesterId: SemesterIdSchema,
  teacherId: TeacherIdSchema,
})

export type UpsertClassGroupTeacherInput = z.infer<
  typeof UpsertClassGroupTeacherInputSchema
>
