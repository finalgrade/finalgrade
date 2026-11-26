import z from 'zod'

export const NumberOptionTypeValueSchema = z.number().default(0)

export const NumberOptionTypeSchema = z.object({
  defaultValue: NumberOptionTypeValueSchema,
  max: z.number().optional(),
  min: z.number().optional(),
  required: z.boolean().optional(),
  step: z.number().optional(),
  type: z.literal('number'),
})
