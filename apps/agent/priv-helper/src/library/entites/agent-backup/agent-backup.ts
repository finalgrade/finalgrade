import {
  CalVerSchema,
  NameSchema,
  SlugSchema,
  VersionedSchema,
} from '@repo/utils'
import z from 'zod'
import { PortSchema } from '../tenant/port.js'
import { SchoolIdSchema, TenantIdSchema } from '../tenant/tenant.js'
import { AgentBackupIdSchema } from './agent-backup-id.js'

export const AgentBackupSchema = new VersionedSchema(
  'v1',
  z.object({
    agentVersion: CalVerSchema,
    createdAt: z.iso.datetime(),
    id: AgentBackupIdSchema,
    settingsJson: z.string(),
    tenants: z
      .object({
        appVersion: CalVerSchema,
        createdAt: z.iso.datetime(),
        deletedAt: z.iso.datetime().nullable(),
        displayName: NameSchema,
        id: TenantIdSchema,
        port: PortSchema,
        schoolId: SchoolIdSchema,
        slug: SlugSchema,
        updatedAt: z.iso.datetime(),
      })
      .array(),
  })
)

export type AgentBackup = z.infer<typeof AgentBackupSchema.currentSchema>
