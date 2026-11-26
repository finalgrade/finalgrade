import { homedir } from 'node:os'
import { join } from 'node:path'
import { RELEASE_TOOLS_ROOT_DIR } from '@repo/repo-utils/paths.js'

export const PRIVATE_SIGNING_KEYS_FILE = join(
  homedir(),
  '.finalgrade-keygen',
  'license-signing-private-keys.gen.json'
)

export const PUBLIC_SIGNING_KEYS_FILE = join(
  RELEASE_TOOLS_ROOT_DIR,
  'src',
  'license-signing-public-keys.gen.json'
)
