import z from 'zod'
import { AgePublicRecipientSchema } from '#priv-helper/library/helper/age/types.js'
import { SystemCheckOutputSchema } from '#priv-helper/library/services/system-check/dto/output.js'
import { createCommands } from '../../helper/create-command.js'
import { TenantIdSchema } from '../../library/entites/tenant/tenant.js'
import {
  CreateAgentBackupInputSchema,
  RestoreAgentBackupInputSchema,
} from '../../library/services/tenant-backup/agent/dto/input.js'
import { CreateAgentBackupOutputSchema } from '../../library/services/tenant-backup/agent/dto/output.js'
import {
  CreateBackupInputSchema,
  DeleteBackupInputSchema,
  RestoreBackupInputSchema,
} from '../../library/services/tenant-backup/tenant/dto/input.js'

export const commands = createCommands({
  checkSystem: {
    inputSchema: z.void(),
    outputSchema: SystemCheckOutputSchema,
  },
  createAgentBackup: {
    inputSchema: CreateAgentBackupInputSchema,
    outputSchema: CreateAgentBackupOutputSchema,
  },
  createTenantBackup: {
    inputSchema: CreateBackupInputSchema,
  },
  createTrustedReleaseManifest: {
    inputSchema: z.void(),
  },
  deleteExpiredTenantBackups: {
    inputSchema: z.void(),
  },
  deleteTenantBackup: {
    inputSchema: DeleteBackupInputSchema,
  },
  deleteUnusedAppVersions: {
    inputSchema: z.void(),
  },
  generateTenantBackupAgeKeys: {
    inputSchema: z
      .object({
        masterPublicRecipient: AgePublicRecipientSchema,
      })
      .optional(),
  },
  hasMasterPublicRecipient: {
    inputSchema: z.void(),
    outputSchema: z.boolean(),
  },
  provideTenant: {
    inputSchema: TenantIdSchema,
  },
  purgeTenant: {
    inputSchema: TenantIdSchema,
  },
  reconcileAgentDaemonService: {
    inputSchema: z.void(),
  },
  restoreAgentBackup: {
    inputSchema: RestoreAgentBackupInputSchema,
  },
  restoreTenantBackup: {
    inputSchema: RestoreBackupInputSchema,
  },
  sendHeartbeat: {
    inputSchema: z.void(),
  },
  setup: { inputSchema: z.void() },
  startTenantService: {
    inputSchema: TenantIdSchema,
  },
  stopTenantService: {
    inputSchema: TenantIdSchema,
  },
})

export const privelegedHelper = commands.client

export type PrivilegedHelper = typeof privelegedHelper
