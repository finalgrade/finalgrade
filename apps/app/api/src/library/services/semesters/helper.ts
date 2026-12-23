import type { Semester } from '#api/library/entites/semester/semester.js'
import { sortSemesters } from '../school-year/helper/sort-semesters.js'

export const getCurrentSemester = <
  T extends Pick<Semester, 'id' | 'schoolYearId' | 'startsAt' | 'endsAt'>,
>(
  semesters: Array<T>,
  date: Date
): T | null => {
  const currentSemester = semesters.toSorted(sortSemesters).find((semester) => {
    return (
      date >= new Date(semester.startsAt) && date <= new Date(semester.endsAt)
    )
  })

  return currentSemester || null
}
