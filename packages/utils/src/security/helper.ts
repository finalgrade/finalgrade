import {
  createHash,
  createHmac,
  type KeyObject,
  timingSafeEqual,
} from 'node:crypto'
import { customAlphabet } from 'nanoid'

// Human readable alphabet (a-z, 0-9 without l, o, 0, 1 to avoid confusion)
// 32 characters
// 24 characters gives us 32^24 = 2^120 bits of entropy
export const generateSecureRandomString = customAlphabet(
  'abcdefghijkmnpqrstuvwxyz23456789',
  24
)

export const hashWithSha256 = (secret: string): string => {
  return createHash('sha256').update(secret).digest('base64')
}

export const secureCompareStrings = (a: string, b: string): boolean => {
  // Use timingSafeEqual to prevent against timing attacks
  return timingSafeEqual(Buffer.from(a), Buffer.from(b))
}

type HmacSecret = string | Buffer | KeyObject

export const createHmacSignature = (
  data: string | Buffer,
  secret: HmacSecret
): string => {
  return createHmac('sha256', secret).update(data).digest('hex')
}
