import Database from 'better-sqlite3'
import { ensureFile } from 'fs-extra/esm'
import { Kysely, SqliteDialect } from 'kysely'
import { getMigrator } from './kysely/migrator.js'

export const runMigrations = async (dbFilePath: string): Promise<void> => {
  await ensureFile(dbFilePath)

  const conn = new Database(dbFilePath)
  conn.pragma('foreign_keys = ON')
  conn.pragma('journal_mode = WAL')
  conn.pragma('synchronous = NORMAL')
  conn.pragma('temp_store = MEMORY')
  conn.pragma('cache_size = -200000')

  const db = new Kysely<any>({ dialect: new SqliteDialect({ database: conn }) })

  try {
    const { error } = await getMigrator(db).migrateToLatest()
    if (error) {
      throw error
    }
  } finally {
    await db.destroy()
  }
}
