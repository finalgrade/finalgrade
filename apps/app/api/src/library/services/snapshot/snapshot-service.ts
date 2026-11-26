import { join, relative } from 'node:path'
import { createNanoId, SystemError, tryCatch } from '@repo/utils'
import { format } from 'date-fns'
import { remove } from 'fs-extra/esm'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
import { fileExists } from '#api/helper/file-helper.js'
import { Cost } from '#api/library/auth/decorators.js'
import { cleanSnapshot } from '#api/library/cleaner/snapshot.js'
import type { Snapshot } from '#api/library/entites/snapshot/snapshot.js'
import { Service } from '../service.js'
import type { CreateSnapshotInput, UpdateSnapshotInput } from './dto/input.js'
import type { RestoreSnapshotOutput, SnapshotOutput } from './dto/output.js'

export class SnapshotService extends Service {
  public async list(): Promise<SnapshotOutput[]> {
    const snapshots = await this.ctx.store.snapshots.getAll()

    return snapshots.map((snapshot) => {
      return {
        createdAt: snapshot.createdAt,
        description: snapshot.description,
        id: snapshot.id,
      }
    })
  }

  @Cost('HIGH')
  public async create(input: CreateSnapshotInput): Promise<void> {
    const backupSnapshotDir = this.ctx.system.paths.backupSnapshotDir
    const backupFileName = APP_CONTRACT.backupFileName()
    const snapshotFilePath = join(backupSnapshotDir, backupFileName)

    await this.ctx.backup.create({
      backupFileName,
      targetDir: backupSnapshotDir,
    })

    const snapshot = await tryCatch(async () => {
      const [result] = await this.ctx.store.snapshots.upsert({
        createdAt: new Date().toISOString(),
        description: input.description,
        filePath: relative(backupSnapshotDir, snapshotFilePath),
        id: createNanoId<Snapshot['id']>(),
      })

      return result
    })

    if (snapshot.error) {
      await remove(snapshotFilePath)

      throw new Error('Failed to create snapshot record in the store.', {
        cause: snapshot.error,
      })
    }

    await this.ctx.backup.cleanupTemp()
  }

  public async update(input: UpdateSnapshotInput[]): Promise<void> {
    const existingSnapshots = await this.ctx.store.snapshots.getAll({
      ids: input.map((s) => s.id),
    })

    if (!existingSnapshots.length) {
      throw new SystemError(
        'No snapshots found for the provided IDs.',
        'NOT_FOUND'
      )
    }

    await this.ctx.store.snapshots.upsert(
      input.flatMap((update) => {
        const existingSnapshot = existingSnapshots.find(
          (s) => s.id === update.id
        )

        if (!existingSnapshot) {
          return []
        }

        return cleanSnapshot({
          createdAt: existingSnapshot.createdAt,
          description: update.description || existingSnapshot.description,
          filePath: existingSnapshot.filePath,
          id: existingSnapshot.id,
        })
      })
    )
  }

  public async delete(snapshotIds: Snapshot['id'][]): Promise<void> {
    const snapshots = await this.ctx.store.snapshots.getAll({
      ids: snapshotIds,
    })

    const validSnapshots = snapshots.filter((s) => !!s)

    if (validSnapshots.length === 0) {
      return
    }

    // Remove snapshot files from disk
    await Promise.all(
      validSnapshots.map((snapshot) => {
        const absoluteFile = join(
          this.ctx.system.paths.backupSnapshotDir,
          snapshot.filePath
        )
        return remove(absoluteFile)
      })
    )

    // Delete snapshot records from the store
    await this.ctx.store.snapshots.delete(snapshotIds)
  }

  @Cost('HIGH')
  public async restore(
    snapshotId: Snapshot['id']
  ): Promise<RestoreSnapshotOutput> {
    const snapshot = await this.ctx.store.snapshots.getById(snapshotId)

    if (!snapshot) {
      await this.audit(
        `Failed to restore snapshot ${snapshotId}: Snapshot not found.`,
        {
          action: {
            result: {
              reason: {
                type: 'snapshot-not-found',
              },
              type: 'failure',
            },
            type: 'snapshot.restore',
          },
          entityId: snapshotId,
          entityType: 'snapshot',
        }
      )

      throw new SystemError('Snapshot does not exist.', 'NOT_FOUND')
    }

    const snapshotBackupFilePath = join(
      this.ctx.system.paths.backupSnapshotDir,
      snapshot.filePath
    )

    const snapshotFileExists = await fileExists(snapshotBackupFilePath)

    if (!snapshotFileExists) {
      await this.audit(
        `Failed to restore snapshot ${snapshotId}: Snapshot backup file not found.`,
        {
          action: {
            result: {
              reason: {
                type: 'snapshot-backup-file-not-found',
              },
              type: 'failure',
            },
            type: 'snapshot.restore',
          },
          entityId: snapshotId,
          entityType: 'snapshot',
        }
      )

      throw new SystemError(
        `Snapshot backup file does not exist at path: ${snapshotBackupFilePath}`,
        'NOT_FOUND'
      )
    }

    if (await this.ctx.system.isMaintenanceModeActive()) {
      throw new SystemError(
        'Cannot restore snapshot while in maintenance mode.',
        'BAD_REQUEST'
      )
    }

    const userId = this.getSessionUser()?.id ?? null

    if (!userId) {
      throw new SystemError(
        'User must be authenticated to restore a snapshot.',
        'UNAUTHORIZED'
      )
    }

    await this.ctx.system.setMaintenanceMode(true)

    using cleanup = new DisposableStack()
    cleanup.defer(() => {
      this.ctx.system.setMaintenanceMode(false)
    })

    await this.create({
      description: `Restoring snapshot ${snapshotId} from ${format(
        snapshot.createdAt,
        'yyyy-MM-dd HH:mm:ss'
      )}`,
    })

    await this.ctx.backup.restore(snapshotBackupFilePath)

    await this.ctx.system.writePendingRestoreAudit({
      snapshotId,
      userId,
    })

    return {
      restarted: true,
    }
  }

  // SnapshotService
  public finalizePendingRestore = async () => {
    const pending = await this.ctx.system.readPendingRestore()
    if (!pending) {
      return
    }

    const user = await this.ctx.store.users.getById(pending.userId)

    await this.audit(`Restored snapshot ${pending.snapshotId}`, {
      action: {
        result: { snapshotId: pending.snapshotId, type: 'success' },
        type: 'snapshot.restore',
      },
      actionUserId: user?.id ?? null, // user may not exist anymore
      entityId: pending.snapshotId,
      entityType: 'snapshot',
    })

    await this.ctx.system.clearPendingRestore()
  }
}
