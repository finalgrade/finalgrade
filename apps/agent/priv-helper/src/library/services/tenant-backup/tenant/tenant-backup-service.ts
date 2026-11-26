import { join } from 'node:path'
import {
  createNanoId,
  getByKey,
  isNewerCalVer,
  Saga,
  tryCatch,
} from '@repo/utils'
import { addDays } from 'date-fns'
import { remove } from 'fs-extra/esm'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import type { Backup } from '#priv-helper/library/entites/backup/backup.js'
import type {
  AgeKeyEntry,
  AgeKeyId,
} from '#priv-helper/library/entites/secrets/age.js'
import type { Tenant } from '#priv-helper/library/entites/tenant/tenant.js'
import { createAgeIdentity } from '#priv-helper/library/helper/age/create-identity.js'
import {
  createAgeDecryptStream,
  encryptStreamWithAge,
} from '#priv-helper/library/helper/age/helper.js'
import { ensureFileSystemEntry } from '../../../helper/create-filesystem-entry.js'
import { BackupService } from '../backup-service.js'
import type {
  CreateBackupInput,
  DeleteBackupInput,
  RestoreBackupInput,
} from './dto/input.js'

export class TenantBackupService extends BackupService {
  private async getBackupStagingDir(tenant: Tenant): Promise<string> {
    const tenantDir = FILE_SYSTEM_ENTRIES.tenants.tenantAppDir(tenant.id).path
    const contract = await this.ctx.appContracts.get(tenant.appVersion)
    return contract.backupStagingDir(tenantDir)
  }

  // the staging dir is controlled by the tenant, so it is only touched with tenant privileges
  private async clearBackupStagingDir(tenant: Tenant): Promise<void> {
    await this.ctx.tenantFs.remove({
      path: await this.getBackupStagingDir(tenant),
      tenantId: tenant.id,
    })
  }

  private async getLocalPrivateIdentity(backup: Backup): Promise<string> {
    const rootSecrets = await this.ctx.store.secrets.root.get()

    const ageKey = getByKey(rootSecrets?.age?.keys, backup.keyId)

    if (!rootSecrets?.age?.activeKeyId || !ageKey) {
      await this.audit(`Failed to restore backup ${backup.id}`, {
        action: {
          result: {
            reason: {
              type: 'age-key-missing',
            },
            type: 'failure',
          },
          tenantId: backup.tenantId,
          type: 'tenant.backup.restore',
        },
        entityId: backup.id,
        entityType: 'backup',
      })

      throw new Error(`Age key with id ${backup.keyId} not found`)
    }

    return ageKey.privateIdentities
  }

  public async generateAgeKeys(masterPublicRecipient?: string): Promise<void> {
    const rootSecrets = await this.ctx.store.secrets.root.get()

    const masterKey =
      (await this.getMasterPublicRecipient()) ?? masterPublicRecipient?.trim()

    if (!masterKey) {
      throw new Error(
        'Cannot set master public recipient to an empty value. Please provide a valid master public recipient.'
      )
    }

    const { publicRecipient, secretIdentity } = await createAgeIdentity()

    const nextAgeKeyId = createNanoId<AgeKeyId>()

    await this.ctx.store.secrets.root.set({
      age: {
        activeKeyId: nextAgeKeyId,
        keys: {
          ...rootSecrets?.age?.keys,
          [nextAgeKeyId]: {
            createdAt: new Date().toISOString(),
            privateIdentities: secretIdentity,
            publicRecipient,
          } satisfies AgeKeyEntry,
        },
      },
      sharedSecret: rootSecrets?.sharedSecret ?? '',
    })

    await this.setMasterPublicRecipient(masterKey)
  }

