import type { Semester } from '#api/library/entites/semester/semester.js'

type CompareableSemester = Pick<Semester, 'startsAt'>

export const sortSemesters = (
  semesterA: CompareableSemester,
  semesterB: CompareableSemester
): number => {
  return (
    new Date(semesterA.startsAt).getTime() -
    new Date(semesterB.startsAt).getTime()
  )
}
