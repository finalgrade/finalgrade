import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { ClassGroupStore } from '#api/library/context/stores.js'
import type { ClassGroup } from '#api/library/entites/class-group/class-group.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  ClassGroupDataSchema,
  type SqliteClassGroup,
} from '../schema/timebased/class-groups.js'

export const mapClassGroupSqliteData = (row: SqliteClassGroup): ClassGroup => {
  const data = ClassGroupDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    createdAt,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    gradeLevel: data.gradeLevel,
    id: row.id as ClassGroup['id'],
    index: row.groupIndex,
    schoolYearId: row.schoolYearId as SchoolYearId,
    semesterConfig: data.semesterConfig,
    updatedAt,
  }
}

export const createClassGroupStore = (
  db: KyselyDbConnection
): ClassGroupStore => {
  const groupStore: ClassGroupStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('class_groups')
          .set({ deletedAt: Date.now() })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('class_groups').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      if (opts?.schoolYearIds !== undefined) {
        query = query.where('schoolYearId', 'in', opts.schoolYearIds)
      }
      if (opts?.index !== undefined) {
        query = query.where('groupIndex', 'in', opts.index)
      }

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapClassGroupSqliteData)
    },
    getById: async (id, opts) => {
      let query = db.selectFrom('class_groups').selectAll().where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapClassGroupSqliteData(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('class_groups')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('class_groups')
            .values(
              batch.map((g) => ({
                createdAt: (g.createdAt ?? new Date()).getTime(),
                data: ClassGroupDataSchema.toStore({
                  gradeLevel: g.gradeLevel,
                  semesterConfig: g.semesterConfig,
                }),
                deletedAt: null,
                groupIndex: g.index,
                id: g.id,
                schoolYearId: g.schoolYearId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                groupIndex: (eb) => eb.ref('excluded.groupIndex'),
                schoolYearId: (eb) => eb.ref('excluded.schoolYearId'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapClassGroupSqliteData)
    },
  }
  return groupStore
}
