import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SemesterOutput } from '@repo/api/library/services/semesters/dto/output.js'
import { getByKey } from '@repo/utils'

export const getSemesterDisplayName = (
  semester?: SemesterOutput,
  gradeLevel?: GradeLevel
) => {
  if (!semester) {
    return ''
  }

  if (!gradeLevel) {
    return semester.displayName
  }

  return (
    getByKey(semester.gradeLevelConfig, gradeLevel)?.overrides.displayName ||
    semester.displayName
  )
}
