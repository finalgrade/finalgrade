import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { SemesterStore } from '#api/library/context/stores.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  SemesterDataSchema,
  type SqliteSemester,
} from '../schema/timebased/semesters.js'

const mapRow = (row: SqliteSemester): Semester => {
  const data = SemesterDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    createdAt,
    dateOfReportIssue: data.dateOfReportIssue,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    displayName: row.displayName,
    endsAt: row.endDate,
    gradeLevelConfigByTrack: data.gradeLevelConfigByTrack,
    id: row.id as Semester['id'],
    schoolYearId: row.schoolYearId as Semester['schoolYearId'],
    settings: data.settings,
    startsAt: row.startDate,
    updatedAt,
  }
}

export const createSemesterStore = (db: KyselyDbConnection) => {
  const semesterStore: SemesterStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('semesters')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('semesters').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      if (opts?.schoolYearIds !== undefined) {
        query = query.where('schoolYearId', 'in', opts.schoolYearIds)
      }

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapRow)
    },
    getById: async (id, opts) => {
      let query = db.selectFrom('semesters').selectAll().where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapRow(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('semesters')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('semesters')
            .values(
              batch.map((s) => ({
                createdAt: (s.createdAt ?? new Date()).getTime(),
                data: SemesterDataSchema.toStore({
                  dateOfReportIssue: s.dateOfReportIssue,
                  gradeLevelConfigByTrack: s.gradeLevelConfigByTrack,
                  settings: s.settings,
                }),
                deletedAt: s.deletedAt ? new Date(s.deletedAt).getTime() : null,
                displayName: s.displayName,
                endDate: s.endsAt,
                id: s.id,
                schoolYearId: s.schoolYearId,
                startDate: s.startsAt,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                deletedAt: (eb) => eb.ref('excluded.deletedAt'),
                displayName: (eb) => eb.ref('excluded.displayName'),
                endDate: (eb) => eb.ref('excluded.endDate'),
                schoolYearId: (eb) => eb.ref('excluded.schoolYearId'),
                startDate: (eb) => eb.ref('excluded.startDate'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapRow)
    },
  }
  return semesterStore
}
