import { ensureTagPointsToLastCommit } from '../../helper/verify.js'
import { publishPackage } from './publish.js'

const GIT_TAG = process.env.GIT_TAG || ''

if (!GIT_TAG) {
  throw new Error('GIT_TAG environment variable is not set')
}

if (!process.env.GITHUB_OUTPUT) {
  throw new Error('GITHUB_OUTPUT environment variable is not set')
}

console.log('verify requirements for publishing app package')

await ensureTagPointsToLastCommit(GIT_TAG)

console.log('requirements verified, publishing app package')
console.log(`Publishing app package for tag: ${GIT_TAG}`)

await publishPackage(GIT_TAG)
