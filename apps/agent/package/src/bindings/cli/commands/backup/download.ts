import { select } from '@inquirer/prompts'
import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { formatBackup } from '../../helper/format-logs.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createBackupDownloadCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('download')
    .description('Download a backup')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib)

      const backups = await callService(ctx, () =>
        lib.tenantBackupService.list(tenant.id)
      )

      const remoteBackups = backups.filter((backup) => backup.location === 's3')

      if (remoteBackups.length === 0) {
        logger.error('No remote backups found.')
        process.exit(1)
      }

      const backupId = await select({
        choices: remoteBackups.map((backup) => ({
          name: formatBackup(backup),
          value: backup.id,
        })),
        message: 'Which backup do you want to download?',
      })

      await callService(ctx, () =>
        lib.tenantBackupService.downloadFromS3({
          backupId,
          tenantId: tenant.id,
        })
      )

      logger.info(`Backup ${backupId} downloaded successfully.`)
    })
}
