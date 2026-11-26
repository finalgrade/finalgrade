import { copyFile, rename } from 'node:fs/promises'
import Database from 'better-sqlite3'
import { remove } from 'fs-extra/esm'

export const createSqliteBackupFile = async ({
  dbFile,
  outFile,
}: {
  dbFile: string
  outFile: string
}): Promise<void> => {
  const db = new Database(dbFile, {
    readonly: true,
  })

  using cleanup = new DisposableStack()

  cleanup.defer(() => {
    db.close()
  })

  await db.backup(outFile)
}

const removeSqliteDatabase = async (filePath: string): Promise<void> => {
  await remove(filePath)
  await remove(`${filePath}-shm`)
  await remove(`${filePath}-wal`)
}

export const restoreSqliteBackupFile = async ({
  dbFile,
  backupFile,
}: {
  dbFile: string
  backupFile: string
}): Promise<void> => {
  const tempNextDbFile = `${dbFile}.restore-temp.db`
  const tempOldDbFile = `${dbFile}.old.db`

  using cleanup = new DisposableStack()

  cleanup.defer(async () => {
    await remove(tempNextDbFile)
    await remove(tempOldDbFile)
  })

  await copyFile(backupFile, tempNextDbFile)

  await rename(dbFile, tempOldDbFile)
  await rename(tempNextDbFile, dbFile)

  await removeSqliteDatabase(tempOldDbFile)
}

const checkIntegrity = async (dbFile: string): Promise<void> => {
  const db = new Database(dbFile, {
    readonly: true,
  })

  const result = db.pragma('integrity_check', { simple: true })

  await db.close()

  if (result !== 'ok') {
    throw new Error(`Integrity check failed: ${result}`)
  }
}

export const testSqliteBackupFile = async (
  backupFile: string
): Promise<void> => {
  const tempDbFile = `${backupFile}.restore-temp.db`

  try {
    await copyFile(backupFile, tempDbFile)
    await checkIntegrity(tempDbFile)
  } finally {
    // Clean up the temporary restore database file
    await removeSqliteDatabase(tempDbFile)
  }
}
