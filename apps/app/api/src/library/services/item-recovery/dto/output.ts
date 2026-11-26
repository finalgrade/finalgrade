import { NameSchema } from '@repo/utils'
import z from 'zod'
import { CalculationSettingIdSchema } from '#api/library/entites/calculation-settings/calculation-settings.js'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'

const DeletedItemOutputSchema = z.object({
  deletedAt: z.iso.datetime(),
  description: z.string(),
  displayName: NameSchema,
})

export const ListRecoveryItemsOutputSchema = z.object({
  calculationSettings: DeletedItemOutputSchema.extend({
    id: CalculationSettingIdSchema,
  }).array(),
  classGroups: DeletedItemOutputSchema.extend({
    id: ClassGroupIdSchema,
  }).array(),

  curriculumItems: DeletedItemOutputSchema.extend({
    id: CurriculumItemIdSchema,
  }).array(),

  semesters: DeletedItemOutputSchema.extend({
    id: SemesterIdSchema,
  }).array(),

  students: DeletedItemOutputSchema.extend({
    id: StudentIdSchema,
  }).array(),

  teachers: DeletedItemOutputSchema.extend({
    id: TeacherIdSchema,
  }).array(),

  users: DeletedItemOutputSchema.extend({
    id: UserIdSchema,
  }).array(),
})

export type ListRecoveryItemsOutput = z.infer<
  typeof ListRecoveryItemsOutputSchema
>
