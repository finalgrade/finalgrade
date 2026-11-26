import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'

type CreateSchoolYearSemesterInput = Pick<Semester, 'startsAt' | 'endsAt'>

export const createSchoolYearDisplayName = (
  schoolYearId: SchoolYearId,
  semesters: CreateSchoolYearSemesterInput[]
) => {
  if (semesters.length === 0) {
    if (!schoolYearId) {
      return 'unbekanntes Schuljahr'
    }

    return `Schuljahr ${schoolYearId} / ${schoolYearId + 1}`
  }

  const startYears = semesters.map((s) => new Date(s.startsAt).getFullYear())
  const endYears = semesters.map((s) => new Date(s.endsAt).getFullYear())

  const minStartYear = Math.min(...startYears)
  const maxEndYear = Math.max(...endYears)

  return `Schuljahr ${minStartYear} / ${maxEndYear}`
}

export const guessSchoolYearByDate = (
  date: Date
): {
  id: SchoolYearId
  startsAt: Date
  endsAt: Date
} => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1 // getMonth is zero-based

  let schoolYearStart: Date
  let schoolYearEnd: Date

  // assumes school year always starts at 01.08.
  if (month >= 8) {
    // Date is in the second half of the year, so the school year starts this year
    schoolYearStart = new Date(year, 7, 1) // August 1st
    schoolYearEnd = new Date(year + 1, 6, 31) // July 31st of the next year
  } else {
    // Date is in the first half of the year, so the school year started last year
    schoolYearStart = new Date(year - 1, 7, 1) // August 1st of the previous year
    schoolYearEnd = new Date(year, 6, 31) // July 31st of this year
  }

  return {
    endsAt: schoolYearEnd,
    id: schoolYearStart.getFullYear() as SchoolYearId,
    startsAt: schoolYearStart,
  }
}
