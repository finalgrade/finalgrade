import { NameSchema } from '@repo/utils'
import z from 'zod'

export const S3ConfigSchema = z.object({
  bucketName: NameSchema,
  endpoint: z.string(),
  prefix: z.string().optional(),
})

export type S3Config = z.infer<typeof S3ConfigSchema>
