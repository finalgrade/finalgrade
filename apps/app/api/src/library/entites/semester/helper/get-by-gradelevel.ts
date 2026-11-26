import { getByKey } from '@repo/utils'
import type { GradeLevel } from '../../gradelevel/gradelevel.js'
import type { Semester } from '../semester.js'

export type MinimalSemester = Pick<
  Semester,
  | 'id'
  | 'gradeLevelConfig'
  | 'displayName'
  | 'startsAt'
  | 'endsAt'
  | 'dateOfReportIssue'
>

export const getSemesterOfGradeLevel = <T extends MinimalSemester>(
  semester: T,
  gradeLevel: GradeLevel
): T => {
  const gradeLevelConfig = getByKey(semester.gradeLevelConfig, gradeLevel)

  const startsAt = gradeLevelConfig?.overrides.startsAt
    ? gradeLevelConfig.overrides.startsAt
    : semester.startsAt
  const endsAt = gradeLevelConfig?.overrides.endsAt
    ? gradeLevelConfig.overrides.endsAt
    : semester.endsAt

  const dateOfReportIssue = gradeLevelConfig?.overrides.dateOfReportIssue
    ? gradeLevelConfig.overrides.dateOfReportIssue
    : semester.dateOfReportIssue

  return {
    ...semester,
    dateOfReportIssue,
    displayName:
      gradeLevelConfig?.overrides.displayName ?? semester.displayName,
    endsAt,
    startsAt,
  }
}
