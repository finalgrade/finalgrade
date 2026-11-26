import Database from 'better-sqlite3'
import { Kysely, SqliteDialect, type Transaction } from 'kysely'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import { ensureFileSystemEntry } from '#priv-helper/library/helper/create-filesystem-entry.js'
import { runMigrations } from '../run-migrations.js'
import type { SqliteDB } from './db-types.gen.js'

export type { SqliteDB }

export type KyselyDbConnection = Kysely<SqliteDB> | Transaction<SqliteDB>

export const connectToDb = async (): Promise<Kysely<SqliteDB>> => {
  await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.databaseFile)
  await runMigrations(FILE_SYSTEM_ENTRIES.agent.databaseFile.path)

  const sqlite = new Database(FILE_SYSTEM_ENTRIES.agent.databaseFile.path)

  sqlite.pragma('foreign_keys = ON')
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('synchronous = NORMAL')
  sqlite.pragma('temp_store = MEMORY')
  sqlite.pragma('cache_size = -200000')

  const db = new Kysely<SqliteDB>({
    dialect: new SqliteDialect({ database: sqlite }),
  })

  process.on('exit', () => {
    db.destroy()
  })

  return db
}
