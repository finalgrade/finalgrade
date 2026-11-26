import z from 'zod'
import { CalculationSettingIdSchema } from '#api/library/entites/calculation-settings/calculation-settings.js'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'

export const ItemRecoveryInputSchema = z.object({
  calculationSettingIds: CalculationSettingIdSchema.array(),
  classGroupIds: ClassGroupIdSchema.array(),
  curriculumItemIds: CurriculumItemIdSchema.array(),
  semesterIds: SemesterIdSchema.array(),
  studentIds: StudentIdSchema.array(),
  teacherIds: TeacherIdSchema.array(),
  userIds: UserIdSchema.array(),
})

export type ItemRecoveryInput = z.infer<typeof ItemRecoveryInputSchema>
