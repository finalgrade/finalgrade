import { DB_DEV_TEST_FILE } from '#api/constants/dev-dirs.js'
import { runMigrations } from '#api/data-sources/store/sqlite/migrations/run.js'

console.log('Starting database migration...')

await runMigrations(DB_DEV_TEST_FILE)
console.log('Migrations complete.')
