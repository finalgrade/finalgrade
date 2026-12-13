import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { TemplateSemesterStore } from '#api/library/context/stores.js'
import type { TemplateSemester } from '#api/library/entites/template-semester/template-semester.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteTemplateSemester,
  TemplateSemesterDataSchema,
} from '../schema/timebased/template-semesters.js'

const mapRow = (row: SqliteTemplateSemester): TemplateSemester => {
  const data = TemplateSemesterDataSchema.fromStore(row.data)
  const semesterId = row.semesterId as TemplateSemester['semesterId']
  const templateName = row.templateName as TemplateSemester['templateName']

  return {
    config: data.config,
    createdAt: new Date(row.createdAt),
    semesterId,
    templateName,
    updatedAt: new Date(row.updatedAt),
  }
}

export const createTemplateSemesterStore = (db: KyselyDbConnection) => {
  const store: TemplateSemesterStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('template_semesters')
          .where((eb) =>
            eb.or(
              batch.map(({ semesterId, templateName }) =>
                eb.and([
                  eb('semesterId', '=', semesterId),
                  eb('templateName', '=', templateName),
                ])
              )
            )
          )
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('template_semesters').selectAll()
      if (opts?.templateNames !== undefined) {
        query = query.where('templateName', 'in', opts.templateNames)
      }
      if (opts?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', opts.semesterIds)
      }

      const rows = await query.execute()
      return rows.map(mapRow)
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('template_semesters')
            .values(
              batch.map((i) => ({
                createdAt: (i.createdAt ?? new Date()).getTime(),
                data: TemplateSemesterDataSchema.toStore({
                  config: i.config,
                }),
                semesterId: i.semesterId,
                templateName: i.templateName,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc
                .columns(['semesterId', 'templateName'])
                .doUpdateSet({
                  data: (eb) => eb.ref('excluded.data'),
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
