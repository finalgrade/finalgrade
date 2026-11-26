import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { IsoDate } from '#api/library/helper/schema.js'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { SchoolYearId } from './school-year-id.js'
import type { SemesterGradeLevelConfig } from './semester-config.js'

export const SemesterIdSchema = NanoIdSchema.transform(
  (id) => id as Semester['id']
)

export interface Semester {
  id: Brand<string, 'semester'>
  schoolYearId: SchoolYearId
  displayName: string
  startsAt: IsoDate
  endsAt: IsoDate
  dateOfReportIssue: IsoDate | null
  gradeLevelConfig: Record<GradeLevel, SemesterGradeLevelConfig>
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
