import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { TextTemplateStore } from '#api/library/context/stores.js'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'
import type { TextTemplate } from '#api/library/entites/text-template/text-template.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteTextTemplate,
  TextTemplateDataSchema,
} from '../schema/evergreen/text-templates.js'

const mapRow = (row: SqliteTextTemplate): TextTemplate => {
  const data = TextTemplateDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    createdAt,
    delimiter: data.delimiter,
    description: data.description,
    displayName: row.displayName,
    gradeLevels: data.gradeLevels as GradeLevel[],
    id: row.id as TextTemplate['id'],
    multiSelect: data.multiSelect,
    type: data.type,
    updatedAt,
    variants: data.variants,
  }
}

export const createTextTemplateStore = (db: KyselyDbConnection) => {
  const textTemplateStore: TextTemplateStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('text_templates')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async () => {
      const rows = await db.selectFrom('text_templates').selectAll().execute()
      return rows.map(mapRow)
    },
    getById: async (id) => {
      const row = await db
        .selectFrom('text_templates')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst()
      return row ? mapRow(row) : null
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('text_templates')
            .values(
              batch.map((i) => ({
                createdAt: (i.createdAt ?? new Date()).getTime(),
                data: TextTemplateDataSchema.toStore({
                  delimiter: i.delimiter,
                  description: i.description,
                  gradeLevels: i.gradeLevels,
                  multiSelect: i.multiSelect,
                  type: i.type,
                  variants: i.variants,
                }),
                displayName: i.displayName,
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
  return textTemplateStore
}
