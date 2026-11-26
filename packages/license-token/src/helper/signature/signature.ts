import { createPrivateKey, sign, verify } from 'node:crypto'
import {
  type LicenseToken,
  LicenseTokenSchema,
  type SignedLicenseToken,
  SignedLicenseTokenSchema,
} from '../../types/license-token.js'
import type { SigningKeyId } from '../../types/signing-key-id.js'
import {
  getLicenseSigningPrivateKeys,
  getLicenseSigningPublicKeys,
} from './get-signing-keys.js'

export const signLicenseToken = async ({
  licenseId,
  licenseToken,
  signKeyId,
  passphrase,
}: {
  licenseId: string
  licenseToken: LicenseToken
  signKeyId: SigningKeyId
  passphrase: string
}): Promise<SignedLicenseToken> => {
  const privateSigningKeys = await getLicenseSigningPrivateKeys()

  const privateSigningKey = privateSigningKeys.get(signKeyId)

  if (!privateSigningKey) {
    throw new Error(`Private key with id ${signKeyId} not found`)
  }

  const licenseTokenPayload = LicenseTokenSchema.toStore(
    licenseToken,
    'compact'
  )

  const signature = sign(
    null,
    licenseTokenPayload,
    createPrivateKey({
      format: 'pem',
      key: privateSigningKey.privateKey,
      passphrase,
    })
  )

  return SignedLicenseTokenSchema.currentSchema.decode({
    id: licenseId,
    signature: {
      algorithm: privateSigningKey.algorithm,
      signingKeyId: signKeyId,
      value: signature.toString('base64'),
    },
    signed: licenseTokenPayload,
  })
}

export const verifyLicenseTokenSignature = async (
  signedLicenseToken: SignedLicenseToken
): Promise<void> => {
  const { signature, signed } =
    SignedLicenseTokenSchema.currentSchema.decode(signedLicenseToken)

  const publicSigningKeys = getLicenseSigningPublicKeys()

  const publicSigningKey = publicSigningKeys.get(signature.signingKeyId)

  if (!publicSigningKey) {
    throw new Error(`Public key with id ${signature.signingKeyId} not found`)
  }

  const signatureValid = verify(
    null,
    signed,
    publicSigningKey.publicKey,
    Buffer.from(signature.value, 'base64')
  )

  if (!signatureValid) {
    throw new Error('Signature is invalid')
  }
}
