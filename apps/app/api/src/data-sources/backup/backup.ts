import { readFile, writeFile } from 'node:fs/promises'
import { basename, join, relative } from 'node:path'
import { createNanoId, tryCatch } from '@repo/utils'
import {
  createSqliteBackupFile,
  glob,
  restoreSqliteBackupFile,
  testSqliteBackupFile,
} from '@repo/utils/node'
import { addDays } from 'date-fns'
import { format } from 'date-fns/format'
import { copy, ensureDir, move, remove } from 'fs-extra/esm'
import {
  BACKUP_MANIFEST_FILE_NAME,
  BackupArchiveManifestSchema,
  validateBackupManifest,
} from '#api/data-sources/backup/backup-manifest.js'
import {
  dirToTarGzip,
  untarGzip,
} from '#api/data-sources/backup/compress-dir.js'
import { fileExists } from '#api/helper/file-helper.js'
import type { BackupContext } from '#api/library/context/backup-context.js'
import type { SystemContext } from '../../library/context/system/system-ctx.js'
import { runMigrations } from '../store/sqlite/migrations/run.js'

export const createBackupContext = (
  systemCtx: SystemContext
): BackupContext => {
  const databaseFileName = basename(systemCtx.paths.databaseFile)

  const backupTempDir = join(systemCtx.paths.tempDir, 'backup')

  const createTempDir = async (name: string) => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const uniqueName = `${name}-${createNanoId()}`
    const tempPath = join(backupTempDir, today, uniqueName)
    await ensureDir(tempPath)
    return tempPath
  }

  const verifyBackupFile = async (backupFilePath: string) => {
    const backupFileExists = await fileExists(backupFilePath)

    if (!backupFileExists) {
      const relativePath = relative(systemCtx.appRootDir, backupFilePath)
      throw new Error(`backup file does not exist at path: ${relativePath}`)
    }

    const tempDir = await createTempDir('verify-backup')

    try {
      await untarGzip(backupFilePath, tempDir)

      const manifestFile = join(tempDir, BACKUP_MANIFEST_FILE_NAME)

      const manifestJson = await readFile(manifestFile, 'utf-8').catch(() => {
        throw new Error(
          `Backup archive is missing ${BACKUP_MANIFEST_FILE_NAME}.`
        )
      })

      const manifest = JSON.parse(manifestJson)

      const validatedManifest = validateBackupManifest(manifest, {
        appVersion: systemCtx.appVersion,
        schoolId: systemCtx.schoolId,
      })

      const extractedDbFile = join(tempDir, validatedManifest.databaseFileName)

      await testSqliteBackupFile(extractedDbFile)
    } finally {
      await remove(tempDir)
    }
  }

  return {
    backup: {
      cleanupTemp: async () => {
        const entries = await glob('*', {
          cwd: backupTempDir,
        })

        await Promise.all(
          entries.map((entry) => {
            const createdAt = new Date(entry)

            const expirationDate = addDays(createdAt, 2)

            if (expirationDate < new Date()) {
              const dirPath = join(backupTempDir, entry)
              return remove(dirPath)
            }

            return Promise.resolve()
          })
        )
      },
      create: async ({ backupFileName, targetDir }) => {
        await ensureDir(targetDir)

        const dbFile = systemCtx.paths.databaseFile

        const tempDir = await createTempDir('create-backup')
        const tempDbFile = join(tempDir, databaseFileName)

        await using cleanup = new AsyncDisposableStack()

        cleanup.defer(async () => {
          await remove(tempDir)
        })

        await createSqliteBackupFile({
          dbFile,
          outFile: tempDbFile,
        })

        const relativeStorageDir = relative(
          systemCtx.paths.appDataDir,
          systemCtx.paths.appStorageDir
        )

        await copy(
          systemCtx.paths.appStorageDir,
          join(tempDir, relativeStorageDir)
        )

        const tempOutFile = join(tempDir, backupFileName)

        await writeFile(
          join(tempDir, BACKUP_MANIFEST_FILE_NAME),
          BackupArchiveManifestSchema.toStore(
            {
              appVersion: systemCtx.appVersion,
              createdAt: new Date().toISOString(),
              databaseFileName,
              schoolId: systemCtx.schoolId,
            },
            'readable'
          )
        )

        await dirToTarGzip(tempDir, tempOutFile)

        await verifyBackupFile(tempOutFile)

        const outFile = join(targetDir, backupFileName)

        await move(tempOutFile, outFile)
      },
      restore: async (backupFilePath) => {
        await verifyBackupFile(backupFilePath)

        await systemCtx.setMaintenanceMode(true)

        const tempDir = await createTempDir('restore')

        const deprecated_storageDir = join(
          systemCtx.paths.tempDir,
          `deprecated_storage_${createNanoId()}`
        )

        await using cleanup = new AsyncDisposableStack()

        cleanup.defer(async () => {
          await remove(deprecated_storageDir)
          await remove(tempDir)
          await systemCtx.setMaintenanceMode(false)

          // dont await the shutdown, we want to make sure
          // the server can response to an api request before shutting down
          systemCtx.shutdown()
        })

        const extractedBackupDir = join(tempDir, 'extracted')
        await ensureDir(extractedBackupDir)

        await untarGzip(backupFilePath, extractedBackupDir)

        const manifestFile = join(extractedBackupDir, BACKUP_MANIFEST_FILE_NAME)
        const manifestJson = await readFile(manifestFile, 'utf-8').catch(() => {
          throw new Error(
            `Backup archive is missing ${BACKUP_MANIFEST_FILE_NAME}.`
          )
        })

        const validatedBackupManifest = validateBackupManifest(
          JSON.parse(manifestJson),
          {
            appVersion: systemCtx.appVersion,
            schoolId: systemCtx.schoolId,
          }
        )

        const extractedDbFile = join(
          extractedBackupDir,
          validatedBackupManifest.databaseFileName
        )

        const migrationResult = await tryCatch(() =>
          runMigrations(extractedDbFile)
        )

        if (migrationResult.error) {
          throw new Error('Failed to run migrations on the restored database', {
            cause: migrationResult.error,
          })
        }

        await systemCtx.closeDatabase()

        // Restore the storage files from the extracted backup
        const relativeStorageDir = relative(
          systemCtx.paths.appDataDir,
          systemCtx.paths.appStorageDir
        )

        const extractedStorageDir = join(extractedBackupDir, relativeStorageDir)

        await move(systemCtx.paths.appStorageDir, deprecated_storageDir)

        try {
          await move(extractedStorageDir, systemCtx.paths.appStorageDir)
        } catch (error) {
          await move(deprecated_storageDir, systemCtx.paths.appStorageDir)

          throw new Error('Failed to restore storage directory', {
            cause: error,
          })
        }

        await restoreSqliteBackupFile({
          backupFile: extractedDbFile,
          dbFile: systemCtx.paths.databaseFile,
        })

        await remove(deprecated_storageDir)
      },
      verify: verifyBackupFile,
    },
  } satisfies BackupContext
}
