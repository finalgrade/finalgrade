import { getIndexedSemesters } from '#api/library/aggregates/semester.js'
import { cleanSemester } from '#api/library/cleaner/semester.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import { Service } from '../service.js'
import type { UpsertSemesterInput } from './dto/input.js'
import type { SemesterOutput } from './dto/output.js'

export class SemesterService extends Service {
  public async list(): Promise<SemesterOutput[]> {
    const allSemesters = await getIndexedSemesters(this.ctx.store)

    return allSemesters.map((semester) => ({
      dateOfReportIssue: semester.dateOfReportIssue || null,
      displayName: semester.displayName,
      endsAt: semester.endsAt,
      gradeLevelConfigByTrack: semester.gradeLevelConfigByTrack,
      id: semester.id,
      index: semester.index,
      schoolYearId: semester.schoolYearId,
      startsAt: semester.startsAt,
    }))
  }

  public async upsert(input: UpsertSemesterInput[]): Promise<Semester['id'][]> {
    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: input.map((semester) => semester.schoolYearId),
    })

    const settings = await this.ctx.store.settings.get()

    const upsertedSemesters = await this.ctx.store.semesters.upsert(
      input
        .sort((a, b) => a.displayName.localeCompare(b.displayName))
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
        .map((semester) => {
          const existingSemester = semesters.find((s) => s.id === semester.id)

          return cleanSemester(
            {
              createdAt: existingSemester?.createdAt ?? new Date(),
              dateOfReportIssue: semester.dateOfReportIssue,
              deletedAt: null,
              displayName: semester.displayName,
              endsAt: semester.endsAt,
              gradeLevelConfigByTrack: semester.gradeLevelConfigByTrack,
              id: semester.id,
              schoolYearId:
                existingSemester?.schoolYearId ?? semester.schoolYearId,
              startsAt: semester.startsAt,
              updatedAt: new Date(),
            },
            {
              maxGradeLevel: settings.maxGradeLevel,
              minGradeLevel: settings.minGradeLevel,
            }
          )
        })
    )

    return upsertedSemesters.map((s) => s.id)
  }

  public async delete(ids: Semester['id'][]): Promise<Semester['id'][]> {
    await this.ctx.store.semesters.delete(ids)

    return ids
  }
}
