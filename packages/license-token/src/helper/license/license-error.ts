export type InvalidLicenseErrorCode =
  | 'not-found'
  | 'invalid-signature'
  | 'invalid-schema'
  | 'invalid-token'

export class LicenseError extends Error {
  public constructor(
    message: string,
    public code: InvalidLicenseErrorCode,
    args?: {
      cause?: unknown
    }
  ) {
    super(message)

    if (args?.cause) {
      this.cause = args.cause
    }
  }
}
