import type { Kysely } from 'kysely'
import { Migrator } from 'kysely/migration'
import { last } from 'remeda'
import * as m0000 from './migrations/0000_initial.js'

const MIGRATIONS = {
  '0000_initial': m0000,
}

export const LATEST_MIGRATION_TAG = last(Object.keys(MIGRATIONS))

export const getMigrator = (db: Kysely<any>): Migrator =>
  new Migrator({
    db,
    provider: {
      getMigrations: async () => MIGRATIONS,
    },
  })
