import { AgentBackupIdSchema } from '@repo/priv-helper/library/entites/agent-backup/agent-backup-id.js'
import { CalVerSchema, VersionedSchema } from '@repo/utils'
import z from 'zod'

export const S3AgentBackupSchema = new VersionedSchema(
  'v1',
  z.object({
    agentVersion: CalVerSchema,
    createdAt: z.iso.datetime(),
    id: AgentBackupIdSchema,
  })
)

export type S3AgentBackup = z.infer<typeof S3AgentBackupSchema.currentSchema>
