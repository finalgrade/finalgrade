import type { Brand } from '@repo/utils'
import z from 'zod'

export type SigningKeyId = Brand<string, 'SigningKeyId'>

// yyyy.mm.dd
export const SigningKeyIdSchema = z
  .string()
  .regex(/^\d{4}\.\d{2}\.\d{2}$/)
  .transform((value) => value as SigningKeyId)

export const createSigningKeyId = (date: Date): SigningKeyId => {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')

  return `${year}.${month}.${day}` as SigningKeyId
}
