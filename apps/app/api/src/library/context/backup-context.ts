export interface BackupContext {
  backup: {
    create: (params: {
      targetDir: string
      backupFileName: string
    }) => Promise<void>
    restore: (backupFilePath: string) => Promise<void>
    verify: (backupFilePath: string) => Promise<void>
    cleanupTemp: () => Promise<void>
  }
}
