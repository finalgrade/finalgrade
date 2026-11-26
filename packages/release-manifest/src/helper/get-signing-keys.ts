import publicSigningKeysJson from '../release-signing-public-key.gen.json' with {
  type: 'json',
}
import { PublicReleaseKeySchema } from '../types/key-file.js'

export const RELEASE_SIGNING_PUBLIC_KEY = PublicReleaseKeySchema.parse(
  publicSigningKeysJson
)

export const RELEASE_SIGNING_PRIVATE_KEY =
  process.env.GITHUB_RELEASE_SIGNING_PRIVATE_KEY
