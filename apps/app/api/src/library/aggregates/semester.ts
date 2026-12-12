import { ensureArray } from '@repo/utils'
import type { StoreContext } from '../context/stores.js'
import type { SchoolYearId } from '../entites/semester/school-year-id.js'
import type { Semester } from '../entites/semester/semester.js'
import { sortSemesters } from '../services/school-year/helper/sort-semesters.js'

export class SemesterAggregate {
  private semester: Semester

  public index: number

  public constructor(inputs: {
    semester: Semester
    semesterIndex: number
  }) {
    this.semester = inputs.semester
    this.index = inputs.semesterIndex
  }

  public get id(): Semester['id'] {
    return this.semester.id
  }

  public get raw(): Semester {
    return this.semester
  }

  public static async getBySchoolYearId(
    ctx: StoreContext,
    schoolYearId: SchoolYearId | SchoolYearId[]
  ): Promise<SemesterAggregate[]> {
    const semesters = await ctx.semesters.getAll({
      schoolYearIds: ensureArray(schoolYearId),
    })

    return semesters.sort(sortSemesters).map((sem, index) => {
      return new SemesterAggregate({
        semester: sem,
        semesterIndex: index,
      })
    })
  }

  public static async getAll(ctx: StoreContext): Promise<SemesterAggregate[]> {
    const semesters = await ctx.semesters.getAll()

    return semesters.sort(sortSemesters).map((sem, index) => {
      return new SemesterAggregate({
        semester: sem,
        semesterIndex: index,
      })
    })
  }

  public static async getBySemesterIds(
    ctx: StoreContext,
    semesterIds: Semester['id'][]
  ): Promise<SemesterAggregate[]> {
    const semesters = await ctx.semesters.getAll()

    return semesterIds.map((semesterId) => {
      const sem = semesters.find((s) => s.id === semesterId)

      if (!sem) {
        throw new Error(`Semester with id ${semesterId} not found`)
      }

      const semesterOfSameSchoolYear = semesters
        .filter((s) => s.schoolYearId === sem.schoolYearId)
        .toSorted(sortSemesters)

      const index = semesterOfSameSchoolYear.findIndex((s) => s.id === sem.id)

      return new SemesterAggregate({
        semester: sem,
        semesterIndex: index,
      })
    })
  }
}
