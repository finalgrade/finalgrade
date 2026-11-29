import { CalVerSchema, tryCatch } from '@repo/utils'
import { connectToDb } from '../kysely/db.js'
import { migrator } from './index.js'

export const runMigrations = async (dbFile: string): Promise<void> => {
  const db = await connectToDb(dbFile)

  await using cleanup = new AsyncDisposableStack()

  cleanup.defer(() => db.destroy())

  await migrator.run({
    ctx: { db },
    getCurrentVersion: async () => {
      const result = await tryCatch(() =>
        db
          .selectFrom('meta')
          .select('schema_version')
          .limit(1)
          .executeTakeFirst()
      )

      // the table not exists in the first migration
      const version = result.value?.schema_version

      if (!version) {
        return null
      }

      return CalVerSchema.parse(version)
    },
    setCurrentVersion: async (version) => {
      const oldVersion = await db
        .selectFrom('meta')
        .select('schema_version')
        .limit(1)
        .executeTakeFirst()

      if (!oldVersion) {
        await db
          .insertInto('meta')
          .values({ schema_version: version })
          .execute()
        return
      }

      // Update the existing version
      await db.insertInto('meta').values({ schema_version: version }).execute()
    },
  })
}
