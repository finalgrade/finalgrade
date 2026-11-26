import { join } from 'node:path'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
import { IS_DEV } from '#api/constants/dev.js'
import { DB_DEV_TEST_FILE } from '#api/constants/dev-dirs.js'

export interface AppPaths {
  appDataDir: string // contains the backup worthy data of the school
  appStorageDir: string // containts uploads etc.
  backupStagingDir: string
  backupSnapshotDir: string
  databaseFile: string
  uploadDir: string
  appTemplateDir: string
  logDir: string
  tempDir: string
  rootDir: string
}

export const createAppPaths = (appRootDir: string): AppPaths => {
  const backupDir = join(appRootDir, 'backups')
  const appDataDir = join(appRootDir, 'data')
  const logDir = join(appRootDir, 'logs')
  const tempDir = join(appRootDir, 'temp')
  const appTemplateDir = join(appRootDir, 'templates')

  const databaseFile = IS_DEV ? DB_DEV_TEST_FILE : join(appDataDir, 'db.sqlite')
  const appStorageDir = join(appDataDir, 'storage')
  const uploadDir = join(appStorageDir, 'uploads')

  const backupStagingDir = APP_CONTRACT.backupStagingDir(appRootDir)
  const backupSnapshotDir = join(backupDir, 'snapshots')

  return {
    appDataDir,
    appStorageDir,
    appTemplateDir,
    backupSnapshotDir,
    backupStagingDir,
    databaseFile,
    logDir,
    rootDir: appRootDir,
    tempDir,
    uploadDir,
  }
}
