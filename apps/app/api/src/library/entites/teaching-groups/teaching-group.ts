import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { SchoolYearId } from '../semester/school-year-id.js'
import type { Subject } from '../subject/subject.js'

export const TeachingGroupIdSchema = NanoIdSchema.transform(
  (id) => id as TeachingGroup['id']
)

export interface TeachingGroup {
  id: Brand<string, 'teachingGroup'>
  subjectId: Subject['id']
  schoolYearId: SchoolYearId
  index: number
  gradeLevels: GradeLevel[]
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
