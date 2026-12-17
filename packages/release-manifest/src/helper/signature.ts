import { sign, verify } from 'node:crypto'
import { tryCatch } from '@repo/utils'
import {
  type ReleaseManifest,
  ReleaseManifestSchema,
  SignedReleaseManifestSchema,
} from '../types/release-manifest.js'
import {
  RELEASE_SIGNING_PRIVATE_KEY,
  RELEASE_SIGNING_PUBLIC_KEY,
} from './get-signing-keys.js'

export const signReleaseManifest = async (
  payload: ReleaseManifest
): Promise<string> => {
  if (!RELEASE_SIGNING_PRIVATE_KEY) {
    throw new Error('Private key not found')
  }

  const signature = sign(
    null,
    Buffer.from(JSON.stringify(payload)),
    RELEASE_SIGNING_PRIVATE_KEY
  )

  return SignedReleaseManifestSchema.toStore({
    signature: {
      algorithm: 'ml-dsa-65',
      value: signature.toString('base64'),
    },
    signed: ReleaseManifestSchema.toStore(payload),
  })
}

export const verifyReleaseManifest = async (
  manifestContent: string
): Promise<ReleaseManifest> => {
  const manifest = await tryCatch(() =>
    SignedReleaseManifestSchema.fromStore(JSON.parse(manifestContent))
  )

  if (manifest.error) {
    throw new Error(
      `Failed to parse release manifest: ${manifest.error.message}`
    )
  }

  if (!RELEASE_SIGNING_PUBLIC_KEY) {
    throw new Error('Public key not found')
  }

  const signatureValid = verify(
    null,
    Buffer.from(manifest.value.signed),
    RELEASE_SIGNING_PUBLIC_KEY.publicKey,
    Buffer.from(manifest.value.signature.value, 'base64')
  )

  if (!signatureValid) {
    throw new Error('Signature is invalid')
  }

  const payload = await tryCatch(() =>
    ReleaseManifestSchema.fromStore(JSON.parse(manifest.value.signed))
  )

  if (payload.error) {
    throw new Error(
      `Failed to parse release manifest payload: ${payload.error.message}`
    )
  }

  return payload.value
}
