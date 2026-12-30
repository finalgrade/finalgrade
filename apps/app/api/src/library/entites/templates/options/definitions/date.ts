import z from 'zod'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const DateOptionTypeSchema = z.object({
  defaultValue: IsoDateSchema.nullable(),
  required: z.boolean().optional(),
  type: z.literal('date'),
})
