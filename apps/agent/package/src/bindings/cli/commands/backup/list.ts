import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { formatBackup } from '../../helper/format-logs.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createBackupListCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('list')
    .description('List available backups')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib)

      logger.info('Listing backups...')

      const backups = await callService(ctx, () =>
        lib.tenantBackupService.list(tenant.id)
      )

      if (backups.length === 0) {
        logger.info('No backups found.')
        process.exit(0)
      }

      backups.forEach((backup, index) => {
        logger.info(
          `${(index + 1).toString().padStart(2, '0')}. ${formatBackup(backup)}`
        )
      })
    })
}
