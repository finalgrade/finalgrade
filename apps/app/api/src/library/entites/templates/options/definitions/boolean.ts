import z from 'zod'

export const BooleanOptionTypeSchema = z.object({
  defaultValue: z.boolean(),
  type: z.literal('boolean'),
})
