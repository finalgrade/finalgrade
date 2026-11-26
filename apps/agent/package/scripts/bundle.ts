import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { AGENT_ROOT_DIR, PRIV_HELPER_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { copy } from 'fs-extra/esm'

// Runs with plain `node` (type stripping) so CI needs no TypeScript runner.
const AGENT_DIST_DIR = join(AGENT_ROOT_DIR, 'dist')
const PRIV_HELPER_CLI_FILE = join(PRIV_HELPER_ROOT_DIR, 'dist', 'cli.mjs')

console.log('copy priv-helper')

const privHelperStat = await stat(PRIV_HELPER_CLI_FILE).catch(() => null)

if (!privHelperStat?.isFile()) {
  console.error(
    `Priv-helper CLI file not found at ${PRIV_HELPER_CLI_FILE}. Please build the priv-helper package first.`
  )
  process.exit(1)
}

await copy(PRIV_HELPER_CLI_FILE, join(AGENT_DIST_DIR, 'priv-helper.mjs'))
