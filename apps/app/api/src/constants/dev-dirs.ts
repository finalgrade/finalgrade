import { join } from 'node:path'
import { API_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { DB_DEV_TEST_FILE_NAME } from './test-db.js'

export const DB_DEV_TEST_FILE = join(API_ROOT_DIR, DB_DEV_TEST_FILE_NAME)

export const DATABASE_VERSION_DIR = join(
  API_ROOT_DIR,
  'src/data-sources/store/sqlite/versions'
)
