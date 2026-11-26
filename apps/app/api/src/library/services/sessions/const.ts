import { generateSecureRandomString } from '@repo/utils/node'

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 // 24 hours

export const SESSION_INACTIVITY_TIMEOUT_SECONDS = 60 * 60 * 1 // 1 hour
export const SESSION_INACTIVITY_CHECK_INTERVAL_SECONDS = 60 * 30 // 30 minutes

export const JWT_SESSION_TOKEN_EXPIRATION_SECONDS = 60 // 60 seconds

export const JWT_SECRET = generateSecureRandomString()

export const PASSWORD_RESET_TOKEN_MAX_AGE_SECONDS = 24 * 60 * 60 * 1 // 24 hours
