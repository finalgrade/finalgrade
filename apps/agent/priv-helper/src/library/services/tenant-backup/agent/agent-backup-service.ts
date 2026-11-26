import { readdir, readFile, writeFile } from 'node:fs/promises'
import { isNewerCalVer, tryCatch } from '@repo/utils'
import { generateSecureRandomString } from '@repo/utils/node'
import { remove } from 'fs-extra/esm'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import { AGENT_VERSION } from '#priv-helper/library/constant/version.js'
import { AgentBackupSchema } from '#priv-helper/library/entites/agent-backup/agent-backup.js'
import { SettingsSchema } from '#priv-helper/library/entites/settings/settings.js'
import type { Tenant } from '#priv-helper/library/entites/tenant/tenant.js'
import {
  decryptStringWithAge,
  encryptStringWithAge,
} from '#priv-helper/library/helper/age/helper.js'
import { ensureFileSystemEntry } from '#priv-helper/library/helper/create-filesystem-entry.js'
import { BackupService } from '../backup-service.js'
import type {
  CreateAgentBackupInput,
  RestoreAgentBackupInput,
} from './dto/input.js'
import type { CreateAgentBackupOutput } from './dto/output.js'

export class AgentBackupService extends BackupService {
  private async isSystemEmpty(): Promise<boolean> {
    const tenants = await this.ctx.store.tenants.getAll({
      includeDeleted: true,
    })

    const backups = await this.ctx.store.backups.getAll()

    const tenantDirs = await readdir(
      FILE_SYSTEM_ENTRIES.tenants.tenantsDir.path
    ).catch(() => [])

    return (
      tenants.length === 0 && backups.length === 0 && tenantDirs.length === 0
    )
  }

