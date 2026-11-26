import { VersionedSchema } from '@repo/utils'
import z from 'zod'
import { AgeConfigSchema } from './age.js'
import { S3SecretsSchema } from './s3.js'

export const AgentSecretsSchema = new VersionedSchema(
  'v1',
  z.object({
    agentBackupS3Secrets: S3SecretsSchema.nullable(),
    tenantBackupS3Secrets: S3SecretsSchema.nullable(),
  })
)

export type AgentSecrets = z.infer<typeof AgentSecretsSchema.currentSchema>

export const RootSecretsSchema = new VersionedSchema(
  'v1',
  z.object({
    age: AgeConfigSchema.nullable(),
    sharedSecret: z.string(),
  })
)

export type RootSecrets = z.infer<typeof RootSecretsSchema.currentSchema>
