import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { CalculationSettingsStore } from '#api/library/context/stores.js'
import type { CalculationSetting } from '#api/library/entites/calculation-settings/calculation-settings.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  CalculationSettingsDataSchema,
  type SqliteCalculationSettings,
} from '../schema/evergreen/calculation-settings.js'

const mapRow = (row: SqliteCalculationSettings): CalculationSetting => {
  const data = CalculationSettingsDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    config: data.config,
    createdAt,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    displayName: row.displayName,
    gradeScaleId: row.gradeScaleId as CalculationSetting['gradeScaleId'],
    id: row.id as CalculationSetting['id'],
    updatedAt,
  }
}

export const createCalculationSettingsStore = (
  db: KyselyDbConnection
): CalculationSettingsStore => {
  const store: CalculationSettingsStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('calculation_settings')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = await db.selectFrom('calculation_settings').selectAll()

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
        .selectFrom('calculation_settings')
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
        const ids = ensureArray(batch)

        await db
          .deleteFrom('calculation_settings')
          .where('id', 'in', ids)
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('calculation_settings')
            .values(
              batch.map((i) => ({
                createdAt: (i.createdAt ?? new Date()).getTime(),
                data: CalculationSettingsDataSchema.toStore({
                  config: i.config,
                }),
                deletedAt: null,
                displayName: i.displayName,
                gradeScaleId: i.gradeScaleId,
                id: i.id,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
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
  return store
}
