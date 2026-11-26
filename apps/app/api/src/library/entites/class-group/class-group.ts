import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { SchoolYearId } from '../semester/school-year-id.js'
import type { Semester } from '../semester/semester.js'
import type { ClassGroupSemesterConfig } from './class-group-semester-config.js'

export const ClassGroupIdSchema = NanoIdSchema.transform(
  (id) => id as ClassGroup['id']
)

export interface ClassGroup {
  id: Brand<string, 'classGroup'>
  schoolYearId: SchoolYearId
  gradeLevel: GradeLevel
  index: number
  semesterConfig: Record<Semester['id'], ClassGroupSemesterConfig>
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
