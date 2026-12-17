import { homedir } from 'node:os'
import { join } from 'node:path'
import {
  APP_ROOT_DIR,
  RELEASE_MANIFEST_ROOT_DIR,
} from '@repo/repo-utils/paths.js'

export const PRIVATE_KEY_FILE = join(
  homedir(),
  '.finalgrade-dev',
  'release-signing-private-key.gen.json'
)

export const PUBLIC_KEY_FILE = join(
  RELEASE_MANIFEST_ROOT_DIR,
  'src',
  'release-signing-public-key.gen.json'
)

export const TRUSTED_RELEASES_FILE = join(
  RELEASE_MANIFEST_ROOT_DIR,
  'src',
  'trusted-releases.json'
)

export const SIGNED_RELEASES_MANIFEST_FILE = join(
  APP_ROOT_DIR,
  'public',
  'releases.json'
)
