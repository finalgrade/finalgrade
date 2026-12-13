import type { StoreContext } from '../context/stores.js'
import type { SchoolYearId } from '../entites/semester/school-year-id.js'
import type { Semester } from '../entites/semester/semester.js'
import { sortSemesters } from '../services/school-year/helper/sort-semesters.js'

export interface SemesterWithIndex extends Semester {
  index: number
}

export const getIndexedSemesters = async (
  ctx: StoreContext,
  opts?: Partial<{
    schoolYearIds: SchoolYearId[]
    semesterIds: Semester['id'][]
  }>
): Promise<SemesterWithIndex[]> => {
  const semesters = await ctx.semesters.getAll({
    schoolYearIds: opts?.schoolYearIds,
  })

  const semesterBySchoolYearMap = new Map<SchoolYearId, Semester[]>()

  for (const semester of semesters) {
    semesterBySchoolYearMap
      .getOrInsert(semester.schoolYearId, [])
      .push(semester)
  }

  const semestersWithIndex: SemesterWithIndex[] = []

  for (const [, semestersOfSchoolYear] of semesterBySchoolYearMap) {
    const sortedSemesters = semestersOfSchoolYear.toSorted(sortSemesters)

    sortedSemesters.forEach((semester, index) => {
      semestersWithIndex.push({
        ...semester,
        index,
      })
    })
  }

  if (opts?.semesterIds) {
    return semestersWithIndex.filter((semester) => {
      if (opts.semesterIds) {
        return opts.semesterIds.includes(semester.id)
      }
      return true
    })
  }

  return semestersWithIndex
}
