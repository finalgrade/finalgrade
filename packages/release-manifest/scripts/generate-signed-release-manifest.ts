import { readFile, writeFile } from 'node:fs/promises'
import { ensureFile } from 'fs-extra/esm'
import {
  SIGNED_RELEASES_MANIFEST_FILE,
  TRUSTED_RELEASES_FILE,
} from '../src/constants/paths.js'
import { signReleaseManifest } from '../src/helper/signature.js'
import {
  ReleaseManifestSchema,
  TrustedReleasesFileSchema,
} from '../src/types/release-manifest.js'

console.log('Tool to generate a signed release file for the FinalGrade app.')

await ensureFile(SIGNED_RELEASES_MANIFEST_FILE)

const trustedReleasesContent = await readFile(TRUSTED_RELEASES_FILE, 'utf-8')

const trustedReleases = TrustedReleasesFileSchema.fromStore(
  trustedReleasesContent
)

const releaseManifest = ReleaseManifestSchema.currentSchema.decode({
  generatedAt: new Date().toISOString(),
  releases: trustedReleases.releases.map((release) => ({
    appContractId: release.appContractId,
    integrity: release.integrity,
    name: release.name,
    version: release.version,
  })),
  sequence: trustedReleases.sequence,
})

console.log('Signing the release manifest with the latest private key...')

const signendReleaseManifest = await signReleaseManifest(releaseManifest)

console.log(
  `Writing the signed release manifest to ${SIGNED_RELEASES_MANIFEST_FILE}...`
)

await writeFile(
  SIGNED_RELEASES_MANIFEST_FILE,
  JSON.stringify(signendReleaseManifest, null, 2)
)

console.log('Release manifest generated and signed successfully.')
