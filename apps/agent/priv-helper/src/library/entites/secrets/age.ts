import { type Brand, NanoIdSchema } from '@repo/utils'
import z from 'zod'

export type AgeKeyId = Brand<string, 'AgeKeyId'>

export const AgeKeyIdSchema = NanoIdSchema.transform(
  (value) => value as AgeKeyId
)

export const AgeKeyEntrySchema = z.object({
  createdAt: z.iso.datetime(),
  privateIdentities: z.string(),
  publicRecipient: z.string(),
})

export type AgeKeyEntry = z.infer<typeof AgeKeyEntrySchema>

export const AgeConfigSchema = z.object({
  activeKeyId: AgeKeyIdSchema,
  keys: z.record(AgeKeyIdSchema, AgeKeyEntrySchema),
})

export type AgeConfig = z.infer<typeof AgeConfigSchema>
