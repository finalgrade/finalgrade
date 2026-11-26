import { join } from 'node:path'
import { SystemError, tryCatch } from '@repo/utils'
import { findOnlyFile } from '@repo/utils/node'
import { ensureDir, remove } from 'fs-extra'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
import { Service } from '../service.js'

export class BackupService extends Service {
  public create = async (): Promise<void> => {
    const backupStagingDir = this.ctx.system.paths.backupStagingDir

    await remove(backupStagingDir)
    await ensureDir(backupStagingDir)

    const backupFileName = APP_CONTRACT.backupFileName()

    const backupResult = await tryCatch(() =>
      this.ctx.backup.create({
        backupFileName,
        targetDir: backupStagingDir,
      })
    )

    if (backupResult.error) {
      await this.audit('backup creation failed', {
        action: {
          result: {
            reason: {
              type: 'backup-failed',
            },
            type: 'failure',
          },
          type: 'backup.create',
        },
        entityId: null,
        entityType: 'backup',
      })

      throw new Error('Failed to create backup', {
        cause: backupResult.error,
      })
    }

    await this.audit(`Created a new backup: ${backupFileName}`, {
      action: {
        result: {
          type: 'success',
        },
        type: 'backup.create',
      },
      entityId: backupFileName,
      entityType: 'backup',
    })
  }

  private async getStagingBackupFilePath(): Promise<string> {
    const backupStagingDir = this.ctx.system.paths.backupStagingDir

    const backupFileName = await findOnlyFile(backupStagingDir)

    if (!backupFileName) {
      throw new SystemError(
        'No backup file found in the staging directory',
        'NOT_FOUND'
      )
    }

    return join(backupStagingDir, backupFileName)
  }

  public async verify(): Promise<void> {
    const backupFilePath = await this.getStagingBackupFilePath()

    await this.ctx.backup.verify(backupFilePath)
  }

  public async restore(): Promise<void> {
    if (await this.ctx.system.isServerRunning()) {
      throw new SystemError(
        'Cannot restore backup while the server is running. Please stop the server before restoring a backup.',
        'FORBIDDEN'
      )
    }

    const backupFilePath = await this.getStagingBackupFilePath()

    await this.ctx.backup.restore(backupFilePath)

    await remove(backupFilePath)
  }
}
