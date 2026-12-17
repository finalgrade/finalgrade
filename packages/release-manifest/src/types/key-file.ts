import z from 'zod'

export const PublicReleaseKeySchema = z
  .object({
    algorithm: z.literal('ml-dsa-65'),
    publicKey: z.string().min(1).max(10_000),
  })
  .strict()

export type PublicReleaseKeyRecord = z.infer<typeof PublicReleaseKeySchema>

export const PrivateReleaseKeyRecordSchema = z
  .object({
    algorithm: z.literal('ml-dsa-65'),
    privateKey: z.string().min(1).max(10_000),
  })
  .strict()

export type PrivateReleaseKeyRecord = z.infer<
  typeof PrivateReleaseKeyRecordSchema
>
