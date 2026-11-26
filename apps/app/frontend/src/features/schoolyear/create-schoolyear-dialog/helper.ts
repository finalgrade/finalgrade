import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { toIsoDateString } from '@repo/api/library/helper/schema.js'
import { createNanoId } from '@repo/utils'

export const createSchoolYearSemester = (
  schoolYearId: SchoolYearId
): Array<{
  id: Semester['id']
  startsAt: Semester['startsAt']
  endsAt: Semester['endsAt']
  dateOfReportIssue: Semester['dateOfReportIssue']
}> => {
  const firstSemesterStart = new Date(schoolYearId, 7, 1) // August 1st
  const firstSemesterEnd = new Date(schoolYearId + 1, 0, 31) // January 31st of the next year
  const secondSemesterStart = new Date(schoolYearId + 1, 1, 1) // February 1st of the next year
  const secondSemesterEnd = new Date(schoolYearId + 1, 6, 31) // July 31st of the next year

  return [
    {
      dateOfReportIssue: null,
      endsAt: toIsoDateString(firstSemesterEnd),
      id: createNanoId(),
      startsAt: toIsoDateString(firstSemesterStart),
    },
    {
      dateOfReportIssue: null,
      endsAt: toIsoDateString(secondSemesterEnd),
      id: createNanoId(),
      startsAt: toIsoDateString(secondSemesterStart),
    },
  ]
}
