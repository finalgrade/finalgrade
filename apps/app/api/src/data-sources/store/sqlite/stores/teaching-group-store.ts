import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { TeachingGroupStore } from '#api/library/context/stores.js'
import type { TeachingGroup } from '#api/library/entites/teaching-groups/teaching-group.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteTeachingGroup,
  TeachingGroupDataSchema,
} from '../schema/timebased/teaching-groups.js'

export const mapTeachingGroupSqliteData = (
  row: SqliteTeachingGroup
): TeachingGroup => {
  const data = TeachingGroupDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    createdAt,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    gradeLevels: data.gradeLevels,
    id: row.id as TeachingGroup['id'],
    index: data.index,
    schoolYearId: row.schoolYearId as unknown as TeachingGroup['schoolYearId'],
    subjectId: row.subjectId as TeachingGroup['subjectId'],
    updatedAt,
  }
}

export const createTeachingGroupStore = (db: KyselyDbConnection) => {
  const groupStore: TeachingGroupStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('teaching_groups')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('teaching_groups').selectAll()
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
      return rows.map(mapTeachingGroupSqliteData)
    },
    getById: async (id, opts) => {
      let query = db
        .selectFrom('teaching_groups')
        .selectAll()
        .where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapTeachingGroupSqliteData(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('teaching_groups')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('teaching_groups')
            .values(
              batch.map((g) => ({
                createdAt: (g.createdAt ?? new Date()).getTime(),
                data: TeachingGroupDataSchema.toStore({
                  gradeLevels: g.gradeLevels,
                  index: g.index,
                }),
                deletedAt: g.deletedAt ? new Date(g.deletedAt).getTime() : null,
                id: g.id,
                schoolYearId: g.schoolYearId,
                subjectId: g.subjectId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                deletedAt: (eb) => eb.ref('excluded.deletedAt'),
                schoolYearId: (eb) => eb.ref('excluded.schoolYearId'),
                subjectId: (eb) => eb.ref('excluded.subjectId'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapTeachingGroupSqliteData)
    },
  }
  return groupStore
}