  public async create({
    agentBackupId,
  }: CreateAgentBackupInput): Promise<CreateAgentBackupOutput> {
    const masterRecipient = await this.getMasterPublicRecipient()

    if (!masterRecipient) {
      await this.audit(`Failed to create agent backup ${agentBackupId}`, {
        action: {
          result: {
            reason: { type: 'master-public-recipient-missing' },
            type: 'failure',
          },
          type: 'agent.backup.create',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw new Error(
        'Cannot create agent backup without a master public recipient. Please set the master public recipient first.'
      )
    }

    const stagingDir =
      FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingDir(agentBackupId)

    const result = await tryCatch(async () => {
      const settings = await this.ctx.store.settings.get()

      const tenants = await this.ctx.store.tenants.getAll({
        includeDeleted: true,
      })

      const createdAt = new Date().toISOString()

      const agentBackup = AgentBackupSchema.toStore({
        agentVersion: AGENT_VERSION,
        createdAt,
        id: agentBackupId,
        settingsJson: SettingsSchema.toStore(settings),
        tenants: tenants.map((tenant) => ({
          appVersion: tenant.appVersion,
          createdAt: tenant.createdAt.toISOString(),
          deletedAt: tenant.deletedAt?.toISOString() ?? null,
          displayName: tenant.displayName,
          id: tenant.id,
          port: tenant.port,
          schoolId: tenant.schoolId,
          slug: tenant.slug,
          updatedAt: tenant.updatedAt.toISOString(),
        })),
      })

      const encryptedAgentBackup = await encryptStringWithAge({
        input: agentBackup,
        publicRecipients: [masterRecipient],
      })

      await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.tempDir)
      await ensureFileSystemEntry(
        FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingRootDir
      )
      await ensureFileSystemEntry(stagingDir)

      const stagingFile =
        FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingFile(agentBackupId)

      // 'wx' fails instead of following a symlink or overwriting an existing file
      await writeFile(stagingFile.path, encryptedAgentBackup, {
        flag: 'wx',
        mode: 0o600,
      })

      await ensureFileSystemEntry(stagingFile)

      return { agentVersion: AGENT_VERSION, createdAt }
    })

    if (result.error) {
      await remove(stagingDir.path).catch(() => undefined)

      await this.audit(`Failed to create agent backup ${agentBackupId}`, {
        action: {
          result: {
            reason: { type: 'backup-failed' },
            type: 'failure',
          },
          type: 'agent.backup.create',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw result.error
    }

    await this.audit(`Created agent backup ${agentBackupId}`, {
      action: {
        result: { type: 'success' },
        type: 'agent.backup.create',
      },
      entityId: agentBackupId,
      entityType: 'agent-backup',
    })

    return result.value
  }

  public async restore({
    agentBackupId,
    masterPrivateIdentity: privateIdentity,
  }: RestoreAgentBackupInput): Promise<void> {
    const stagingFile =
      FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingFile(agentBackupId)

    const encrypted = await tryCatch(() => readFile(stagingFile.path, 'utf-8'))

    const auditRestoreFailureMessage = `Failed to restore agent backup ${agentBackupId}`

    if (encrypted.error) {
      await this.audit(auditRestoreFailureMessage, {
        action: {
          result: { reason: { type: 'backup-not-found' }, type: 'failure' },
          type: 'agent.backup.restore',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw new Error(`Agent backup ${agentBackupId} not found`, {
        cause: encrypted.error,
      })
    }

    if (!(await this.isSystemEmpty())) {
      await this.audit(auditRestoreFailureMessage, {
        action: {
          result: { reason: { type: 'system-not-empty' }, type: 'failure' },
          type: 'agent.backup.restore',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw new Error(
        'An agent backup can only be restored on an empty system. Tenant resources already exist.'
      )
    }

    const decrypted = await tryCatch(async () =>
      AgentBackupSchema.fromStore(
        await decryptStringWithAge({
          input: encrypted.value,
          privateIdentities: [privateIdentity],
        })
      )
    )

    if (decrypted.error) {
      await this.audit(auditRestoreFailureMessage, {
        action: {
          result: {
            reason: { type: 'backup-decrypt-failed' },
            type: 'failure',
          },
          type: 'agent.backup.restore',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw new Error(
        `Failed to decrypt agent backup: ${decrypted.error.message}`,
        { cause: decrypted.error }
      )
    }

    const agentBackup = decrypted.value

    if (agentBackup.id !== agentBackupId) {
      await this.audit(auditRestoreFailureMessage, {
        action: {
          result: {
            reason: { type: 'backup-restore-failed' },
            type: 'failure',
          },
          type: 'agent.backup.restore',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw new Error(
        `Agent backup id mismatch: expected ${agentBackupId}, got ${agentBackup.id}`
      )
    }

    if (isNewerCalVer(agentBackup.agentVersion, AGENT_VERSION)) {
      await this.audit(auditRestoreFailureMessage, {
        action: {
          result: {
            reason: { type: 'backup-agent-version-is-newer' },
            type: 'failure',
          },
          type: 'agent.backup.restore',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw new Error(
        `Agent backup ${agentBackupId} was created with agent version ${agentBackup.agentVersion}, which is newer than ${AGENT_VERSION}`
      )
    }

    const tenantIds = agentBackup.tenants.map((tenant) => tenant.id)

    const restored = await tryCatch(async () => {
      await this.ctx.store.tenants.upsert(
        agentBackup.tenants.map(
          (tenant) =>
            ({
              appVersion: tenant.appVersion,
              createdAt: new Date(tenant.createdAt),
              deletedAt: tenant.deletedAt ? new Date(tenant.deletedAt) : null,
              desiredState: 'stopped',
              displayName: tenant.displayName,
              id: tenant.id,
              port: tenant.port,
              // secrets are not part of the backup, so every tenant gets a new one
              proxyServerSecret: generateSecureRandomString(),
              schoolId: tenant.schoolId,
              slug: tenant.slug,
              state: tenant.deletedAt ? 'deleted' : 'provisioning',
              updatedAt: new Date(tenant.updatedAt),
            }) satisfies Tenant
        )
      )

      const settings = SettingsSchema.fromStore(agentBackup.settingsJson)

      await this.ctx.store.settings.update(settings)
    })

    if (restored.error) {
      await this.ctx.store.tenants.purge(tenantIds).catch(() => undefined)

      await this.audit(auditRestoreFailureMessage, {
        action: {
          result: {
            reason: { type: 'backup-restore-failed' },
            type: 'failure',
          },
          type: 'agent.backup.restore',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw new Error(
        `Failed to restore agent backup: ${restored.error.message}`,
        { cause: restored.error }
      )
    }

    await this.audit(`Restored agent backup ${agentBackupId}`, {
      action: {
        result: { type: 'success' },
        type: 'agent.backup.restore',
      },
      entityId: agentBackupId,
      entityType: 'agent-backup',
    })
  }
}
