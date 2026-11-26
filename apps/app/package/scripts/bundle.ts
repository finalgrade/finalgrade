import { join } from 'node:path'
import { FRONTEND_ROOT_DIR , TEMPLATES_ROOT_DIR} from '@repo/repo-utils/paths.js'
import fs, { ensureDir } from 'fs-extra'
import {
  APP_BUILT_IN_TEMPLATES_DIR,
  APP_DIST_FRONTEND_DIR,
} from './../src/const.js'

console.log('copying frontend assets...')

const frontendDistDir = join(FRONTEND_ROOT_DIR, 'dist')

if (!(await fs.pathExists(frontendDistDir))) {
  console.error(
    `Frontend dist directory does not exist: ${frontendDistDir}. Please build the frontend first.`
  )
  process.exit(1)
}

await fs.copy(join(FRONTEND_ROOT_DIR, 'dist'), APP_DIST_FRONTEND_DIR)

console.log('copying templates...')

// copy templates
await ensureDir(APP_BUILT_IN_TEMPLATES_DIR)
Promise.all(
  ['package.json', 'dist'].map(async (file) => {
    await fs.copy(
      join(TEMPLATES_ROOT_DIR, file),
      join(APP_BUILT_IN_TEMPLATES_DIR, file)
    )
  })
)
