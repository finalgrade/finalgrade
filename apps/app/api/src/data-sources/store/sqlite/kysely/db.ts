import Database from 'better-sqlite3'
import { ensureFile } from 'fs-extra/esm'
import { Kysely, SqliteDialect, type Transaction } from 'kysely'
import type { SqliteDB } from './db-types.gen.js'

export type { SqliteDB }

export type KyselyDbConnection = Kysely<SqliteDB> | Transaction<SqliteDB>

export const connectToDb = async (
  dbFile: string
): Promise<Kysely<SqliteDB>> => {
  await ensureFile(dbFile)

  const sqlite = new Database(dbFile)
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
