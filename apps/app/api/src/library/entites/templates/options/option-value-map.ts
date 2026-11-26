import z from 'zod'
import { OptionIdSchema } from './option-id.js'

export const ResolvedOptionValueMapSchema = z.record(
  OptionIdSchema,
  z.unknown()
)

export type ResolvedOptionValueMap = z.infer<
  typeof ResolvedOptionValueMapSchema
>