  public async create(input: CreateBackupInput): Promise<void> {
    const tenant = await this.ctx.store.tenants.getById(input.tenantId)

    if (!tenant) {
      await this.audit(`Failed to create backup for tenant ${input.tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-not-found',
            },
            type: 'failure',
          },
          tenantId: input.tenantId,
          type: 'tenant.backup.create',
        },
        entityId: input.backupId,
        entityType: 'backup',
      })

      throw new Error(`Tenant with id ${input.tenantId} not found`)
    }

    const backup = await this.ctx.store.backups.getById(input.backupId)

    if (backup) {
      await this.audit(`Failed to create backup ${input.backupId}`, {
        action: {
          result: {
            reason: {
              type: 'backup-failed',
            },
            type: 'failure',
          },
          tenantId: input.tenantId,
          type: 'tenant.backup.create',
        },
        entityId: input.backupId,
        entityType: 'backup',
      })

      throw new Error(`Backup with id ${input.backupId} already exists`)
    }

    const backupStagingDir = await this.getBackupStagingDir(tenant)

    await using cleanup = new AsyncDisposableStack()

    cleanup.defer(async () => {
      await this.clearBackupStagingDir(tenant)
    })

    let rootSecrets = await this.ctx.store.secrets.root.get()

    const masterPublicRecipient = await this.getMasterPublicRecipient()

    if (!masterPublicRecipient) {
      throw new Error(
        'Cannot create backup without a master public recipient. Please set the master public recipient first.'
      )
    }

    if (!rootSecrets?.age?.activeKeyId) {
      await this.generateAgeKeys()
      rootSecrets = await this.ctx.store.secrets.root.get()
    }

    const activeAgeKeyId = rootSecrets?.age?.activeKeyId
    const ageKey = getByKey(rootSecrets?.age?.keys, activeAgeKeyId)

    if (!ageKey || !activeAgeKeyId) {
      await this.audit(`Failed to create backup for tenant ${input.tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'age-key-missing',
            },
            type: 'failure',
          },
          tenantId: input.tenantId,
          type: 'tenant.backup.create',
        },
        entityId: input.backupId,
        entityType: 'backup',
      })

      throw new Error('Failed to get age key')
    }

    const saga = new Saga()

    saga.addStep('create backup', {
      apply: async () => {
        const result = await tryCatch(() =>
          this.ctx.processManager.createBackup(input.tenantId)
        )

        if (result.error) {
          throw new Error(`Failed to create backup: ${result.error.message}`, {
            cause: result.error,
          })
        }
      },
      compensate: async () => {
        await this.clearBackupStagingDir(tenant)
      },
    })

    saga.addStep('find backup file', {
      apply: async () => {
        const backupFiles = await this.ctx.tenantFs.listFiles({
          dirPath: backupStagingDir,
          tenantId: input.tenantId,
        })

        if (backupFiles.length !== 1) {
          throw new Error(
            `Expected exactly one backup file, but found ${backupFiles.length}`
          )
        }

        const targetBackupFile = FILE_SYSTEM_ENTRIES.tenants.tenantBackupFile(
          input.tenantId,
          input.backupId
        )

        await ensureFileSystemEntry(
          FILE_SYSTEM_ENTRIES.tenants.tenantBackupsDir(input.tenantId)
        )

        await ensureFileSystemEntry(
          FILE_SYSTEM_ENTRIES.tenants.tenantBackupDir(
            input.tenantId,
            input.backupId
          )
        )

        const encryptResult = await tryCatch(async () =>
          encryptStreamWithAge({
            input: await this.ctx.tenantFs.readFile({
              filePath: join(backupStagingDir, backupFiles[0]),
              tenantId: input.tenantId,
            }),
            outputFilePath: targetBackupFile.path,
            publicRecipients: [masterPublicRecipient, ageKey.publicRecipient],
          })
        )

        if (encryptResult.error) {
          await remove(targetBackupFile.path)

          throw new Error(
            `Failed to encrypt backup: ${encryptResult.error.message}`,
            { cause: encryptResult.error }
          )
        }

        await ensureFileSystemEntry(targetBackupFile)
      },
      compensate: async () => {
        // no compensation for this step
      },
    })

    saga.addStep('store backup metadata', {
      apply: async () => {
        await this.ctx.store.backups.create({
          appVersion: tenant.appVersion,
          createdAt: new Date(),
          encryptedWith: 'age-v2',
          id: input.backupId,
          keyId: activeAgeKeyId,
          tenantId: input.tenantId,
        })
      },
      compensate: async () => {
        await this.ctx.store.backups.delete(input.backupId)
      },
    })

    const result = await tryCatch(() => saga.execute())

    if (result.error) {
      await this.audit(`Failed to create backup ${input.backupId}`, {
        action: {
          result: {
            reason: {
              type: 'backup-failed',
            },
            type: 'failure',
          },
          tenantId: input.tenantId,
          type: 'tenant.backup.create',
        },
        entityId: input.backupId,
        entityType: 'backup',
      })

      throw result.error
    }

    await this.audit(
      `Created backup ${input.backupId} for tenant ${input.tenantId}`,
      {
        action: {
          result: {
            type: 'success',
          },
          tenantId: input.tenantId,
          type: 'tenant.backup.create',
        },
        entityId: input.backupId,
        entityType: 'backup',
      }
    )
  }

  public async restore(input: RestoreBackupInput): Promise<void> {
    const backup = await this.ctx.store.backups.getById(input.backupId)

    if (!backup) {
      await this.audit(`Failed to restore backup ${input.backupId}`, {
        action: {
          result: {
            reason: {
              type: 'backup-not-found',
            },
            type: 'failure',
          },
          tenantId: '' as Tenant['id'],
          type: 'tenant.backup.restore',
        },
        entityId: input.backupId,
        entityType: 'backup',
      })

      throw new Error(`Backup with id ${input.backupId} not found`)
    }

    const tenant = await this.ctx.store.tenants.getById(backup.tenantId)

    if (!tenant) {
      await this.audit(`Failed to restore backup ${backup.id}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-not-found',
            },
            type: 'failure',
          },
          tenantId: backup.tenantId,
          type: 'tenant.backup.restore',
        },
        entityId: backup.id,
        entityType: 'backup',
      })

      throw new Error(`Tenant with id ${backup.tenantId} not found`)
    }

    if (isNewerCalVer(backup.appVersion, tenant.appVersion)) {
      await this.audit(`Failed to restore backup ${backup.id}`, {
        action: {
          result: {
            reason: {
              type: 'backup-app-version-is-newer',
            },
            type: 'failure',
          },
          tenantId: backup.tenantId,
          type: 'tenant.backup.restore',
        },
        entityId: backup.id,
        entityType: 'backup',
      })

      throw new Error(
        `Backup ${backup.id} was created with app version ${backup.appVersion}, which is newer than ${tenant.appVersion}`
      )
    }

    const outputBackupFile = FILE_SYSTEM_ENTRIES.tenants.tenantBackupFile(
      backup.tenantId,
      backup.id
    )

    const privateIdentities = input.privateIdentity
      ? [input.privateIdentity]
      : [await this.getLocalPrivateIdentity(backup)]

    const backupStagingDir = await this.getBackupStagingDir(tenant)
    const contract = await this.ctx.appContracts.get(tenant.appVersion)
    await this.clearBackupStagingDir(tenant)

    await using cleanup = new AsyncDisposableStack()

    cleanup.defer(async () => {
      await this.clearBackupStagingDir(tenant)
    })

    const saga = new Saga()

    saga.addStep('decrypt backup file', {
      apply: async () => {
        const result = await tryCatch(async () =>
          this.ctx.tenantFs.writeFile({
            filePath: join(backupStagingDir, contract.backupFileName()),
            source: await createAgeDecryptStream({
              inputFilePath: outputBackupFile.path,
              privateIdentities,
            }),
            tenantId: backup.tenantId,
          })
        )

        if (result.error) {
          await this.audit(`Failed to decrypt backup ${backup.id}`, {
            action: {
              result: {
                reason: {
                  type: 'backup-decrypt-failed',
                },
                type: 'failure',
              },
              tenantId: backup.tenantId,
              type: 'tenant.backup.restore',
            },
            entityId: backup.id,
            entityType: 'backup',
          })

          throw new Error(`Failed to decrypt backup: ${result.error.message}`, {
            cause: result.error,
          })
        }
      },
      compensate: async () => {
        await this.clearBackupStagingDir(tenant)
      },
    })

    saga.addStep('stop tenant', {
      apply: async () => {
        await this.ctx.processManager.stop(backup.tenantId)
      },
      compensate: async () => {
        await this.ctx.processManager.start(backup.tenantId)
      },
    })

    saga.addStep('restore backup', {
      apply: async () => {
        // restore with process manager
        const result = await tryCatch(() =>
          this.ctx.processManager.restoreBackup(backup.tenantId)
        )

        if (result.error) {
          await this.audit(`Failed to restore backup ${backup.id}`, {
            action: {
              result: {
                reason: {
                  type: 'backup-restore-failed',
                },
                type: 'failure',
              },
              tenantId: backup.tenantId,
              type: 'tenant.backup.restore',
            },
            entityId: backup.id,
            entityType: 'backup',
          })

          throw new Error(`Failed to restore backup: ${result.error.message}`, {
            cause: result.error,
          })
        }
      },
      compensate: async () => {
        // no compensation for restore, as it may have side effects
      },
    })

    saga.addStep('start tenant', {
      apply: async () => {
        await this.ctx.processManager.start(backup.tenantId)
      },
      compensate: async () => {
        // no compensation for start
      },
    })

    await saga.execute()

    await this.audit(`Restored backup ${backup.id}`, {
      action: {
        result: {
          type: 'success',
        },
        tenantId: backup.tenantId,
        type: 'tenant.backup.restore',
      },
      entityId: backup.id,
      entityType: 'backup',
    })
  }

  public async delete({ backupId }: DeleteBackupInput): Promise<void> {
    const backup = await this.ctx.store.backups.getById(backupId)

    if (!backup) {
      await this.audit(`Failed to delete backup ${backupId}`, {
        action: {
          result: {
            reason: {
              type: 'backup-not-found',
            },
            type: 'failure',
          },
          tenantId: '' as Tenant['id'],
          type: 'tenant.backup.delete',
        },
        entityId: backupId,
        entityType: 'backup',
      })

      throw new Error(`Backup with id ${backupId} not found`)
    }

    if (backup.tenantId !== null) {
      await remove(
        FILE_SYSTEM_ENTRIES.tenants.tenantBackupDir(backup.tenantId, backup.id)
          .path
      )
    }

    await this.ctx.store.backups.delete(backup.id)

    await this.audit(`Deleted backup ${backup.id}`, {
      action: {
        result: {
          type: 'success',
        },
        tenantId: backup.tenantId,
        type: 'tenant.backup.delete',
      },
      entityId: backup.id,
      entityType: 'backup',
    })
  }

  public async deleteExpiredBackups(): Promise<void> {
    const tenants = await this.ctx.store.tenants.getAll()
    const tenantIds = tenants.map((tenant) => tenant.id)

    const { tenantBackup_maxBackupDays } = await this.ctx.store.settings.get()

    const oldestDate = addDays(new Date(), -tenantBackup_maxBackupDays)

    const localBackups = await this.ctx.store.backups.getAll()

    // delete backups that are older than maxBackupDays or not associated with any tenant
    const backupsToDelete = localBackups.filter((backup) => {
      return (
        new Date(backup.createdAt) < oldestDate ||
        !tenantIds.includes(backup.tenantId)
      )
    })

    await Promise.all(
      backupsToDelete.map((backup) =>
        this.delete({
          backupId: backup.id,
        })
      )
    )
  }
}
