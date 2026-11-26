import { Migrator } from '@repo/utils/node'
import type { Kysely } from 'kysely'
import type { SqliteDB } from '../kysely/db.js'
import * as m_2026_11_0 from './2026.10.0/migrate.js'

export type MigrationCtx = {
  db: Kysely<SqliteDB>
}

export const migrator = new Migrator<MigrationCtx>()

migrator.addVersion('2026.11.0', m_2026_11_0.migrate)
