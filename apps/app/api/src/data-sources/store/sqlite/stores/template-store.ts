import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { TemplateStore } from '#api/library/context/stores.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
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
    displayName: row.displayName,
    documentType: data.documentType,
    name: row.name as Template['name'],
    package: data.package,
    releases: data.releases.map((release) => ({
      dir: release.dir,
      documentDataVersion: release.documentDataVersion,
      files: release.files,
      semesterOptionDefinitions: release.semesterOptionDefinitions,
      styleOptionDefinitions: release.styleOptionDefinitions,
      stylePresets: release.presets,
      validations: release.validations,
      validFromSemester: {
        schoolYearId: release.validFromSemester.schoolYearId as SchoolYearId,
        semesterIndex: release.validFromSemester.semesterIndex,
      },
    })),
    updatedAt,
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
                  documentType: t.documentType,
                  package: t.package,
                  releases: t.releases.map((release) => ({
                    dir: release.dir,
                    documentDataVersion: release.documentDataVersion,
                    files: { pages: release.files.pages },
                    presets: release.stylePresets,
                    semesterOptionDefinitions:
                      release.semesterOptionDefinitions,
                    styleOptionDefinitions: release.styleOptionDefinitions,
                    validations: release.validations,
                    validFromSemester: release.validFromSemester,
                  })),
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
