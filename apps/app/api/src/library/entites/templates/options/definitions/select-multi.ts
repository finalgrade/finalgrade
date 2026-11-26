import z from 'zod'

export const MultiSelectOptionTypeValueSchema = z.array(z.string())

export const MultiSelectOptionTypeSchema = z.object({
  defaultValue: MultiSelectOptionTypeValueSchema,
  options: z.array(z.object({ label: z.string(), value: z.string() })),
  type: z.literal('multi-select'),
})
