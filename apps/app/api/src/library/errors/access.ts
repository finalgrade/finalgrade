import { SystemError } from '@repo/utils'

export class PermissionDeniedError extends SystemError {
  public constructor(message = 'Permission denied') {
    super(message, 'FORBIDDEN')
  }
}

export class RateLimitExceededError extends SystemError {
  public constructor(message = 'Too many requests') {
    super(message, 'TOO_MANY_REQUESTS')
  }
}
