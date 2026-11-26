import type { MigrationCtx } from '#api/data-sources/store/sqlite/migrations/index.js'

export const migrate = async ({ db }: MigrationCtx) => {
  await db.transaction().execute(async (trx) => {
    // run the kysely code here
  })
}
