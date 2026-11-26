// library/errors/base-error.ts
export type ErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'TOO_MANY_REQUESTS'

export class SystemError extends Error {
  public constructor(
    message: string,
    public code?: ErrorCode,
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
