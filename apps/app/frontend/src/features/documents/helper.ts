import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { getSemesterOfGradeLevel } from '@repo/api/library/entites/semester/helper/get-by-gradelevel.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { SemesterOutput } from '@repo/api/library/services/semesters/dto/output.js'

export const getSemesterDisplayName = ({
  gradeLevel,
  semester,
  educationTrack,
}: {
  semester?: SemesterOutput
  gradeLevel?: GradeLevel
  educationTrack?: EducationTrack
}) => {
  if (!semester) {
    return ''
  }

  if (!gradeLevel) {
    return semester.displayName
  }

  if (!educationTrack) {
    return semester.displayName
  }

  return getSemesterOfGradeLevel({
    educationTrack,
    gradeLevel,
    semester,
  }).displayName
}
