import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { IsoDate } from '#api/library/helper/schema.js'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { EducationTrack } from '../settings/education-tracks.js'
import type { SchoolYearId } from './school-year-id.js'
import type { SemesterGradeLevelConfig } from './semester-config.js'
import type { SemesterSettings } from './semester-settings.js'

export const SemesterIdSchema = NanoIdSchema.transform(
  (id) => id as Semester['id']
)

export interface Semester {
  id: Brand<string, 'semester'>
  schoolYearId: SchoolYearId
  settings: SemesterSettings
  displayName: string
  startsAt: IsoDate
  endsAt: IsoDate
  dateOfReportIssue: IsoDate | null
  gradeLevelConfigByTrack: Partial<
    Record<EducationTrack, Record<GradeLevel, SemesterGradeLevelConfig>>
  >
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
