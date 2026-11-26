import { dirname, join } from 'node:path'
import { FILE_SYSTEM_ENTRIES } from '@repo/priv-helper/library/constant/paths/filesystem-entries.js'
import type { Backup } from '@repo/priv-helper/library/entites/backup/backup.js'
import { createBackupId } from '@repo/priv-helper/library/entites/backup/backup-id.js'
import type { Tenant } from '@repo/priv-helper/library/entites/tenant/tenant.js'
import type { AgePrivateIdentity } from '@repo/priv-helper/library/helper/age/types.js'
import { ensureFileSystemEntry } from '@repo/priv-helper/library/helper/create-filesystem-entry.js'
import { isNewerCalVer, SystemError, tryCatch } from '@repo/utils'
import { move, remove } from 'fs-extra/esm'
import { S3BackupStorage } from '../../helper/s3-backup-storage.js'
import { Service } from '../service.js'
import { type S3Backup, S3BackupSchema } from './dto/backup.js'
import type { BackupOutput } from './dto/output.js'

type TenantBackupStorage = S3BackupStorage<S3Backup, 'tenantId' | 'id'>

export class TenantBackupService extends Service {
  private async getTenantS3Credentials() {
    const agentSecrets = await this.ctx.store.secrets.agent.get()

    if (!agentSecrets) {
      return null
    }

    const { tenantBackupS3Secrets: tenantBackupS3Config } = agentSecrets

    if (
      !tenantBackupS3Config?.accessKeyId ||
      !tenantBackupS3Config?.secretAccessKey
    ) {
      this.ctx.logger.warn(
        'S3 backup storage config is incomplete. Skipping S3 upload.'
      )
      return null
    }

    const { tenantBackup_s3Config } = await this.ctx.store.settings.get()

    const s3Config = tenantBackup_s3Config

    if (!s3Config?.bucketName || !s3Config?.endpoint) {
      this.ctx.logger.warn(
        'S3 backup storage config is incomplete. Skipping S3 upload.'
      )
      return null
    }

    return {
      accessKeyId: tenantBackupS3Config.accessKeyId,
      bucketName: s3Config.bucketName,
      endpoint: s3Config.endpoint,
      prefix: s3Config.prefix,
      secretAccessKey: tenantBackupS3Config.secretAccessKey,
    }
  }

  private async getS3Client(): Promise<TenantBackupStorage | null> {
    const s3Config = await this.getTenantS3Credentials()

    if (!s3Config) {
      return null
    }

    return new S3BackupStorage({
      accessKeyId: s3Config.accessKeyId,
      bucketName: s3Config.bucketName,
      endpoint: s3Config.endpoint,
      keyFields: ['tenantId', 'id'],
      keyPrefix: s3Config.prefix,
      metadataSchema: S3BackupSchema,
      rootDir: 'backups',
      secretAccessKey: s3Config.secretAccessKey,
    })
  }

