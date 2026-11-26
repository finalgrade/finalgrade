import { readFile } from 'node:fs/promises'
import { tryCatch } from '@repo/utils'
import { ensureFile } from 'fs-extra'
import { PRIVATE_SIGNING_KEYS_FILE } from '../../constants/paths.js'
import publicReleaseKeysJson from '../../license-signing-public-keys.gen.json' with {
  type: 'json',
}
import type { SigningKeyId } from '../../types/signing-key-id.js'
import {
  type PrivateSigningKeys,
  PrivateSigningKeysSchema,
  type PublicSigningKeys,
  PublicSigningKeysSchema,
} from '../../types/signing-keys.js'

const LICENSE_SIGNING_PUBLIC_KEYS = PublicSigningKeysSchema.currentSchema.parse(
  publicReleaseKeysJson
).keys

export const getLicenseSigningPublicKeys = (): Map<
  SigningKeyId,
  PublicSigningKeys['keys'][SigningKeyId]
> => {
  const map = new Map<SigningKeyId, PublicSigningKeys['keys'][SigningKeyId]>()

  Object.entries(LICENSE_SIGNING_PUBLIC_KEYS).forEach(([id, definition]) => {
    map.set(id as SigningKeyId, definition)
  })

  return map
}

export const getLicenseSigningPrivateKeys = async (): Promise<
  Map<SigningKeyId, PrivateSigningKeys['keys'][SigningKeyId]>
> => {
  const map = new Map<SigningKeyId, PrivateSigningKeys['keys'][SigningKeyId]>()
  await ensureFile(PRIVATE_SIGNING_KEYS_FILE)

  const privateKeyFileStr = await readFile(PRIVATE_SIGNING_KEYS_FILE, 'utf-8')

  if (!privateKeyFileStr) {
    return map
  }

  const privateKeyFileContent = await tryCatch(() =>
    PrivateSigningKeysSchema.fromStore(privateKeyFileStr)
  )

  if (privateKeyFileContent.error) {
    throw new Error('Invalid private key file')
  }

  const { keys } = privateKeyFileContent.value

  Object.entries(keys).forEach(([keyId, definition]) => {
    map.set(keyId as SigningKeyId, definition)
  })

  return map
}
