import { VersionedSchema } from '@repo/utils'
import z from 'zod'
import { SigningKeyIdSchema } from './signing-key-id.js'

export const PublicSigningKeysSchema = new VersionedSchema(
  'v1',
  z
    .object({
      keys: z.record(
        SigningKeyIdSchema,
        z
          .object({
            algorithm: z.literal('ml-dsa-65'),
            publicKey: z.string().min(1).max(10_000),
          })
          .strict()
      ),
    })
    .strict()
)

export type PublicSigningKeys = z.infer<
  typeof PublicSigningKeysSchema.currentSchema
>

export const PrivateSigningKeysSchema = new VersionedSchema(
  'v1',
  z
    .object({
      keys: z.record(
        SigningKeyIdSchema,
        z
          .object({
            algorithm: z.literal('ml-dsa-65'),
            privateKey: z.string().min(1).max(10_000),
          })
          .strict()
      ),
    })
    .strict()
)

export type PrivateSigningKeys = z.infer<
  typeof PrivateSigningKeysSchema.currentSchema
>
