import { ensureArray } from '@repo/utils'
import type { StoreContext } from '../context/stores.js'
import type { SchoolYearId } from '../entites/semester/school-year-id.js'
import type { Semester } from '../entites/semester/semester.js'
import { sortSemesters } from '../services/school-year/helper/sort-semesters.js'

export class SemesterAggregate {
  private semester: Semester

  public constructor(inputs: {
    semester: Semester
  }) {
    this.semester = inputs.semester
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

    return semesters.sort(sortSemesters).map((sem) => {
      return new SemesterAggregate({
        semester: sem,
      })
    })
  }

  public static async getAll(ctx: StoreContext): Promise<SemesterAggregate[]> {
    const semesters = await ctx.semesters.getAll()

    return semesters.sort(sortSemesters).map((sem) => {
      return new SemesterAggregate({
        semester: sem,
      })
    })
  }

  public static async getBySemesterIds(
    ctx: StoreContext,
    semesterIds: Semester['id'][]
  ): Promise<SemesterAggregate[]> {
    const semesters = await ctx.semesters.getAll({
      ids: semesterIds,
    })

    return semesters.sort(sortSemesters).map((sem) => {
      return new SemesterAggregate({
        semester: sem,
      })
    })
  }
}
