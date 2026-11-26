import { tryCatch } from '@repo/utils'
import {
  LicenseTokenSchema,
  SignedLicenseTokenSchema,
} from '../../types/license-token.js'
import { verifyLicenseTokenSignature } from '../signature/signature.js'
import { LicenseError } from './license-error.js'
import type { LicenseVerificationResult } from './types.js'

export interface LicenseVerifierOptions {
  gracePeriod: number
}

export class LicenseVerifier {
  public constructor(private readonly options: LicenseVerifierOptions) {
    this.options = options
  }

  public async verify(
    signedLicenseTokenInput: string
  ): Promise<LicenseVerificationResult> {
    const signedLicenseToken = signedLicenseTokenInput.trim()

    if (!signedLicenseToken) {
      throw new LicenseError('Signed license token is required', 'not-found')
    }

    const parsedSignedLicenseToken = await tryCatch(() =>
      SignedLicenseTokenSchema.fromStore(signedLicenseToken)
    )

    if (parsedSignedLicenseToken.error) {
      throw new LicenseError('Invalid signed license token', 'invalid-token', {
        cause: parsedSignedLicenseToken.error,
      })
    }

    const signatureVerificationResult = await tryCatch(() =>
      verifyLicenseTokenSignature(parsedSignedLicenseToken.value)
    )

    if (signatureVerificationResult.error) {
      throw new LicenseError(
        'Invalid license token signature',
        'invalid-signature',
        { cause: signatureVerificationResult.error }
      )
    }

    const parsedLicenseToken = await tryCatch(() =>
      LicenseTokenSchema.fromStore(parsedSignedLicenseToken.value.signed)
    )

    if (parsedLicenseToken.error) {
      throw new LicenseError('Invalid license token schema', 'invalid-schema', {
        cause: parsedLicenseToken.error,
      })
    }

    const now = new Date()
    const expiresAt = new Date(parsedLicenseToken.value.expiresAt)

    const isExpired = now > expiresAt

    const gracePeriodEndsAt = new Date(
      parsedLicenseToken.value.expiresAt + this.options.gracePeriod * 1000
    )

    const isInGracePeriod = isExpired && now <= gracePeriodEndsAt

    return {
      gracePeriodEndsAt,
      inGracePeriod: isInGracePeriod,
      isExpired: !isInGracePeriod && isExpired,
      licenseId: parsedSignedLicenseToken.value.id,
      token: parsedLicenseToken.value,
    }
  }
}
