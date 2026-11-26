import z from 'zod'

export const S3SecretsSchema = z.object({
  accessKeyId: z.string(),
  secretAccessKey: z.string(),
})

export type S3Secrets = z.infer<typeof S3SecretsSchema>
