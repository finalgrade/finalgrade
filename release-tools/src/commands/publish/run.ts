import {
  AGENT_ROOT_DIR,
  APP_ROOT_DIR,
  STUDIO_ROOT_DIR,
} from '@repo/repo-utils/paths.js'
import { parseGitTag } from '../../helper/git-tag.js'
import {
  ensurePackageNotExists,
  ensureTagPointsToLastCommit,
} from '../../helper/verify.js'
import type { RepoPackage } from '../types.js'
import { publishPackage } from './publish.js'

const GIT_TAG = process.env.GIT_TAG || ''

if (!GIT_TAG) {
  throw new Error('GIT_TAG environment variable is not set')
}

const { packageName, version } = parseGitTag(GIT_TAG)

const packageRootDir =
  packageName === '@finalgrade/app'
    ? APP_ROOT_DIR
    : packageName === '@finalgrade/agent'
      ? AGENT_ROOT_DIR
      : STUDIO_ROOT_DIR

const repoPck: RepoPackage = {
  name: packageName,
  rootDir: packageRootDir,
  version,
}

console.log('verify requirements for publishing app package')

await ensureTagPointsToLastCommit(GIT_TAG)
await ensurePackageNotExists(repoPck)
await publishPackage(repoPck)

console.log('requirements verified, publishing app package')
console.log(`Publishing app package for tag: ${GIT_TAG}`)

await publishPackage(repoPck)
