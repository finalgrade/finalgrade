import { APP_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { parseGitTag } from '../../helper/git-tag.js'
import {
  ensureCorrectPackage,
  ensurePackageNotExists,
  ensurePropperReleaseNote,
  ensureTagPointsToLastCommit,
} from '../../helper/verify.js'
import type { RepoPackage } from '../types.js'
import { publishPackage } from './publish.js'

const GIT_TAG = process.env.GIT_TAG || ''

if (!GIT_TAG) {
  throw new Error('GIT_TAG environment variable is not set')
}

const { packageName, version } = parseGitTag(GIT_TAG)

if (packageName !== '@finalgrade/app') {
  throw new Error(`Publishing ${packageName} is not implemented`)
}

if (!process.env.GITHUB_OUTPUT) {
  throw new Error('GITHUB_OUTPUT environment variable is not set')
}

const repoPck: RepoPackage = {
  name: packageName,
  rootDir: APP_ROOT_DIR,
  version,
}

console.log('verify requirements for publishing app package')

await ensureTagPointsToLastCommit(GIT_TAG)
await ensureCorrectPackage(repoPck)
await ensurePropperReleaseNote(repoPck)
await ensurePackageNotExists(repoPck)

console.log('requirements verified, publishing app package')
console.log(`Publishing app package for tag: ${GIT_TAG}`)

await publishPackage(repoPck)
