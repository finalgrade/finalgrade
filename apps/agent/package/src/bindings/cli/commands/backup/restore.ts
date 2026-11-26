import { select } from '@inquirer/prompts'
import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { formatBackup } from '../../helper/format-logs.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createBackupRestoreCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('restore')
    .description('Restore a backup')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib)

      const backups = await callService(ctx, () =>
        lib.tenantBackupService.list(tenant.id)
      )

      const localBackups = backups.filter(
        (backup) => backup.location === 'local'
      )

      if (localBackups.length === 0) {
        logger.error('No local backups found.')
        process.exit(1)
      }

      const backupId = await select({
        choices: localBackups.map((backup) => ({
          name: formatBackup(backup),
          value: backup.id,
        })),
        message: 'Which backup do you want to restore?',
      })

      await callService(ctx, () =>
        lib.tenantBackupService.restoreLocalBackup({
          backupId,
        })
      )

      logger.info(`Backup ${backupId} restored successfully.`)
    })
}
