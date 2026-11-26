import z from 'zod'
import { OptionIdSchema } from './option-id.js'

export const OptionValueOverrideSchema = z.object({
  //cleared: z.boolean(), // indicates that the option value has been resetted by the user
  value: z.unknown(),
})

export type OptionValueOverride = z.infer<typeof OptionValueOverrideSchema>

export const OptionValueOverrideMapSchema = z.record(
  OptionIdSchema,
  OptionValueOverrideSchema
)

export type OptionValueOverrideMap = z.infer<
  typeof OptionValueOverrideMapSchema
>
