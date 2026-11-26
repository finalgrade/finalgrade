import { up as kyselyMigration } from '../../kysely/migrations/0000_initial.js'
import type { MigrationCtx } from '../index.js'

export const migrate = async ({ db }: MigrationCtx) => {
  await db.transaction().execute(async (trx) => {
    await kyselyMigration(trx)
  })
}
