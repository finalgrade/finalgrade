import z from 'zod'

export const TextOptionTypeValueSchema = z.string()

export const TextOptionTypeSchema = z.object({
  defaultValue: TextOptionTypeValueSchema,
  required: z.boolean().optional(),
  type: z.literal('text'),
})
