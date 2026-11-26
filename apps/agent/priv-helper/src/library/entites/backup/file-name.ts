import type { Backup } from './backup.js'

export const createEncryptedBackupFileName = (
  backupId: Backup['id'],
  backupFileExtension: string
): string => {
  // yyyy-mm-dd
  const date = new Date().toISOString().split('T')[0]

  return `${date}_${backupId}${backupFileExtension}.age`
}
