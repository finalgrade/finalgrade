import { join } from 'node:path'
import { PRIV_HELPER_ROOT_DIR } from '@repo/repo-utils/paths.js'
export const IS_DEV = process.env.NODE_ENV !== 'production'

export const DEV_PRIV_HELPER_PATH = join(
  PRIV_HELPER_ROOT_DIR,
  'dist',
  'cli.mjs'
)
