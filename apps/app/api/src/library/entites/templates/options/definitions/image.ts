import z from 'zod'

export const ImageOptionTypeValueSchema = z.string()

export const ImageOptionTypeSchema = z.object({
  type: z.literal('image'),
})
