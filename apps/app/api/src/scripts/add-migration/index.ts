import { join } from 'node:path'
import { API_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { createCalVer } from '@repo/utils'
import { copy, ensureDir, ensureFile } from 'fs-extra/esm'
import { connectToDb } from '#api/data-sources/store/sqlite/kysely/db.js'
import { runMigrations } from '#api/data-sources/store/sqlite/migrations/run.js'
import { seedTestData } from '#api/data-sources/store/sqlite/seed-test-data.js'

const CAL_VER = createCalVer()

const MIGRATION_DIRECTORY = join(
  API_ROOT_DIR,
  'src',
  'data-sources',
  'store',
  'sqlite',
  'migrations',
  CAL_VER
)

const DB_FILE = join(MIGRATION_DIRECTORY, 'db.sqlite')

console.log(`Creating migration directory for version: ${CAL_VER}`)
await ensureDir(MIGRATION_DIRECTORY)

console.log('adding current database file')
await ensureFile(DB_FILE)
await runMigrations(DB_FILE)
console.log('Database created successfully')
console.log('seed data')

const db = await connectToDb(DB_FILE)

console.log('seed test database...')
await seedTestData({
  db,
})
console.log('seed data complete')

console.log('copy files to migration directory')
await copy(
  join(import.meta.dirname, 'migrate.preset.ts'),
  join(MIGRATION_DIRECTORY, 'migrate.ts')
)
