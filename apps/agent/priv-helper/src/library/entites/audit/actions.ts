import z from 'zod'
import { TenantIdSchema } from '../tenant/tenant.js'

const TenantCreateAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-provision-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.create'),
})

const TenantDeleteAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('tenant-provision-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.delete'),
})

const TenantPurgeAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('failed'),
        }),
        z.object({
          type: z.literal('tenant-not-deleted'),
        }),
        z.object({
          type: z.literal('tenant-within-grace-period'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.purge'),
})

const TenantUndeleteAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('tenant-provision-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.undelete'),
})

const TenantBackupCreateAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('backup-failed'),
        }),
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('age-key-missing'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.backup.create'),
})

const TenantBackupDeleteAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('backup-not-found'),
        }),
        z.object({
          type: z.literal('tenant-not-found'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.backup.delete'),
})

const TenantBackupRestoreAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('backup-not-found'),
        }),
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('age-key-missing'),
        }),
        z.object({
          type: z.literal('backup-restore-failed'),
        }),
        z.object({
          type: z.literal('backup-decrypt-failed'),
        }),
        z.object({
          type: z.literal('backup-app-version-is-newer'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.backup.restore'),
})

const TenantBackupRemoteUploadAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('s3-config-incomplete'),
        }),
        z.object({
          type: z.literal('upload-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.backup.remote-upload'),
})

const TenantBackupRemoteDownloadAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('s3-config-incomplete'),
        }),
        z.object({
          type: z.literal('download-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.backup.remote-download'),
})

const TenantServerStartAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('tenant-app-version-not-provided'),
        }),
        z.object({
          type: z.literal('start-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.server.start'),
})

const TenantServerStopAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('tenant-not-found'),
        }),
        z.object({
          type: z.literal('stop-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  tenantId: TenantIdSchema,
  type: z.literal('tenant.server.stop'),
})

const AgentServiceStartAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('service-start-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.service.start'),
})

const AgentServiceStopAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('service-stop-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.service.stop'),
})

const AgentSettingsChangeAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      settingsJson: z.string(),
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('settings-update-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.settings.change'),
})

const AgentAppInstallAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('app-install-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.app.install'),
})

const AgentReleaseManifestUpdateAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('release-manifest-download-failed'),
        }),
        z.object({
          type: z.literal('release-manifest-too-large'),
        }),
        z.object({
          type: z.literal('release-manifest-verify-failed'),
        }),
        z.object({
          type: z.literal('release-manifest-outdated-sequence-number'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.releasemanifest.update'),
})

const AgentBackupCreateAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('backup-failed'),
        }),
        z.object({
          type: z.literal('master-public-recipient-missing'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.backup.create'),
})

const AgentBackupRestoreAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('system-not-empty'),
        }),
        z.object({
          type: z.literal('backup-not-found'),
        }),
        z.object({
          type: z.literal('backup-decrypt-failed'),
        }),
        z.object({
          type: z.literal('backup-agent-version-is-newer'),
        }),
        z.object({
          type: z.literal('backup-restore-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.backup.restore'),
})

const AgentBackupRemoteUploadAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('s3-config-incomplete'),
        }),
        z.object({
          type: z.literal('upload-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.backup.remote-upload'),
})

const AgentBackupRemoteDownloadAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('s3-config-incomplete'),
        }),
        z.object({
          type: z.literal('download-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('agent.backup.remote-download'),
})

const InvalidAuditActionSchema = z.object({
  raw: z.unknown().optional(),
  type: z.literal('invalid-audit-action'),
})

export const AuditActionSchema = z
  .discriminatedUnion('type', [
    TenantCreateAction,
    TenantDeleteAction,
    TenantPurgeAction,
    TenantUndeleteAction,
    TenantBackupCreateAction,
    TenantBackupDeleteAction,
    TenantBackupRestoreAction,
    TenantBackupRemoteUploadAction,
    TenantBackupRemoteDownloadAction,
    TenantServerStartAction,
    TenantServerStopAction,
    AgentServiceStartAction,
    AgentServiceStopAction,
    AgentSettingsChangeAction,
    AgentAppInstallAction,
    AgentReleaseManifestUpdateAction,
    AgentBackupCreateAction,
    AgentBackupRestoreAction,
    AgentBackupRemoteUploadAction,
    AgentBackupRemoteDownloadAction,
    InvalidAuditActionSchema,
  ])
  .catch(
    (d) =>
      ({
        raw: d.value,
        type: 'invalid-audit-action',
      }) as const
  )

export type AuditAction = z.infer<typeof AuditActionSchema>

export const AnyAuditActionSchema = z.looseObject({
  type: z.string(),
})

export type AnyAuditAction = z.infer<typeof AnyAuditActionSchema>
