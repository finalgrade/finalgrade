import z from 'zod'

export const SingleSelectOptionTypeValueSchema = z.string()

export const SingleSelectOptionTypeSchema = z.object({
  defaultValue: SingleSelectOptionTypeValueSchema,
  options: z.array(z.object({ label: z.string(), value: z.string() })),
  type: z.literal('single-select'),
})
