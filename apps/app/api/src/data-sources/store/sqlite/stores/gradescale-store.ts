import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { GradeScaleStore } from '#api/library/context/stores.js'
import type { GradeScale } from '#api/library/entites/grade-scale/grade-scale.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  GradeScaleDataSchema,
  type SqliteGradeScale,
} from '../schema/evergreen/gradescale.js'

export const mapGradeScaleSqliteData = (row: SqliteGradeScale): GradeScale => {
  const data = GradeScaleDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    bestGrade: data.bestGrade,
    createdAt,
    gradeLabels: data.gradeLabels,
    id: row.id as GradeScale['id'],
    isDeletable: data.isDeletable,
    updatedAt,
    worstGrade: data.worstGrade,
  }
}

export const createGradeScaleStore = (db: KyselyDbConnection) => {
  const gradescaleStore: GradeScaleStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        const ids = ensureArray(batch)
        await db.deleteFrom('gradescales').where('id', 'in', ids).execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('gradescales').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      const rows = await query.execute()
      return rows.map(mapGradeScaleSqliteData)
    },
    getById: async (id) => {
      const query = db
        .selectFrom('gradescales')
        .selectAll()
        .where('id', '=', id)

      const row = await query.executeTakeFirst()
      return row ? mapGradeScaleSqliteData(row) : null
    },
    upsert: async (input) => {
      const list = ensureArray(input)
      await runBatchesInSequence(list, async (batch) => {
        await db
          .insertInto('gradescales')
          .values(
            batch.map((s) => ({
              createdAt: (s.createdAt ?? new Date()).getTime(),
              data: GradeScaleDataSchema.toStore({
                bestGrade: s.bestGrade,
                gradeLabels: s.gradeLabels,
                isDeletable: s.isDeletable,
                worstGrade: s.worstGrade,
              }),
              id: s.id,
              updatedAt: Date.now(),
            }))
          )
          .onConflict((oc) =>
            oc.column('id').doUpdateSet({
              data: (eb) => eb.ref('excluded.data'),
              updatedAt: (eb) => eb.ref('excluded.updatedAt'),
            })
          )
          .execute()
      })
      const ids = list.map((s) => s.id)
      const rows = await db
        .selectFrom('gradescales')
        .selectAll()
        .where('id', 'in', ids)
        .execute()
      return rows.map(mapGradeScaleSqliteData)
    },
  }
  return gradescaleStore
}
