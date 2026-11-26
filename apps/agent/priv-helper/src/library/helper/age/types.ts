import z from 'zod'

export const AgePrivateIdentitySchema = z
  .string()
  .trim()
  .regex(
    /^AGE-SECRET-KEY-PQ-1[A-Z0-9]+$/,
    'Invalid age post-quantum private identity'
  )

export type AgePrivateIdentity = z.infer<typeof AgePrivateIdentitySchema>

export const AgePublicRecipientSchema = z
  .string()
  .trim()
  .regex(/^age1[a-zA-Z0-9]+$/, 'Invalid age public recipient')

export type AgePublicRecipient = z.infer<typeof AgePublicRecipientSchema>
