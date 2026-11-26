import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { TemplateStore } from '#api/library/context/stores.js'
import type { Template } from '#api/library/entites/templates/template.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteTemplate,
  TemplateDataSchema,
} from '../schema/evergreen/templates.js'

const mapRow = (row: SqliteTemplate): Template => {
  const data = TemplateDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    config: data.config,
    createdAt,
    description: row.description,
    dir: data.dir,
    displayName: row.displayName,
    documentDataVersion: data.documentDataVersion,
    documentType: data.documentType,
    files: data.files,
    name: row.name as Template['name'],
    package: data.package,
    page: {
      orientation: data.orientation,
      overflow: data.overflow,
      size: data.size,
    },
    semesterOptionDefinitions: data.semesterOptionDefinitions,
    styleOptionDefinitions: data.styleOptionDefinitions,
    stylePresets: data.presets,
    updatedAt,
    validations: data.validations,
  }
}

export const createTemplateStore = (db: KyselyDbConnection) => {
  const templateStore: TemplateStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('templates')
          .where('name', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async () => {
      const rows = await db.selectFrom('templates').selectAll().execute()
      return rows.map(mapRow)
    },
    getByName: async (name) => {
      const row = await db
        .selectFrom('templates')
        .selectAll()
        .where('name', '=', name)
        .executeTakeFirst()
      return row ? mapRow(row) : null
    },
    upsert: async (input) => {
      const now = Date.now()
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('templates')
            .values(
              batch.map((t) => ({
                createdAt: (t.createdAt ?? new Date(now)).getTime(),
                data: TemplateDataSchema.toStore({
                  config: t.config,
                  dir: t.dir,
                  documentDataVersion: t.documentDataVersion,
                  documentType: t.documentType,
                  files: { pages: t.files.pages },
                  orientation: t.page.orientation,
                  overflow: t.page.overflow,
                  package: t.package,
                  presets: t.stylePresets,
                  semesterOptionDefinitions: t.semesterOptionDefinitions,
                  size: t.page.size,
                  styleOptionDefinitions: t.styleOptionDefinitions,
                  validations: t.validations,
                }),
                description: t.description,
                displayName: t.displayName,
                name: t.name,
                updatedAt: new Date(now).getTime(),
              }))
            )
            .onConflict((oc) =>
              oc.column('name').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                description: (eb) => eb.ref('excluded.description'),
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
  return templateStore
}
