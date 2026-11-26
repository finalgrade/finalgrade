import { DB_DEV_TEST_FILE } from '#api/constants/dev-dirs.js'
import { connectToDb } from '#api/data-sources/store/sqlite/kysely/db.js'
import { seedTestData } from '#api/data-sources/store/sqlite/seed-test-data.js'

const db0 = await connectToDb(DB_DEV_TEST_FILE)

console.log('seed test database...')
await seedTestData({
  db: db0,
})
