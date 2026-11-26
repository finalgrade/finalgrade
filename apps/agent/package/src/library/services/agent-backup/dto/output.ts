import { AgentBackupIdSchema } from '@repo/priv-helper/library/entites/agent-backup/agent-backup-id.js'
import { CalVerSchema } from '@repo/utils'
import z from 'zod'

export const AgentBackupOutputSchema = z.object({
  agentVersion: CalVerSchema,
  createdAt: z.iso.datetime(),
  id: AgentBackupIdSchema,
})

export type AgentBackupOutput = z.infer<typeof AgentBackupOutputSchema>
