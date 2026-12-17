import { VersionedSchema } from '@repo/utils'
import z from 'zod'
import { SigningKeyIdSchema } from './signing-key-id.js'

export const LicenseTokenSchema = new VersionedSchema(
  'v1',
  z
    .object({
      createdAt: z.iso.datetime(),
      expiresAt: z.iso.datetime(),
      grants: z
        .object({
          // features: z.array(z.string()).length(0),
          maxTenants: z.number().int().positive().min(1),
        })
        .strict(),
      issuedAt: z.iso.datetime(),
      productId: z.literal('finalgrade'),
    })
    .strict()
)

export type LicenseToken = z.infer<typeof LicenseTokenSchema.currentSchema>

export const SignedLicenseTokenSchema = new VersionedSchema(
  'v1',
  z
    .object({
      id: z.uuid(),
      signature: z
        .object({
          algorithm: z.enum(['ml-dsa-65']),
          signingKeyId: SigningKeyIdSchema,
          value: z.string(),
        })
        .strict(),
      signed: z.string(),
    })
    .strict()
)

export type SignedLicenseToken = z.infer<
  typeof SignedLicenseTokenSchema.currentSchema
>
