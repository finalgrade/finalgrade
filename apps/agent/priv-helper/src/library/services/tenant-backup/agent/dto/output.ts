import { CalVerSchema } from '@repo/utils'
import z from 'zod'

export const CreateAgentBackupOutputSchema = z.object({
  agentVersion: CalVerSchema,
  createdAt: z.iso.datetime(),
})

export type CreateAgentBackupOutput = z.infer<
  typeof CreateAgentBackupOutputSchema
>
