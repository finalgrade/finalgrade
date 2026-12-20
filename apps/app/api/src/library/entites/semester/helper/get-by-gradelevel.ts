import { getByKey } from '@repo/utils'
import type { GradeLevel } from '../../gradelevel/gradelevel.js'
import type { EducationTrack } from '../../settings/education-tracks.js'
import type { Semester } from '../semester.js'

export type MinimalSemester = Pick<
  Semester,
  | 'id'
  | 'gradeLevelConfigByTrack'
  | 'displayName'
  | 'startsAt'
  | 'endsAt'
  | 'dateOfReportIssue'
>

export const getSemesterOfGradeLevel = <T extends MinimalSemester>({
  semester,
  gradeLevel,
  educationTrack,
}: {
  semester: T
  gradeLevel: GradeLevel
  educationTrack: EducationTrack
}): T => {
  const educationTrackConfig = getByKey(
    semester.gradeLevelConfigByTrack,
    educationTrack
  )

  const gradeLevelConfig = getByKey(educationTrackConfig, gradeLevel)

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
