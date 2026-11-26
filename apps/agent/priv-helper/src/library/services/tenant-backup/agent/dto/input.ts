import z from 'zod'
import { AgentBackupIdSchema } from '#priv-helper/library/entites/agent-backup/agent-backup-id.js'
import { AgePrivateIdentitySchema } from '#priv-helper/library/helper/age/types.js'

export const CreateAgentBackupInputSchema = z.object({
  agentBackupId: AgentBackupIdSchema,
})

export type CreateAgentBackupInput = z.infer<
  typeof CreateAgentBackupInputSchema
>

export const RestoreAgentBackupInputSchema = z.object({
  agentBackupId: AgentBackupIdSchema,
  masterPrivateIdentity: AgePrivateIdentitySchema,
})

export type RestoreAgentBackupInput = z.infer<
  typeof RestoreAgentBackupInputSchema
>

export const DeleteAgentBackupInputSchema = z.object({
  agentBackupId: AgentBackupIdSchema,
})

export type DeleteAgentBackupInput = z.infer<
  typeof DeleteAgentBackupInputSchema
>