  public create = async (tenantId: Tenant['id']): Promise<BackupOutput> => {
    const backupId = createBackupId()

    try {
      await this.ctx.privilegedHelper.createTenantBackup({
        backupId,
        tenantId,
      })

      const backup = await this.ctx.store.backups.getById(backupId)

      if (!backup) {
        throw new Error(`Failed to create backup for tenant ${tenantId}.`)
      }

      await this.uploadToS3(backup)

      await this.deleteExpired()

      await this.audit(`Created backup ${backup.id} for tenant ${tenantId}`, {
        action: {
          result: {
            type: 'success',
          },
          tenantId,
          type: 'tenant.backup.create',
        },
        entityId: backup.id,
        entityType: 'backup',
      })

      return {
        appVersion: backup.appVersion,
        createdAt: backup.createdAt.toISOString(),
        id: backup.id,
        location: 'local',
      }
    } catch (error) {
      await this.audit(`Failed to create backup for tenant ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'backup-failed',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.backup.create',
        },
        entityId: backupId,
        entityType: 'backup',
      })

      throw error
    }
  }

  public async restoreLocalBackup({
    backupId,
    privateIdentity,
  }: {
    backupId: Backup['id']
    privateIdentity?: AgePrivateIdentity // only needed when the local age keys are lost (disaster recovery)
  }): Promise<void> {
    await this.ctx.privilegedHelper.restoreTenantBackup({
      backupId,
      privateIdentity,
    })
  }

  public async restoreLatestFromS3({
    privateIdentity,
    tenantId,
  }: {
    privateIdentity: AgePrivateIdentity
    tenantId: Tenant['id']
  }): Promise<Backup['id']> {
    const s3Backups = (await this.list(tenantId))
      .filter((backup) => backup.location === 's3')
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))

    const [latestBackup] = s3Backups

    if (!latestBackup) {
      throw new SystemError(
        `No backup found in S3 for tenant ${tenantId}.`,
        'NOT_FOUND'
      )
    }

    await this.downloadFromS3({ backupId: latestBackup.id, tenantId })
    await this.restoreLocalBackup({
      backupId: latestBackup.id,
      privateIdentity,
    })

    return latestBackup.id
  }

  public async hasS3Config(): Promise<boolean> {
    return (await this.getTenantS3Credentials()) !== null
  }

  private async uploadToS3(backup: Backup): Promise<void> {
    const tenant = await this.ctx.store.tenants.getById(backup.tenantId)

    if (!tenant) {
      throw new SystemError(
        `Tenant with ID ${backup.tenantId} not found.`,
        'NOT_FOUND'
      )
    }

    const backupFilePath = FILE_SYSTEM_ENTRIES.tenants.tenantBackupFile(
      backup.tenantId,
      backup.id
    ).path

    using s3Client = await this.getS3Client()

    if (!s3Client) {
      this.ctx.logger.warn(
        `S3 backup storage config is incomplete. Skipping upload of backup ${backup.id} for tenant ${tenant.id}.`
      )
      return
    }

    const remoteBackupResult = await tryCatch(() =>
      s3Client.upload({
        encryptedFilePath: backupFilePath,
        metadata: {
          appVersion: backup.appVersion,
          createdAt: backup.createdAt.toISOString(),
          encryptedWith: backup.encryptedWith,
          id: backup.id,
          keyId: backup.keyId,
          tenantId: backup.tenantId,
        },
        objectMetadata: {
          backupId: backup.id,
          createdAt: backup.createdAt.toISOString(),
          encryptedWith: backup.encryptedWith,
          keyId: backup.keyId,
          tenantId: backup.tenantId,
        },
      })
    )

    if (remoteBackupResult.error) {
      await this.audit(`Failed to upload backup ${backup.id} to S3`, {
        action: {
          result: {
            reason: {
              type: 'upload-failed',
            },
            type: 'failure',
          },
          tenantId: backup.tenantId,
          type: 'tenant.backup.remote-upload',
        },
        entityId: backup.id,
        entityType: 'backup',
      })

      return
    }

    await this.audit(`Uploaded backup ${backup.id} to S3`, {
      action: {
        result: {
          type: 'success',
        },
        tenantId: backup.tenantId,
        type: 'tenant.backup.remote-upload',
      },
      entityId: backup.id,
      entityType: 'backup',
    })
  }

  public async list(tenantId: Tenant['id']): Promise<BackupOutput[]> {
    const tenant = await this.ctx.store.tenants.getById(tenantId)

    if (!tenant) {
      throw new SystemError(
        `Tenant with ID ${tenantId} not found.`,
        'NOT_FOUND'
      )
    }

    const allBackups: BackupOutput[] = []
    const localBackups = await this.ctx.store.backups.getAll()

    localBackups.forEach((backup) => {
      if (backup.tenantId !== tenantId) {
        return
      }
      allBackups.push({
        appVersion: backup.appVersion,
        createdAt: backup.createdAt.toISOString(),
        id: backup.id,
        location: 'local',
      })
    })

    const s3Backups = await this.listS3Backups(tenantId)

    s3Backups.forEach((backup) => {
      allBackups.push({
        appVersion: backup.appVersion,
        createdAt: backup.createdAt.toISOString(),
        id: backup.id,
        location: 's3',
      })
    })

    const backupsWithoutNewerAppVersions = allBackups.filter(
      (backup) => isNewerCalVer(backup.appVersion, tenant.appVersion) === false
    )

    return backupsWithoutNewerAppVersions
  }

  private async listS3Backups(tenantId: Tenant['id']): Promise<Backup[]> {
    const tenant = await this.ctx.store.tenants.getById(tenantId)

    if (!tenant) {
      throw new SystemError(
        `Tenant with ID ${tenantId} not found.`,
        'NOT_FOUND'
      )
    }

    const s3BackupStorageConfig = await this.getTenantS3Credentials()

    if (!s3BackupStorageConfig) {
      return []
    }

    using s3Client = await this.getS3Client()

    if (!s3Client) {
      this.ctx.logger.warn(
        `S3 backup storage config is incomplete. Skipping listing of backups for tenant ${tenant.id}.`
      )
      return []
    }

    const list = await s3Client.list({
      tenantId: tenant.id,
    })

    if (list.length >= 1000) {
      this.ctx.logger.warn(
        `There are ${list.length} backups in S3 for ${tenant.id || 'your school'}. This is the maximum number of backups that can be listed. If you have more backups, consider deleting old ones to avoid hitting this limit.`
      )
    }

    return list.map((backup) => ({
      ...backup,
      createdAt: new Date(backup.createdAt),
    }))
  }

  public async downloadFromS3({
    backupId,
    tenantId,
  }: {
    backupId: Backup['id']
    tenantId: Tenant['id']
  }): Promise<void> {
    const result = await tryCatch(async () => {
      using s3Client = await this.getS3Client()

      if (!s3Client) {
        throw new SystemError(
          `S3 backup storage config is incomplete. Cannot download backup ${backupId} for tenant ${tenantId}.`,
          'BAD_REQUEST'
        )
      }

      await ensureFileSystemEntry(
        FILE_SYSTEM_ENTRIES.tenants.tenantBackupsDir(tenantId)
      )
      await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.tempDir)

      const tempDir = join(FILE_SYSTEM_ENTRIES.agent.tempDir.path, backupId)

      await using cleanup = new AsyncDisposableStack()

      cleanup.defer(async () => {
        await remove(tempDir)
      })

      const { encryptedFilePath, metadata: backup } = await s3Client.download({
        fileName: `${backupId}.backup.age`,
        key: { id: backupId, tenantId },
        outDir: tempDir,
      })

      if (backup.id !== backupId || backup.tenantId !== tenantId) {
        throw new Error(
          'Downloaded backup does not match expected ID or tenant ID'
        )
      }

      this.ctx.logger.info(`Downloaded backup ${backupId}`)

      const targetBackupFilePath = FILE_SYSTEM_ENTRIES.tenants.tenantBackupFile(
        tenantId,
        backupId
      ).path

      await move(encryptedFilePath, targetBackupFilePath)

      this.ctx.logger.info(`Moved backup ${backupId} to local storage`)

      const created = await tryCatch(() =>
        this.ctx.store.backups.create({
          appVersion: backup.appVersion,
          createdAt: new Date(backup.createdAt),
          encryptedWith: backup.encryptedWith,
          id: backupId,
          keyId: backup.keyId,
          tenantId: backup.tenantId,
        })
      )

      if (created.error) {
        await remove(dirname(targetBackupFilePath))

        throw created.error
      }
    })

    if (result.error) {
      await this.audit(`Failed to download backup ${backupId} from S3`, {
        action: {
          result: {
            reason: {
              type: 'download-failed',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.backup.remote-download',
        },
        entityId: backupId,
        entityType: 'backup',
      })

      throw result.error
    }

    await this.audit(`Downloaded backup ${backupId} from S3`, {
      action: {
        result: {
          type: 'success',
        },
        tenantId,
        type: 'tenant.backup.remote-download',
      },
      entityId: backupId,
      entityType: 'backup',
    })
  }

  public async deleteExpired(): Promise<void> {
    await this.ctx.privilegedHelper.deleteExpiredTenantBackups()
  }

  public async delete(backupId: Backup['id']): Promise<void> {
    await this.ctx.privilegedHelper.deleteTenantBackup({
      backupId,
    })
  }

  public async createTenantBackups(): Promise<void> {
    const tenants = await this.ctx.store.tenants.getAll()
    const backups = await this.ctx.store.backups.getAll({
      createdAtDay: new Date(),
    })

    const backupByTenantMap = new Map<Tenant['id'], Backup>()

    backups.forEach((backup) => {
      backupByTenantMap.set(backup.tenantId, backup)
    })

    for (const tenant of tenants) {
      const tenantBackup = backupByTenantMap.get(tenant.id)

      if (tenantBackup) {
        this.ctx.logger.info(
          `Backup for tenant ${tenant.id} already exists for today. Skipping backup creation.`
        )
        continue
      }

      try {
        await this.create(tenant.id)
      } catch (error) {
        this.ctx.logger.error(
          `Failed to create backup for tenant ${tenant.id}:`,
          error as Error
        )
      }
    }
  }

  public async cleanUp(): Promise<void> {
    await this.deleteExpired()
  }

  public async hasMasterPublicRecipient(): Promise<boolean> {
    return this.ctx.privilegedHelper.hasMasterPublicRecipient()
  }

  public async setMasterPublicRecipient(
    publicRecipient: string
  ): Promise<void> {
    await this.ctx.privilegedHelper.generateTenantBackupAgeKeys({
      masterPublicRecipient: publicRecipient,
    })
  }
}
