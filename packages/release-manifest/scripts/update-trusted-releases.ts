import { readFile, writeFile } from 'node:fs/promises'
import { select } from '@inquirer/prompts'
import { type CalVer, CalVerSchema, sortCalVers } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import { ensureFile } from 'fs-extra/esm'
import { NPM_PACKAGE_NAME } from '../src/constants/npm.js'
import { TRUSTED_RELEASES_FILE } from '../src/constants/paths.js'
import { getNpmPackageFinaleGradeEntry } from '../src/helper/get-npm-package-fg-entry.js'
import { getNpmPackageIntegrity } from '../src/helper/get-npm-package-integrity.js'
import {
  type TrustedReleasesFile,
  TrustedReleasesFileSchema,
} from '../src/types/release-manifest.js'

await ensureFile(TRUSTED_RELEASES_FILE)

const releasesFileContent = await readFile(TRUSTED_RELEASES_FILE, 'utf-8')

const trustedReleases = TrustedReleasesFileSchema.fromStore(releasesFileContent)

const trustedReleaseMap = new Map<
  string,
  TrustedReleasesFile['releases'][number]
>()

trustedReleases.releases.forEach((release) => {
  const key = `${release.name}@${release.version}`
  trustedReleaseMap.set(key, release)
})

const versionStrings = await runCommand({
  args: ['view', NPM_PACKAGE_NAME, 'versions', '--json'],
  command: 'npm',
})

const versions = JSON.parse(versionStrings) as CalVer[]

const sortedVersions = sortCalVers(versions)

const versionsNotInTrustedReleases = sortedVersions.filter((v) => {
  const key = `${NPM_PACKAGE_NAME}@${v}`
  return !trustedReleaseMap.has(key)
})

if (versionsNotInTrustedReleases.length === 0) {
  console.log(
    'No new versions found that are not already in the trusted releases.'
  )
  process.exit(0)
}

const version = await select({
  choices: versionsNotInTrustedReleases.map((v) => ({
    name: v,
    value: v,
  })),
  message: 'Select the new version for the release:',
})

const integrity = await getNpmPackageIntegrity(version)
const finalGradeEntry = await getNpmPackageFinaleGradeEntry(version)

const nextReleaseFileContent = TrustedReleasesFileSchema.toStore(
  {
    createdAt: new Date().toISOString(),
    releases: [
      ...(trustedReleases.releases || []),
      {
        appContractId: finalGradeEntry.appContract,
        integrity,
        name: NPM_PACKAGE_NAME,
        version: CalVerSchema.parse(version),
      },
    ],
    sequence: trustedReleases.sequence ? trustedReleases.sequence + 1 : 1,
  },
  'readable'
)

console.log(`Writing trusted releases to ${TRUSTED_RELEASES_FILE}...`)

await writeFile(TRUSTED_RELEASES_FILE, nextReleaseFileContent)

console.log('trusted releases written successfully.')
