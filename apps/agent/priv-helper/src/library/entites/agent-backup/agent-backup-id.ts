import type { Brand } from '@repo/utils'
import { BackupIdSchema } from '../backup/backup-id.js'

export type AgentBackupId = Brand<string, 'AgentBackupId'>

export const AgentBackupIdSchema = BackupIdSchema.transform(
  (value) => value as string as AgentBackupId
)
