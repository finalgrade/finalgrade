import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { CurriculumItemStore } from '#api/library/context/stores.js'
import type { CurriculumItem } from '#api/library/entites/curriculum-item/curriculum-item.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  CurriculumItemDataSchema,
  type SqliteCurriculumItem,
} from '../schema/evergreen/curriculm-items.js'

const mapRow = (row: SqliteCurriculumItem): CurriculumItem => {
  const data = CurriculumItemDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    createdAt,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    description: data.description,
    displayName: row.displayName,
    id: row.id as CurriculumItem['id'],
    updatedAt,
  }
}

export const createCurriculumItemStore = (db: KyselyDbConnection) => {
  const curriculumItemStore: CurriculumItemStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('curriculum_items')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('curriculum_items').selectAll()

      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapRow)
    },
    getById: async (id, opts) => {
      let query = db
        .selectFrom('curriculum_items')
        .selectAll()
        .where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapRow(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('curriculum_items')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('curriculum_items')
            .values(
              batch.map((c) => ({
                createdAt: (c.createdAt ?? new Date()).getTime(),
                data: CurriculumItemDataSchema.toStore({
                  description: c.description,
                }),
                deletedAt: c.deletedAt ? new Date(c.deletedAt).getTime() : null,
                displayName: c.displayName,
                id: c.id,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                deletedAt: (eb) => eb.ref('excluded.deletedAt'),
                displayName: (eb) => eb.ref('excluded.displayName'),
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
  return curriculumItemStore
}
