import z from 'zod'

// when type is not recognized, fallback to this
export const ParsingErrorOptionTypeSchema = z.object({
  type: z.literal('option-type-parsing-error-fallback'),
})
